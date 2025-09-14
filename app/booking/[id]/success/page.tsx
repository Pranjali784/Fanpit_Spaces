"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, Calendar, Clock, MapPin, Download, Share, Home } from "lucide-react"
import Navbar from "@/components/navbar"

interface Booking {
  _id: string
  space: {
    name: string
    address: {
      city: string
      state: string
    }
  }
  user: {
    name: string
    email: string
  }
  startTime: string
  endTime: string
  totalAmount: number
  status: string
  paymentStatus: string
  paymentId: string
}

export default function BookingSuccessPage() {
  const params = useParams()
  const router = useRouter()
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      fetchBooking(params.id as string)
    }
  }, [params.id])

  const fetchBooking = async (id: string) => {
    try {
      const response = await fetch(`/api/bookings/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setBooking(data.booking)
      } else {
        router.push("/bookings")
      }
    } catch (error) {
      console.error("Error fetching booking:", error)
      router.push("/bookings")
    } finally {
      setLoading(false)
    }
  }

  const generateBookingCode = (bookingId: string) => {
    return bookingId.slice(-8).toUpperCase()
  }

  const downloadBookingConfirmation = () => {
    if (!booking) return

    const bookingDetails = `
FANPIT SPACES - BOOKING CONFIRMATION

Booking Code: ${generateBookingCode(booking._id)}
Space: ${booking.space.name}
Location: ${booking.space.address.city}, ${booking.space.address.state}
Guest: ${booking.user.name}
Email: ${booking.user.email}

Date & Time:
${new Date(booking.startTime).toLocaleDateString("en-US", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
})}
${new Date(booking.startTime).toLocaleTimeString("en-US", {
  hour: "2-digit",
  minute: "2-digit",
})} - ${new Date(booking.endTime).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })}

Amount Paid: ₹${booking.totalAmount}
Payment ID: ${booking.paymentId}
Status: ${booking.status}

Please present this confirmation at the venue.
For support, contact: support@fanpit.live
    `

    const blob = new Blob([bookingDetails], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `fanpit-booking-${generateBookingCode(booking._id)}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const shareBooking = async () => {
    if (!booking) return

    const shareData = {
      title: "Fanpit Spaces Booking Confirmed",
      text: `I've booked ${booking.space.name} for ${new Date(booking.startTime).toLocaleDateString()}`,
      url: window.location.href,
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (error) {
        console.log("Error sharing:", error)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`${shareData.text} - ${shareData.url}`)
      alert("Booking details copied to clipboard!")
    }
  }

  if (loading || !booking) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading booking confirmation...</p>
          </div>
        </div>
      </div>
    )
  }

  const startDateTime = new Date(booking.startTime)
  const endDateTime = new Date(booking.endTime)
  const duration = Math.round((endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60 * 60))

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Success Header */}
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Booking Confirmed!</h1>
            <p className="text-muted-foreground">Your space has been successfully booked</p>
          </div>

          {/* Booking Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Booking Details</span>
                <Badge className="bg-green-100 text-green-800">Confirmed</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Booking Code */}
              <div className="bg-primary/5 p-4 rounded-lg text-center">
                <p className="text-sm text-muted-foreground mb-1">Booking Code</p>
                <p className="text-2xl font-bold text-primary">{generateBookingCode(booking._id)}</p>
                <p className="text-xs text-muted-foreground mt-1">Present this code at the venue</p>
              </div>

              {/* Space Info */}
              <div>
                <h4 className="font-semibold text-lg">{booking.space.name}</h4>
                <div className="flex items-center text-muted-foreground mt-1">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span className="text-sm">
                    {booking.space.address.city}, {booking.space.address.state}
                  </span>
                </div>
              </div>

              <Separator />

              {/* Date & Time */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-3 text-muted-foreground" />
                    <span>Date</span>
                  </div>
                  <span className="font-medium">
                    {startDateTime.toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-3 text-muted-foreground" />
                    <span>Time</span>
                  </div>
                  <span className="font-medium">
                    {startDateTime.toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    -{" "}
                    {endDateTime.toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span>Duration</span>
                  <span className="font-medium">
                    {duration} hour{duration > 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              <Separator />

              {/* Payment Info */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span>Amount Paid</span>
                  <span className="font-semibold text-lg text-primary">₹{booking.totalAmount}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-muted-foreground">
                  <span>Payment ID</span>
                  <span>{booking.paymentId}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-muted-foreground">
                  <span>Payment Status</span>
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    {booking.paymentStatus}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Important Information */}
          <Card>
            <CardHeader>
              <CardTitle>Important Information</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Please arrive on time for your booking</li>
                <li>• Present your booking code at the venue</li>
                <li>• Bring a valid ID for verification</li>
                <li>• Follow the space guidelines and respect other users</li>
                <li>• For any changes or cancellations, contact support at least 24 hours in advance</li>
              </ul>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button onClick={downloadBookingConfirmation} variant="outline" className="w-full bg-transparent">
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button onClick={shareBooking} variant="outline" className="w-full bg-transparent">
              <Share className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Link href="/" className="w-full">
              <Button className="w-full">
                <Home className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle>What's Next?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-semibold">
                    1
                  </div>
                  <div>
                    <p className="font-medium">Check your email</p>
                    <p className="text-sm text-muted-foreground">
                      We've sent a confirmation email to {booking.user.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-semibold">
                    2
                  </div>
                  <div>
                    <p className="font-medium">Prepare for your visit</p>
                    <p className="text-sm text-muted-foreground">
                      Review the space amenities and plan your work accordingly
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-semibold">
                    3
                  </div>
                  <div>
                    <p className="font-medium">Enjoy your space</p>
                    <p className="text-sm text-muted-foreground">
                      Make the most of your booked time and connect with the community
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Support */}
          <div className="text-center text-sm text-muted-foreground">
            <p>
              Need help? Contact us at{" "}
              <a href="mailto:support@fanpit.live" className="text-primary hover:underline">
                support@fanpit.live
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
