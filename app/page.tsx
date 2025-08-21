import { ProtectedRoute } from "@/components/protected-route"
import { DashboardStats } from "@/components/dashboard-stats"
import { RecentActivity } from "@/components/recent-activity"
import { QuickActions } from "@/components/quick-actions"
import { SystemStatus } from "@/components/system-status"

function DashboardContent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/70 backdrop-blur-md shadow-md border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div>
            <h1 className="text-4xl font-extrabold text-purple-700 drop-shadow-sm">
              Admin Dashboard
            </h1>
            <p className="text-gray-500 mt-2 text-lg">
              Manage agents and distribute tasks efficiently
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="space-y-8">
          {/* Stats Overview */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-purple-100 hover:shadow-xl transition">
            <DashboardStats />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Recent Activity */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-6 border border-blue-100 hover:shadow-xl transition">
              <RecentActivity />
            </div>

            {/* Right Column - Quick Actions & System Status */}
            <div className="space-y-8">
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-pink-100 hover:shadow-xl transition">
                <QuickActions />
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-green-100 hover:shadow-xl transition">
                <SystemStatus />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  )
}
