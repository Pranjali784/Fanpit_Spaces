"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, QrCode, Clock, Users, CheckCircle, XCircle, Calendar } from "lucide-react"
import Navbar from "@/components/navbar"

interface Booking {
  _id: string
  space: {
    name: string
    address: {
      city: string
    }
  }
  user: {
    name: string
    email: string
    phone?: string
  }
  startTime: string
  endTime: string
  status: string
  totalAmount: number
  checkIn?: {
    time: string
    staff: string
  }
  checkOut?: {
    time: string
    staff: string
  }
}

export default function CheckinPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState("today")
  const [stats, setStats] = useState({
    totalBookings: 0,
    checkedIn: 0,
    pending: 0,
    noShows: 0,
  })

  useEffect(() => {
    fetchBookings()
  }, [])

  useEffect(() => {
    filterBookings()
  }, [bookings, searchTerm, statusFilter, dateFilter])

  const fetchBookings = async () => {
    try {
      const response = await fetch("/api/checkin/bookings", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setBookings(data.bookings)
        calculateStats(data.bookings)
      }
    } catch (error) {
      console.error("Error fetching bookings:", error)
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = (bookings: Booking[]) => {
    const today = new Date().toDateString()
    const todayBookings = bookings.filter((booking) => new Date(booking.startTime).toDateString() === today)

    setStats({
      totalBookings: todayBookings.length,
      checkedIn: todayBookings.filter((b) => b.checkIn).length,
      pending: todayBookings.filter((b) => b.status === "confirmed" && !b.checkIn).length,
      noShows: todayBookings.filter((b) => b.status === "no_show").length,
    })
  }

  const filterBookings = () => {
    let filtered = bookings

    // Date filter
    if (dateFilter === "today") {
      const today = new Date().toDateString()
      filtered = filtered.filter((booking) => new Date(booking.startTime).toDateString() === today)
    } else if (dateFilter === "tomorrow") {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      filtered = filtered.filter((booking) => new Date(booking.startTime).toDateString() === tomorrow.toDateString())
    }

    // Status filter
    if (statusFilter !== "all") {
      if (statusFilter === "checked_in") {
        filtered = filtered.filter((booking) => booking.checkIn && !booking.checkOut)
      } else if (statusFilter === "checked_out") {
        filtered = filtered.filter((booking) => booking.checkOut)
      } else if (statusFilter === "pending") {
        filtered = filtered.filter((booking) => booking.status === "confirmed" && !booking.checkIn)
      } else {
        filtered = filtered.filter((booking) => booking.status === statusFilter)
      }
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (booking) =>
          booking.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.space.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking._id.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    setFilteredBookings(filtered)
  }

  const handleCheckIn = async (bookingId: string) => {
    try {
      const response = await fetch(`/api/checkin/${bookingId}/checkin`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      })

      if (response.ok) {
        fetchBookings() // Refresh data
      } else {
        const error = await response.json()
        alert(error.error || "Failed to check in")
      }
    } catch (error) {
      console.error("Error checking in:", error)
      alert("Failed to check in")
    }
  }

  const handleCheckOut = async (bookingId: string) => {
    try {
      const response = await fetch(`/api/checkin/${bookingId}/checkout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      })

      if (response.ok) {
        fetchBookings() // Refresh data
      } else {
        const error = await response.json()
        alert(error.error || "Failed to check out")
      }
    } catch (error) {
      console.error("Error checking out:", error)
      alert("Failed to check out")
    }
  }

  const handleMarkNoShow = async (bookingId: string) => {
    if (!confirm("Are you sure you want to mark this booking as no-show?")) {
      return
    }

    try {
      const response = await fetch(`/api/checkin/${bookingId}/no-show`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      })

      if (response.ok) {
        fetchBookings() // Refresh data
      } else {
        const error = await response.json()
        alert(error.error || "Failed to mark as no-show")
      }
    } catch (error) {
      console.error("Error marking no-show:", error)
      alert("Failed to mark as no-show")
    }
  }

  const getStatusBadge = (booking: Booking) => {
    if (booking.checkOut) {
      return <Badge className="bg-blue-100 text-blue-800">Checked Out</Badge>
    } else if (booking.checkIn) {
      return <Badge className="bg-green-100 text-green-800">Checked In</Badge>
    } else if (booking.status === "no_show") {
      return <Badge className="bg-red-100 text-red-800">No Show</Badge>
    } else if (booking.status === "confirmed") {
      const now = new Date()
      const startTime = new Date(booking.startTime)
      if (now > startTime) {
        return <Badge className="bg-yellow-100 text-yellow-800">Overdue</Badge>
      } else {
        return <Badge className="bg-gray-100 text-gray-800">Pending</Badge>
      }
    } else {
      return <Badge variant="outline">{booking.status}</Badge>
    }
  }

  const getActionButtons = (booking: Booking) => {
    if (booking.checkOut) {
      return <span className="text-muted-foreground text-sm">Completed</span>
    } else if (booking.checkIn) {
      return (
        <Button size="sm" onClick={() => handleCheckOut(booking._id)} className="bg-blue-600 hover:bg-blue-700">
          Check Out
        </Button>
      )
    } else if (booking.status === "no_show") {
      return <span className="text-muted-foreground text-sm">No Show</span>
    } else if (booking.status === "confirmed") {
      return (
        <div className="flex space-x-2">
          <Button size="sm" onClick={() => handleCheckIn(booking._id)} className="bg-green-600 hover:bg-green-700">
            Check In
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleMarkNoShow(booking._id)}>
            No Show
          </Button>
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar user={{ name: "Staff", role: "staff" }} />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading check-in dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={{ name: "Staff", role: "staff" }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Check-in Dashboard</h1>
          <p className="text-muted-foreground">Manage guest check-ins and check-outs</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBookings}</div>
              <p className="text-xs text-muted-foreground">Total reservations</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Checked In</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.checkedIn}</div>
              <p className="text-xs text-muted-foreground">Currently in space</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <p className="text-xs text-muted-foreground">Awaiting check-in</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">No Shows</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.noShows}</div>
              <p className="text-xs text-muted-foreground">Missed bookings</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search bookings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="tomorrow">Tomorrow</SelectItem>
                  <SelectItem value="all">All Dates</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="checked_in">Checked In</SelectItem>
                  <SelectItem value="checked_out">Checked Out</SelectItem>
                  <SelectItem value="no_show">No Show</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" className="w-full bg-transparent">
                <QrCode className="h-4 w-4 mr-2" />
                Scan QR Code
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Bookings Table */}
        <Card>
          <CardHeader>
            <CardTitle>Bookings ({filteredBookings.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredBookings.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No bookings found</h3>
                <p className="text-muted-foreground">No bookings match your current filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Guest</TableHead>
                      <TableHead>Space</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBookings.map((booking) => {
                      const startTime = new Date(booking.startTime)
                      const endTime = new Date(booking.endTime)
                      const duration = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60))

                      return (
                        <TableRow key={booking._id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{booking.user.name}</div>
                              <div className="text-sm text-muted-foreground">{booking.user.email}</div>
                              {booking.user.phone && (
                                <div className="text-sm text-muted-foreground">{booking.user.phone}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{booking.space.name}</div>
                              <div className="text-sm text-muted-foreground">{booking.space.address.city}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">
                                {startTime.toLocaleTimeString("en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {startTime.toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">{duration}h</span>
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(booking)}
                            {booking.checkIn && (
                              <div className="text-xs text-muted-foreground mt-1">
                                In:{" "}
                                {new Date(booking.checkIn.time).toLocaleTimeString("en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                            )}
                            {booking.checkOut && (
                              <div className="text-xs text-muted-foreground mt-1">
                                Out:{" "}
                                {new Date(booking.checkOut.time).toLocaleTimeString("en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">₹{booking.totalAmount}</span>
                          </TableCell>
                          <TableCell>{getActionButtons(booking)}</TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
