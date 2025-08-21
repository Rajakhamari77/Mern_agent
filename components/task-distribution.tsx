"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Users, Target, CheckCircle, AlertCircle, Play } from "lucide-react"
import {
  distributionService,
  type DistributionRule,
  type DistributionResult,
  type DistributionStrategy,
} from "@/lib/distribution"
import { DEPARTMENTS } from "@/lib/agents"
import type { Task } from "@/lib/tasks"

interface TaskDistributionProps {
  availableTasks?: Task[]
  onDistributionComplete?: () => void
}

export function TaskDistribution({ availableTasks, onDistributionComplete }: TaskDistributionProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [distributing, setDistributing] = useState(false)
  const [preview, setPreview] = useState<DistributionResult | null>(null)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const [rule, setRule] = useState<DistributionRule>({
    strategy: "round-robin",
    filterByStatus: "active",
    priorityWeighting: false,
  })

  // Load unassigned tasks
  useEffect(() => {
    const loadTasks = async () => {
      try {
        setLoading(true)
        const unassignedTasks = availableTasks || (await distributionService.getUnassignedTasks())
        setTasks(unassignedTasks)
      } catch (err) {
        setError("Failed to load tasks")
      } finally {
        setLoading(false)
      }
    }

    loadTasks()
  }, [availableTasks])

  const handlePreviewDistribution = async () => {
    if (tasks.length === 0) {
      setError("No tasks available for distribution")
      return
    }

    try {
      setError("")
      setDistributing(true)
      const result = await distributionService.previewDistribution(tasks, rule)
      setPreview(result)
    } catch (err) {
      setError("Failed to generate distribution preview")
    } finally {
      setDistributing(false)
    }
  }

  const handleExecuteDistribution = async () => {
    if (!preview || preview.assignedTasks === 0) {
      setError("No valid distribution to execute")
      return
    }

    try {
      setError("")
      setSuccess("")
      setDistributing(true)

      // Create assignments from preview
      const assignments: { taskId: string; agentId: string }[] = []
      preview.preview.forEach((agentPreview) => {
        agentPreview.assignedTasks.forEach((task) => {
          assignments.push({
            taskId: task.id,
            agentId: agentPreview.agent.id,
          })
        })
      })

      const success = await distributionService.executeDistribution(tasks, assignments)

      if (success) {
        setSuccess(`Successfully distributed ${preview.assignedTasks} tasks to ${preview.agentsUsed} agents`)
        setPreview(null)
        onDistributionComplete?.()
      } else {
        setError("Failed to execute distribution")
      }
    } catch (err) {
      setError("Distribution execution failed")
    } finally {
      setDistributing(false)
    }
  }

  const updateRule = (updates: Partial<DistributionRule>) => {
    setRule((prev) => ({ ...prev, ...updates }))
    setPreview(null) // Clear preview when rules change
  }

  const getStrategyDescription = (strategy: DistributionStrategy): string => {
    switch (strategy) {
      case "round-robin":
        return "Distribute tasks evenly in rotation"
      case "workload-based":
        return "Assign to agents with lowest current workload"
      case "department-match":
        return "Match task categories with agent departments"
      case "manual":
        return "Manual assignment (not implemented)"
      default:
        return ""
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Distribution Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Task Distribution Configuration
          </CardTitle>
          <CardDescription>Configure how tasks should be distributed to agents</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Distribution Strategy</Label>
              <Select
                value={rule.strategy}
                onValueChange={(value: DistributionStrategy) => updateRule({ strategy: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="round-robin">Round Robin</SelectItem>
                  <SelectItem value="workload-based">Workload Based</SelectItem>
                  <SelectItem value="department-match">Department Match</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-gray-600">{getStrategyDescription(rule.strategy)}</p>
            </div>

            <div className="space-y-2">
              <Label>Agent Status Filter</Label>
              <Select
                value={rule.filterByStatus || "all"}
                onValueChange={(value) =>
                  updateRule({ filterByStatus: value === "all" ? undefined : (value as "active" | "inactive") })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Agents</SelectItem>
                  <SelectItem value="active">Active Only</SelectItem>
                  <SelectItem value="inactive">Inactive Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Department Filter (Optional)</Label>
              <Select
                value={rule.filterByDepartment || "all"}
                onValueChange={(value) => updateRule({ filterByDepartment: value === "all" ? undefined : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {DEPARTMENTS.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Max Tasks per Agent (Optional)</Label>
              <Input
                type="number"
                min="1"
                placeholder="No limit"
                value={rule.maxTasksPerAgent || ""}
                onChange={(e) =>
                  updateRule({ maxTasksPerAgent: e.target.value ? Number.parseInt(e.target.value) : undefined })
                }
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="priority-weighting"
              checked={rule.priorityWeighting}
              onCheckedChange={(checked) => updateRule({ priorityWeighting: !!checked })}
            />
            <Label htmlFor="priority-weighting">Prioritize high-priority tasks</Label>
          </div>

          <div className="flex gap-2 pt-4">
            <Button onClick={handlePreviewDistribution} disabled={distributing || tasks.length === 0}>
              {distributing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Preview...
                </>
              ) : (
                <>
                  <Target className="mr-2 h-4 w-4" />
                  Preview Distribution
                </>
              )}
            </Button>

            {preview && preview.assignedTasks > 0 && (
              <Button onClick={handleExecuteDistribution} disabled={distributing} variant="default">
                {distributing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Executing...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Execute Distribution
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Status Messages */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">{success}</AlertDescription>
        </Alert>
      )}

      {/* Tasks Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Available Tasks
          </CardTitle>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No unassigned tasks available</p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4 text-sm">
                <Badge variant="outline">{tasks.length} Total Tasks</Badge>
                <Badge variant="outline">{tasks.filter((t) => t.priority === "high").length} High Priority</Badge>
                <Badge variant="outline">{tasks.filter((t) => t.priority === "medium").length} Medium Priority</Badge>
                <Badge variant="outline">{tasks.filter((t) => t.priority === "low").length} Low Priority</Badge>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Distribution Preview */}
      {preview && (
        <Card>
          <CardHeader>
            <CardTitle>Distribution Preview</CardTitle>
            <CardDescription>Review the proposed task assignments before executing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Summary Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{preview.totalTasks}</div>
                  <div className="text-sm text-blue-800">Total Tasks</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{preview.assignedTasks}</div>
                  <div className="text-sm text-green-800">Assigned</div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{preview.unassignedTasks}</div>
                  <div className="text-sm text-orange-800">Unassigned</div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{preview.agentsUsed}</div>
                  <div className="text-sm text-purple-800">Agents Used</div>
                </div>
              </div>

              {/* Agent Assignments */}
              {preview.preview.length > 0 && (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Agent</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Current Tasks</TableHead>
                        <TableHead>New Tasks</TableHead>
                        <TableHead>Total After</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {preview.preview.map((agentPreview) => (
                        <TableRow key={agentPreview.agent.id}>
                          <TableCell className="font-medium">{agentPreview.agent.name}</TableCell>
                          <TableCell>{agentPreview.agent.department}</TableCell>
                          <TableCell>{agentPreview.currentWorkload}</TableCell>
                          <TableCell>
                            <Badge variant="outline">+{agentPreview.assignedTasks.length}</Badge>
                          </TableCell>
                          <TableCell>{agentPreview.newWorkload}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
