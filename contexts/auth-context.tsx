"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { type AuthState, validateToken, authStorage } from "@/lib/auth"

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
  })
  const [loading, setLoading] = useState(true)

  
  useEffect(() => {
    const token = authStorage.getToken()
    const user = authStorage.getUser()

    if (token && user) {
      const validatedUser = validateToken(token)
      if (validatedUser) {
        setAuthState({
          user: validatedUser,
          token,
          isAuthenticated: true,
        })
      } else {
        
        authStorage.removeToken()
        authStorage.removeUser()
      }
    }

    setLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { loginUser } = await import("@/lib/auth")
      const result = await loginUser(email, password)

      if (result) {
        const { user, token } = result
        setAuthState({
          user,
          token,
          isAuthenticated: true,
        })

        authStorage.setToken(token)
        authStorage.setUser(user)
        return true
      }

      return false
    } catch (error) {
      console.error("Login error:", error)
      return false
    }
  }

  const logout = () => {
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
    })

    authStorage.removeToken()
    authStorage.removeUser()
  }

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
