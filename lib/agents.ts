export interface Agent {
  id: string
  name: string
  email: string
  phone: string
  department: string
  status: "active" | "inactive"
  createdAt: Date
  tasksAssigned: number
}


const mockAgents: Agent[] = [
  {
    id: "1",
    name: "John Smith",
    email: "john.smith@company.com",
    phone: "+1-555-0101",
    department: "Sales",
    status: "active",
    createdAt: new Date("2024-01-15"),
    tasksAssigned: 5,
  },
  {
    id: "2",
    name: "Sarah Johnson",
    email: "sarah.johnson@company.com",
    phone: "+1-555-0102",
    department: "Marketing",
    status: "active",
    createdAt: new Date("2024-01-20"),
    tasksAssigned: 3,
  },
  {
    id: "3",
    name: "Mike Davis",
    email: "mike.davis@company.com",
    phone: "+1-555-0103",
    department: "Support",
    status: "inactive",
    createdAt: new Date("2024-01-10"),
    tasksAssigned: 0,
  },
]


export const agentService = {
  
  getAll: async (): Promise<Agent[]> => {
    
    await new Promise((resolve) => setTimeout(resolve, 500))
    return [...mockAgents]
  },


  getById: async (id: string): Promise<Agent | null> => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return mockAgents.find((agent) => agent.id === id) || null
  },

 
  create: async (agentData: Omit<Agent, "id" | "createdAt" | "tasksAssigned">): Promise<Agent> => {
    await new Promise((resolve) => setTimeout(resolve, 800))

    const newAgent: Agent = {
      ...agentData,
      id: Date.now().toString(),
      createdAt: new Date(),
      tasksAssigned: 0,
    }

    mockAgents.push(newAgent)
    return newAgent
  },

  
  update: async (id: string, updates: Partial<Omit<Agent, "id" | "createdAt">>): Promise<Agent | null> => {
    await new Promise((resolve) => setTimeout(resolve, 600))

    const index = mockAgents.findIndex((agent) => agent.id === id)
    if (index === -1) return null

    mockAgents[index] = { ...mockAgents[index], ...updates }
    return mockAgents[index]
  },

  
  delete: async (id: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 400))

    const index = mockAgents.findIndex((agent) => agent.id === id)
    if (index === -1) return false

    mockAgents.splice(index, 1)
    return true
  },

  
  getByDepartment: async (department: string): Promise<Agent[]> => {
    await new Promise((resolve) => setTimeout(resolve, 400))
    return mockAgents.filter((agent) => agent.department === department)
  },
}

export const DEPARTMENTS = ["Sales", "Marketing", "Support", "Operations", "HR", "IT"] as const
