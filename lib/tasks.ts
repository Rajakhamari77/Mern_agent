export interface Task {
  id: string
  title: string
  description: string
  priority: "low" | "medium" | "high"
  status: "pending" | "assigned" | "completed"
  assignedTo?: string // Agent ID
  assignedToName?: string // Agent name for display
  createdAt: Date
  dueDate?: Date
  category?: string
}

export interface UploadedFile {
  id: string
  name: string
  size: number
  uploadedAt: Date
  taskCount: number
  status: "processing" | "completed" | "error"
  tasks: Task[]
}

// Mock tasks storage
const mockTasks: Task[] = []
const mockFiles: UploadedFile[] = []

// CSV parsing utility
export function parseCSV(csvContent: string): Task[] {
  const lines = csvContent.trim().split("\n")
  if (lines.length < 2) {
    throw new Error("CSV must have at least a header row and one data row")
  }

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase())
  const tasks: Task[] = []

  // Expected headers: title, description, priority, category, due_date
  const requiredHeaders = ["title", "description"]
  const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h))

  if (missingHeaders.length > 0) {
    throw new Error(`Missing required columns: ${missingHeaders.join(", ")}`)
  }

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map((v) => v.trim())
    if (values.length !== headers.length) {
      console.warn(`Row ${i + 1} has incorrect number of columns, skipping`)
      continue
    }

    const task: Task = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      title: "",
      description: "",
      priority: "medium",
      status: "pending",
      createdAt: new Date(),
    }

    headers.forEach((header, index) => {
      const value = values[index]
      switch (header) {
        case "title":
          task.title = value
          break
        case "description":
          task.description = value
          break
        case "priority":
          if (["low", "medium", "high"].includes(value.toLowerCase())) {
            task.priority = value.toLowerCase() as "low" | "medium" | "high"
          }
          break
        case "category":
          task.category = value
          break
        case "due_date":
          if (value) {
            const date = new Date(value)
            if (!isNaN(date.getTime())) {
              task.dueDate = date
            }
          }
          break
      }
    })

    if (task.title && task.description) {
      tasks.push(task)
    }
  }

  return tasks
}

// File and task management service
export const fileService = {
  // Upload and process CSV file
  uploadFile: async (file: File): Promise<UploadedFile> => {
    // Simulate upload delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const content = await file.text()

    try {
      const tasks = parseCSV(content)

      const uploadedFile: UploadedFile = {
        id: Date.now().toString(),
        name: file.name,
        size: file.size,
        uploadedAt: new Date(),
        taskCount: tasks.length,
        status: "completed",
        tasks,
      }

      mockFiles.push(uploadedFile)
      mockTasks.push(...tasks)

      return uploadedFile
    } catch (error) {
      const uploadedFile: UploadedFile = {
        id: Date.now().toString(),
        name: file.name,
        size: file.size,
        uploadedAt: new Date(),
        taskCount: 0,
        status: "error",
        tasks: [],
      }

      mockFiles.push(uploadedFile)
      throw error
    }
  },

  // Get all uploaded files
  getFiles: async (): Promise<UploadedFile[]> => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return [...mockFiles]
  },

  // Get all tasks
  getTasks: async (): Promise<Task[]> => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return [...mockTasks]
  },

  // Get tasks by status
  getTasksByStatus: async (status: Task["status"]): Promise<Task[]> => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return mockTasks.filter((task) => task.status === status)
  },

  // Update task
  updateTask: async (id: string, updates: Partial<Task>): Promise<Task | null> => {
    await new Promise((resolve) => setTimeout(resolve, 400))

    const index = mockTasks.findIndex((task) => task.id === id)
    if (index === -1) return null

    mockTasks[index] = { ...mockTasks[index], ...updates }
    return mockTasks[index]
  },

  // Delete file and its tasks
  deleteFile: async (fileId: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 400))

    const fileIndex = mockFiles.findIndex((file) => file.id === fileId)
    if (fileIndex === -1) return false

    const file = mockFiles[fileIndex]

    // Remove associated tasks
    file.tasks.forEach((task) => {
      const taskIndex = mockTasks.findIndex((t) => t.id === task.id)
      if (taskIndex !== -1) {
        mockTasks.splice(taskIndex, 1)
      }
    })

    mockFiles.splice(fileIndex, 1)
    return true
  },
}

// Generate sample CSV content for download
export function generateSampleCSV(): string {
  const headers = ["title", "description", "priority", "category", "due_date"]
  const sampleData = [
    ["Customer Follow-up Call", "Call customer about their recent purchase", "high", "Sales", "2024-02-15"],
    ["Update Product Catalog", "Review and update product descriptions", "medium", "Marketing", "2024-02-20"],
    ["Technical Support Ticket", "Resolve customer technical issue #1234", "high", "Support", "2024-02-12"],
    ["Monthly Report Preparation", "Prepare monthly sales performance report", "low", "Operations", "2024-02-28"],
    ["Team Meeting Setup", "Schedule and prepare agenda for team meeting", "medium", "HR", "2024-02-18"],
  ]

  return [headers.join(","), ...sampleData.map((row) => row.join(","))].join("\n")
}
