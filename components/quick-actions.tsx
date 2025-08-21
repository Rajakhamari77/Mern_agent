"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Upload, Target, Settings } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"

export function QuickActions() {
  const { logout } = useAuth()

  const actions = [
    {
      title: "Add Agent",
      description: "Add a new agent to the system",
      icon: <Plus className="h-4 w-4" />,
      href: "/agents",
      variant: "default" as const,
    },
    {
      title: "Upload CSV",
      description: "Upload tasks from CSV file",
      icon: <Upload className="h-4 w-4" />,
      href: "/upload",
      variant: "outline" as const,
    },
    {
      title: "Distribute Tasks",
      description: "Assign tasks to agents",
      icon: <Target className="h-4 w-4" />,
      href: "/distribute",
      variant: "outline" as const,
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Common tasks and shortcuts</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3">
          {actions.map((action) => (
            <Link key={action.title} href={action.href}>
              <Button variant={action.variant} className="w-full justify-start h-auto p-4">
                <div className="flex items-center gap-3">
                  {action.icon}
                  <div className="text-left">
                    <div className="font-medium">{action.title}</div>
                    <div className="text-xs text-muted-foreground">{action.description}</div>
                  </div>
                </div>
              </Button>
            </Link>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t">
          <Button variant="ghost" onClick={logout} className="w-full justify-start text-red-600 hover:text-red-700">
            <Settings className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
