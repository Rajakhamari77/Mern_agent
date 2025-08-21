"use client"

import { Button } from "@/components/ui/button"
import { ArrowLeft, LogOut } from "lucide-react"
import { ProtectedRoute } from "@/components/protected-route"
import { TaskDistribution } from "@/components/task-distribution"
import { useAuth } from "@/contexts/auth-context"

function DistributePageContent() {
  const { logout } = useAuth()

  const handleDistributionComplete = () => {
    window.location.reload()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-indigo-100 to-pink-100 dark:from-gray-950 dark:via-indigo-950 dark:to-purple-950 transition-colors duration-700">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            {/* Left side */}
            <div className="flex items-center gap-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => window.history.back()}
                className="bg-white/20 backdrop-blur-md hover:bg-white/30 text-white border-0 shadow-md transition-all duration-300 rounded-xl hover:scale-105"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-3xl font-extrabold drop-shadow-lg tracking-tight">
                  Task Distribution
                </h1>
                <p className="text-sm opacity-90">
                  Distribute tasks to agents using intelligent algorithms
                </p>
              </div>
            </div>

            {/* Right side */}
            <Button
              onClick={logout}
              className="bg-gradient-to-r from-rose-500 via-red-500 to-orange-500 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 rounded-xl"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-8">
        <div className="relative rounded-2xl overflow-hidden shadow-2xl">
          {/* Gradient border effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 p-[2px] rounded-2xl" />
          
          {/* Glassmorphism card */}
          <div className="relative bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl p-8 border border-white/30 dark:border-gray-700 animate-fade-in-up">
            <TaskDistribution onDistributionComplete={handleDistributionComplete} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function DistributePage() {
  return (
    <ProtectedRoute>
      <DistributePageContent />
    </ProtectedRoute>
  )
}
