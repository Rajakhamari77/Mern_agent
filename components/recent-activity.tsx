"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Loader2, FileText, Users, Target, Upload } from "lucide-react"
import { agentService } from "@/lib/agents"
import { fileService } from "@/lib/tasks"

interface ActivityItem {
  id: string
  type: "agent_added" | "file_uploaded" | "task_assigned" | "task_completed"
  title: string
  description: string
  timestamp: Date
  icon: React.ReactNode
}

export function RecentActivity() {
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadRecentActivity = async () => {
      try {
        const [agents, files, tasks] = await Promise.all([
          agentService.getAll(),
          fileService.getFiles(),
          fileService.getTasks(),
        ])

        const activityItems: ActivityItem[] = []

        // Custom agent activity
        agents
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .slice(0, 3)
          .forEach((agent) => {
            activityItems.push({
              id: `agent-${agent.id}`,
              type: "agent_added",
              title: "New Team Member",
              description: `${agent.name} joined the ${agent.department} team`,
              timestamp: agent.createdAt,
              icon: <Users className="h-4 w-4 text-blue-600" />,
            })
          })

        // Custom file activity
        files
          .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())
          .slice(0, 3)
          .forEach((file) => {
            activityItems.push({
              id: `file-${file.id}`,
              type: "file_uploaded",
              title: "Document Uploaded",
              description: `${file.name} added with ${file.taskCount} tasks pending`,
              timestamp: file.uploadedAt,
              icon: <Upload className="h-4 w-4 text-green-600" />,
            })
          })

        // Custom task activity
        tasks
          .filter((task) => task.assignedTo)
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .slice(0, 4)
          .forEach((task) => {
            activityItems.push({
              id: `task-${task.id}`,
              type: "task_assigned",
              title: "Task Assigned",
              description: `Task "${task.title}" assigned to ${task.assignedToName}`,
              timestamp: task.createdAt,
              icon: <Target className="h-4 w-4 text-purple-600" />,
            })
          })

        activityItems.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

        setActivities(activityItems.slice(0, 8))
      } catch (error) {
        console.error("Failed to load recent activity:", error)
      } finally {
        setLoading(false)
      }
    }

    loadRecentActivity()
  }, [])

  // Improved "time ago" formatting
  const getTimeAgo = (date: Date): string => {
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    const diffInDays = Math.floor(diffInMinutes / 1440)

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    if (diffInDays < 30) return `${diffInDays}d ago`
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30)}mo ago`

    const years = Math.floor(diffInDays / 365)
    const months = Math.floor((diffInDays % 365) / 30)
    return months > 0 ? `${years}y ${months}m ago` : `${years}y ago`
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest updates and system events</CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No recent activity</p>
            <p className="text-sm">Updates will appear here as the system is used</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-gray-100">{activity.icon}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                    <span className="text-xs text-gray-500">{getTimeAgo(activity.timestamp)}</span>
                  </div>
                  <p className="text-sm text-gray-600 truncate">{activity.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
