"use client"

import type React from "react"
import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Upload, FileText, Download, Loader2, CheckCircle, XCircle } from "lucide-react"
import { fileService, generateSampleCSV, type UploadedFile } from "@/lib/tasks"

interface FileUploadProps {
  onFileUploaded: (file: UploadedFile) => void
}

export function FileUpload({ onFileUploaded }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const handleFileUpload = async (file: File) => {
    if (!file.name.endsWith(".csv")) {
      setError("Please upload a CSV file")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5MB")
      return
    }

    setError("")
    setSuccess("")
    setUploading(true)
    setUploadProgress(0)

    // Fake progress
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 10
      })
    }, 150)

    try {
      const uploadedFile = await fileService.uploadFile(file)
      setUploadProgress(100)
      setSuccess(`Successfully uploaded ${uploadedFile.taskCount} tasks from ${file.name}`)
      onFileUploaded(uploadedFile)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload file")
    } finally {
      setUploading(false)
      clearInterval(progressInterval)
      setTimeout(() => {
        setUploadProgress(0)
        setSuccess("")
      }, 3000)
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) handleFileUpload(files[0])
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileUpload(files[0]) // 👈 instantly upload when selected
    }
  }

  const downloadSampleCSV = () => {
    const csvContent = generateSampleCSV()
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "sample-tasks.csv"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload CSV File
        </CardTitle>
        <CardDescription>Upload a CSV file containing tasks to distribute to agents</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            isDragOver ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          {uploading ? (
            <div className="space-y-4">
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-500" />
              <div className="space-y-2">
                <p className="text-sm font-medium">Uploading and processing file...</p>
                <Progress value={uploadProgress} className="w-full max-w-xs mx-auto" />
                <p className="text-xs text-gray-500">{uploadProgress}% complete</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <FileText className="h-12 w-12 mx-auto text-gray-400" />
              <div>
                <p className="text-lg font-medium">Drop your CSV file here</p>
                <p className="text-sm text-gray-500">or click to browse</p>
              </div>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileSelect} // 👈 auto upload on change
                className="hidden"
                id="file-upload"
                disabled={uploading}
              />
              <Button asChild variant="outline" disabled={uploading}>
                <label htmlFor="file-upload" className="cursor-pointer bg-transparent">
                  <Upload className="mr-2 h-4 w-4" />
                  Choose File
                </label>
              </Button>
            </div>
          )}
        </div>

        {/* File Requirements */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-medium mb-2">File Requirements:</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• CSV format only</li>
            <li>• Maximum file size: 5MB</li>
            <li>• Required columns: title, description</li>
            <li>• Optional columns: priority, category, due_date</li>
          </ul>
        </div>

        {/* Sample Download */}
        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
          <div>
            <p className="font-medium text-blue-900">Need a template?</p>
            <p className="text-sm text-blue-700">Download a sample CSV file to get started</p>
          </div>
          <Button variant="outline" onClick={downloadSampleCSV} size="sm">
            <Download className="mr-2 h-4 w-4" />
            Sample CSV
          </Button>
        </div>

        {/* Status Messages */}
        {error && (
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {success && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}
