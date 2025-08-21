import { agentService, type Agent } from "./agents"
import { fileService, type Task } from "./tasks"

export type DistributionStrategy = "round-robin" | "workload-based" | "department-match" | "manual"

export interface DistributionRule {
  strategy: DistributionStrategy
  filterByDepartment?: string
  filterByStatus?: "active" | "inactive"
  maxTasksPerAgent?: number
  priorityWeighting?: boolean
}

export interface DistributionPreview {
  agent: Agent
  assignedTasks: Task[]
  currentWorkload: number
  newWorkload: number
}

export interface DistributionResult {
  totalTasks: number
  assignedTasks: number
  unassignedTasks: number
  agentsUsed: number
  preview: DistributionPreview[]
}

// Distribution service
export const distributionService = {
  // Get distribution preview
  previewDistribution: async (tasks: Task[], rule: DistributionRule): Promise<DistributionResult> => {
    await new Promise((resolve) => setTimeout(resolve, 800))

    const agents = await agentService.getAll()
    const eligibleAgents = agents.filter((agent) => {
      if (rule.filterByStatus && agent.status !== rule.filterByStatus) return false
      if (rule.filterByDepartment && agent.department !== rule.filterByDepartment) return false
      return true
    })

    if (eligibleAgents.length === 0) {
      return {
        totalTasks: tasks.length,
        assignedTasks: 0,
        unassignedTasks: tasks.length,
        agentsUsed: 0,
        preview: [],
      }
    }

    const preview: DistributionPreview[] = eligibleAgents.map((agent) => ({
      agent,
      assignedTasks: [],
      currentWorkload: agent.tasksAssigned,
      newWorkload: agent.tasksAssigned,
    }))

    let assignedCount = 0
    const tasksToAssign = [...tasks]

    // Sort tasks by priority if priority weighting is enabled
    if (rule.priorityWeighting) {
      tasksToAssign.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 }
        return priorityOrder[b.priority] - priorityOrder[a.priority]
      })
    }

    switch (rule.strategy) {
      case "round-robin":
        assignedCount = distributeRoundRobin(tasksToAssign, preview, rule.maxTasksPerAgent)
        break
      case "workload-based":
        assignedCount = distributeByWorkload(tasksToAssign, preview, rule.maxTasksPerAgent)
        break
      case "department-match":
        assignedCount = distributeByDepartment(tasksToAssign, preview, rule.maxTasksPerAgent)
        break
      case "manual":
        // Manual distribution will be handled in the UI
        break
    }

    return {
      totalTasks: tasks.length,
      assignedTasks: assignedCount,
      unassignedTasks: tasks.length - assignedCount,
      agentsUsed: preview.filter((p) => p.assignedTasks.length > 0).length,
      preview: preview.filter((p) => p.assignedTasks.length > 0),
    }
  },

  // Execute distribution
  executeDistribution: async (tasks: Task[], assignments: { taskId: string; agentId: string }[]): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 1200))

    try {
      // Update tasks with assignments
      for (const assignment of assignments) {
        const agent = await agentService.getById(assignment.agentId)
        if (agent) {
          await fileService.updateTask(assignment.taskId, {
            assignedTo: assignment.agentId,
            assignedToName: agent.name,
            status: "assigned",
          })

          // Update agent's task count
          await agentService.update(assignment.agentId, {
            tasksAssigned: agent.tasksAssigned + 1,
          })
        }
      }

      return true
    } catch (error) {
      console.error("Distribution execution failed:", error)
      return false
    }
  },

  // Get unassigned tasks
  getUnassignedTasks: async (): Promise<Task[]> => {
    const allTasks = await fileService.getTasks()
    return allTasks.filter((task) => task.status === "pending")
  },

  // Get distribution statistics
  getDistributionStats: async () => {
    const [allTasks, allAgents] = await Promise.all([fileService.getTasks(), agentService.getAll()])

    const stats = {
      totalTasks: allTasks.length,
      assignedTasks: allTasks.filter((t) => t.status === "assigned").length,
      completedTasks: allTasks.filter((t) => t.status === "completed").length,
      pendingTasks: allTasks.filter((t) => t.status === "pending").length,
      activeAgents: allAgents.filter((a) => a.status === "active").length,
      totalAgents: allAgents.length,
      averageTasksPerAgent: allAgents.length > 0 ? allTasks.filter((t) => t.assignedTo).length / allAgents.length : 0,
    }

    return stats
  },
}

// Distribution algorithms
function distributeRoundRobin(tasks: Task[], preview: DistributionPreview[], maxTasksPerAgent?: number): number {
  let assignedCount = 0
  let currentAgentIndex = 0

  for (const task of tasks) {
    const agent = preview[currentAgentIndex]

    if (!maxTasksPerAgent || agent.assignedTasks.length < maxTasksPerAgent) {
      agent.assignedTasks.push(task)
      agent.newWorkload++
      assignedCount++
    }

    currentAgentIndex = (currentAgentIndex + 1) % preview.length
  }

  return assignedCount
}

function distributeByWorkload(tasks: Task[], preview: DistributionPreview[], maxTasksPerAgent?: number): number {
  let assignedCount = 0

  for (const task of tasks) {
    // Sort agents by current workload (ascending)
    preview.sort((a, b) => a.newWorkload - b.newWorkload)

    const agent = preview[0]
    if (!maxTasksPerAgent || agent.assignedTasks.length < maxTasksPerAgent) {
      agent.assignedTasks.push(task)
      agent.newWorkload++
      assignedCount++
    }
  }

  return assignedCount
}

function distributeByDepartment(tasks: Task[], preview: DistributionPreview[], maxTasksPerAgent?: number): number {
  let assignedCount = 0

  for (const task of tasks) {
    // Try to match task category with agent department
    let matchingAgents = preview.filter(
      (p) => task.category && p.agent.department.toLowerCase() === task.category.toLowerCase(),
    )

    // If no department match, use all agents
    if (matchingAgents.length === 0) {
      matchingAgents = preview
    }

    // Sort by workload
    matchingAgents.sort((a, b) => a.newWorkload - b.newWorkload)

    const agent = matchingAgents[0]
    if (!maxTasksPerAgent || agent.assignedTasks.length < maxTasksPerAgent) {
      agent.assignedTasks.push(task)
      agent.newWorkload++
      assignedCount++
    }
  }

  return assignedCount
}
