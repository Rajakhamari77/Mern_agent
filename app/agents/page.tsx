"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus, ArrowLeft, LogOut } from "lucide-react"
import { ProtectedRoute } from "@/components/protected-route"
import { AddAgentForm } from "@/components/add-agent-form"
import { AgentsList } from "@/components/agents-list"
import { useAuth } from "@/contexts/auth-context"
import type { Agent } from "@/lib/agents"

function AgentsPageContent() {
  const [showAddForm, setShowAddForm] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const { logout } = useAuth()

  const handleAgentAdded = (agent: Agent) => {
    setShowAddForm(false)
    setRefreshTrigger((prev) => prev + 1)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-rose-200 to-fuchsia-200 dark:from-gray-900 dark:via-purple-950 dark:to-pink-950">
      {/* Header */}
      <div className="bg-gradient-to-r from-fuchsia-600 via-pink-600 to-rose-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            {/* Left side */}
            <div className="flex items-center gap-4">
              <Button
                variant="secondary"
                size="sm"
                className="bg-white/20 hover:bg-white/30 text-white border-0 shadow-md transition rounded-xl"
                onClick={() => window.history.back()}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-3xl font-extrabold drop-shadow-lg tracking-tight">
                  Agent Management
                </h1>
                <p className="text-sm opacity-90">Add, view, and manage agents in the system</p>
              </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              {!showAddForm && (
                <Button
                  onClick={() => setShowAddForm(true)}
                  className="bg-gradient-to-r from-emerald-400 via-cyan-500 to-blue-600 text-white shadow-lg hover:scale-110 transition rounded-xl"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Agent
                </Button>
              )}
              <Button
                variant="secondary"
                onClick={logout}
                className="bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-lg hover:brightness-110 transition rounded-xl"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-8">
        <div className="space-y-8">
          {showAddForm && (
            <div className="animate-fade-in bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl border border-pink-200">
              <AddAgentForm
                onAgentAdded={handleAgentAdded}
                onCancel={() => setShowAddForm(false)}
              />
            </div>
          )}
          <div className="animate-fade-in-up bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-fuchsia-200">
            <AgentsList refreshTrigger={refreshTrigger} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AgentsPage() {
  return (
    <ProtectedRoute>
      <AgentsPageContent />
    </ProtectedRoute>
  )
}
