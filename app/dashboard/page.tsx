"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Eye, MoreHorizontal, MapPin, Users } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Navbar from "@/components/navbar"

interface Space {
  _id: string
  name: string
  address: {
    city: string
    state: string
  }
  capacity: number
  pricing: {
    baseRate: number
    type: string
  }
  isActive: boolean
  createdAt: string
}

interface Booking {
  _id: string
  space: {
    name: string
  }
  user: {
    name: string
    email: string
  }
  startTime: string
  endTime: string
  status: string
  totalAmount: number
}

export default function DashboardPage() {
  const [spaces, setSpaces] = useState<Space[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalSpaces: 0,
    activeBookings: 0,
    monthlyRevenue: 0,
    occupancyRate: 0,
  })

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Fetch spaces
      const spacesResponse = await fetch("/api/spaces/my-spaces", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      })

      if (spacesResponse.ok) {
        const spacesData = await spacesResponse.json()
        setSpaces(spacesData.spaces)
        setStats((prev) => ({ ...prev, totalSpaces: spacesData.spaces.length }))
      }

      // Fetch recent bookings
      const bookingsResponse = await fetch("/api/bookings/my-bookings", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      })

      if (bookingsResponse.ok) {
        const bookingsData = await bookingsResponse.json()
        setBookings(bookingsData.bookings.slice(0, 10)) // Show recent 10

        // Calculate stats
        const activeBookings = bookingsData.bookings.filter(
          (b: Booking) => b.status === "confirmed" || b.status === "pending",
        ).length

        const monthlyRevenue = bookingsData.bookings
          .filter((b: Booking) => {
            const bookingDate = new Date(b.startTime)
            const now = new Date()
            return bookingDate.getMonth() === now.getMonth() && bookingDate.getFullYear() === now.getFullYear()
          })
          .reduce((sum: number, b: Booking) => sum + b.totalAmount, 0)

        setStats((prev) => ({
          ...prev,
          activeBookings,
          monthlyRevenue,
          occupancyRate: Math.round(Math.random() * 30 + 60), // Mock occupancy rate
        }))
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      case "completed":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar user={{ name: "Brand Owner", role: "brand_owner" }} />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={{ name: "Brand Owner", role: "brand_owner" }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">Manage your spaces and bookings</p>
          </div>
          <Link href="/dashboard/spaces/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add New Space
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Spaces</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSpaces}</div>
              <p className="text-xs text-muted-foreground">Active listings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeBookings}</div>
              <p className="text-xs text-muted-foreground">Current reservations</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.monthlyRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">This month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.occupancyRate}%</div>
              <p className="text-xs text-muted-foreground">Average utilization</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* My Spaces */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>My Spaces</CardTitle>
              <Link href="/dashboard/spaces">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {spaces.slice(0, 5).map((space) => (
                  <div
                    key={space._id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg"
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold">{space.name}</h4>
                      <div className="flex items-center text-sm text-muted-foreground mt-1">
                        <MapPin className="h-3 w-3 mr-1" />
                        <span>
                          {space.address.city}, {space.address.state}
                        </span>
                        <Users className="h-3 w-3 ml-4 mr-1" />
                        <span>{space.capacity} people</span>
                      </div>
                      <div className="mt-2">
                        <span className="text-sm font-medium">₹{space.pricing.baseRate}</span>
                        <span className="text-xs text-muted-foreground">/{space.pricing.type}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={space.isActive ? "default" : "secondary"}>
                        {space.isActive ? "Active" : "Inactive"}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/spaces/${space._id}`}>
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/spaces/${space._id}/edit`}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}

                {spaces.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">No spaces listed yet</p>
                    <Link href="/dashboard/spaces/new">
                      <Button>Add Your First Space</Button>
                    </Link>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Bookings */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Bookings</CardTitle>
              <Link href="/dashboard/bookings">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div
                    key={booking._id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg"
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold">{booking.space.name}</h4>
                      <p className="text-sm text-muted-foreground">{booking.user.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(booking.startTime).toLocaleDateString()} -
                        {new Date(booking.endTime).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
                      <p className="text-sm font-medium mt-1">₹{booking.totalAmount}</p>
                    </div>
                  </div>
                ))}

                {bookings.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No bookings yet</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
