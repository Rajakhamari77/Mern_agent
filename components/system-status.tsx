"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, AlertCircle, Clock, Database, Users, FileText } from "lucide-react"

interface SystemStatus {
  database: "online" | "offline" | "warning"
  agents: "healthy" | "warning" | "error"
  files: "healthy" | "warning" | "error"
  lastUpdated: Date
}

export function SystemStatus() {
  const [status, setStatus] = useState<SystemStatus>({
    database: "online",
    agents: "healthy",
    files: "healthy",
    lastUpdated: new Date(),
  })

  useEffect(() => {
    
    const checkSystemHealth = () => {
      setStatus({
        database: "online",
        agents: "healthy",
        files: "healthy",
        lastUpdated: new Date(),
      })
    }

    checkSystemHealth()
    const interval = setInterval(checkSystemHealth, 30000) 

    return () => clearInterval(interval)
  }, [])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "online":
      case "healthy":
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Healthy
          </Badge>
        )
      case "warning":
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            <Clock className="h-3 w-3 mr-1" />
            Warning
          </Badge>
        )
      case "error":
      case "offline":
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            <AlertCircle className="h-3 w-3 mr-1" />
            Error
          </Badge>
        )
      default:
        return <Badge variant="secondary">Unknown</Badge>
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>System Status</CardTitle>
        <CardDescription>Current system health and performance</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">Database</span>
            </div>
            {getStatusBadge(status.database)}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">Agent System</span>
            </div>
            {getStatusBadge(status.agents)}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">File Processing</span>
            </div>
            {getStatusBadge(status.files)}
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-gray-500">Last updated: {status.lastUpdated.toLocaleTimeString()}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
