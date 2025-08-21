"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Users, FileText, Target, CheckCircle, Clock, AlertTriangle } from "lucide-react"
import { distributionService } from "@/lib/distribution"
import { agentService } from "@/lib/agents"
import { fileService } from "@/lib/tasks"

interface DashboardStats {
  totalAgents: number
  activeAgents: number
  totalTasks: number
  assignedTasks: number
  completedTasks: number
  pendingTasks: number
  totalFiles: number
  averageTasksPerAgent: number
}

export function DashboardStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [distributionStats, agents, tasks, files] = await Promise.all([
          distributionService.getDistributionStats(),
          agentService.getAll(),
          fileService.getTasks(),
          fileService.getFiles(),
        ])

        setStats({
          totalAgents: distributionStats.totalAgents,
          activeAgents: distributionStats.activeAgents,
          totalTasks: distributionStats.totalTasks,
          assignedTasks: distributionStats.assignedTasks,
          completedTasks: distributionStats.completedTasks,
          pendingTasks: distributionStats.pendingTasks,
          totalFiles: files.length,
          averageTasksPerAgent: Math.round(distributionStats.averageTasksPerAgent * 10) / 10,
        })
      } catch (error) {
        console.error("Failed to load dashboard stats:", error)
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="text-center py-8 text-gray-500">Failed to load dashboard statistics</CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Agents Stats */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalAgents}</div>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="text-xs">
              {stats.activeAgents} Active
            </Badge>
            <Badge variant="secondary" className="text-xs">
              {stats.totalAgents - stats.activeAgents} Inactive
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Tasks Stats */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalTasks}</div>
          <div className="flex items-center gap-1 mt-2">
            <div className="flex items-center gap-1">
              <CheckCircle className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">{stats.completedTasks}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-blue-600" />
              <span className="text-xs text-blue-600">{stats.assignedTasks}</span>
            </div>
            <div className="flex items-center gap-1">
              <AlertTriangle className="h-3 w-3 text-orange-600" />
              <span className="text-xs text-orange-600">{stats.pendingTasks}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Files Stats */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Uploaded Files</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalFiles}</div>
          <p className="text-xs text-muted-foreground mt-2">CSV files processed</p>
        </CardContent>
      </Card>

      {/* Average Tasks */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Tasks/Agent</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.averageTasksPerAgent}</div>
          <p className="text-xs text-muted-foreground mt-2">
            {stats.activeAgents > 0 ? "Well distributed" : "No active agents"}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
