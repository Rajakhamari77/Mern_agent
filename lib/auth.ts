export interface User {
  id: string
  email: string
  role: "admin"
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}


const ADMIN_CREDENTIALS = {
  email: "admin@example.com",
  password: "admin123",
}


export function generateMockToken(user: User): string {
  return btoa(JSON.stringify({ ...user, exp: Date.now() + 24 * 60 * 60 * 1000 }))
}


export function validateToken(token: string): User | null {
  try {
    const decoded = JSON.parse(atob(token))
    if (decoded.exp < Date.now()) {
      return null 
    }
    return { id: decoded.id, email: decoded.email, role: decoded.role }
  } catch {
    return null
  }
}

// Mock login function
export async function loginUser(email: string, password: string): Promise<{ user: User; token: string } | null> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000))

  if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
    const user: User = {
      id: "1",
      email: ADMIN_CREDENTIALS.email,
      role: "admin",
    }
    const token = generateMockToken(user)
    return { user, token }
  }

  return null
}

// Storage utilities
export const authStorage = {
  setToken: (token: string) => localStorage.setItem("auth_token", token),
  getToken: () => localStorage.getItem("auth_token"),
  removeToken: () => localStorage.removeItem("auth_token"),
  setUser: (user: User) => localStorage.setItem("auth_user", JSON.stringify(user)),
  getUser: (): User | null => {
    const userData = localStorage.getItem("auth_user")
    return userData ? JSON.parse(userData) : null
  },
  removeUser: () => localStorage.removeItem("auth_user"),
}
