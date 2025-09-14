"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"

interface User {
  id: string
  email: string
  name: string
  role: "consumer" | "brand_owner" | "staff"
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem("accessToken")
      const userData = localStorage.getItem("user")

      if (token && userData) {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
      }
    } catch (error) {
      console.error("Auth check error:", error)
      localStorage.removeItem("accessToken")
      localStorage.removeItem("user")
    } finally {
      setLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    if (response.ok) {
      localStorage.setItem("accessToken", data.accessToken)
      localStorage.setItem("user", JSON.stringify(data.user))
      setUser(data.user)

      // Redirect based on role
      switch (data.user.role) {
        case "brand_owner":
          router.push("/dashboard")
          break
        case "staff":
          router.push("/checkin")
          break
        default:
          router.push("/spaces")
      }
    } else {
      throw new Error(data.error || "Login failed")
    }
  }

  const logout = () => {
    localStorage.removeItem("accessToken")
    localStorage.removeItem("user")
    setUser(null)
    router.push("/")
  }

  // Route protection
  useEffect(() => {
    if (!loading && !user) {
      const protectedRoutes = ["/dashboard", "/checkin", "/booking", "/profile"]
      const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route))

      if (isProtectedRoute) {
        router.push("/login")
      }
    }

    if (!loading && user) {
      // Role-based redirects
      if (pathname.startsWith("/dashboard") && user.role !== "brand_owner") {
        router.push("/")
      }

      if (pathname.startsWith("/checkin") && user.role !== "staff") {
        router.push("/")
      }
    }
  }, [user, loading, pathname, router])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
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
