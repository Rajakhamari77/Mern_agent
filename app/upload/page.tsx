"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { ProtectedRoute } from "@/components/protected-route"
import { FileUpload } from "@/components/file-upload"
import { UploadedFilesList } from "@/components/uploaded-files-list"
import { useAuth } from "@/contexts/auth-context"
import type { UploadedFile } from "@/lib/tasks"

function UploadPageContent() {
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const { logout } = useAuth()

  const handleFileUploaded = (file: UploadedFile) => {
    setRefreshTrigger((prev) => prev + 1)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={() => window.history.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">File Upload</h1>
                <p className="text-gray-600">Upload CSV files to create and distribute tasks</p>
              </div>
            </div>
            <Button variant="outline" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="space-y-6">
          <FileUpload onFileUploaded={handleFileUploaded} />
          <UploadedFilesList refreshTrigger={refreshTrigger} />
        </div>
      </div>
    </div>
  )
}

export default function UploadPage() {
  return (
    <ProtectedRoute>
      <UploadPageContent />
    </ProtectedRoute>
  )
}
