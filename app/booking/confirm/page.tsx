"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Calendar, Clock, MapPin, Users, CreditCard, ArrowLeft, Check } from "lucide-react"
import Navbar from "@/components/navbar"

interface BookingData {
  spaceId: string
  date: string
  time: string
  duration: number
  totalAmount: number
}

interface Space {
  _id: string
  name: string
  address: {
    street: string
    city: string
    state: string
  }
  capacity: number
  images: string[]
}

export default function BookingConfirmPage() {
  const router = useRouter()
  const [bookingData, setBookingData] = useState<BookingData | null>(null)
  const [space, setSpace] = useState<Space | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [userDetails, setUserDetails] = useState({
    name: "",
    email: "",
    phone: "",
    notes: "",
  })

  useEffect(() => {
    const storedBooking = localStorage.getItem("pendingBooking")
    if (storedBooking) {
      const booking = JSON.parse(storedBooking)
      setBookingData(booking)
      fetchSpace(booking.spaceId)
    } else {
      router.push("/spaces")
    }
  }, [router])

  const fetchSpace = async (spaceId: string) => {
    try {
      const response = await fetch(`/api/spaces/${spaceId}`)
      if (response.ok) {
        const data = await response.json()
        setSpace(data.space)
      }
    } catch (error) {
      console.error("Error fetching space:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setUserDetails((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleConfirmBooking = async () => {
    if (!bookingData || !space) return

    // Validate user details
    if (!userDetails.name || !userDetails.email || !userDetails.phone) {
      alert("Please fill in all required fields")
      return
    }

    setProcessing(true)

    try {
      // Create booking
      const bookingResponse = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify({
          spaceId: bookingData.spaceId,
          startTime: new Date(`${bookingData.date}T${bookingData.time}`),
          endTime: new Date(
            new Date(`${bookingData.date}T${bookingData.time}`).getTime() + bookingData.duration * 60 * 60 * 1000,
          ),
          totalAmount: bookingData.totalAmount,
          userDetails,
          notes: userDetails.notes,
        }),
      })

      if (bookingResponse.ok) {
        const booking = await bookingResponse.json()

        // Clear pending booking
        localStorage.removeItem("pendingBooking")

        // Redirect to payment
        router.push(`/booking/${booking.booking._id}/payment`)
      } else {
        const error = await bookingResponse.json()
        alert(error.error || "Failed to create booking")
      }
    } catch (error) {
      console.error("Error creating booking:", error)
      alert("Failed to create booking")
    } finally {
      setProcessing(false)
    }
  }

  if (loading || !bookingData || !space) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading booking details...</p>
          </div>
        </div>
      </div>
    )
  }

  const startDateTime = new Date(`${bookingData.date}T${bookingData.time}`)
  const endDateTime = new Date(startDateTime.getTime() + bookingData.duration * 60 * 60 * 1000)

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Space
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Confirm Your Booking</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* User Details */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Your Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        value={userDetails.name}
                        onChange={(e) => handleInputChange("name", e.target.value)}
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={userDetails.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        placeholder="Enter your email"
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={userDetails.phone}
                        onChange={(e) => handleInputChange("phone", e.target.value)}
                        placeholder="Enter your phone number"
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="notes">Special Requests (Optional)</Label>
                      <Textarea
                        id="notes"
                        value={userDetails.notes}
                        onChange={(e) => handleInputChange("notes", e.target.value)}
                        placeholder="Any special requests or notes..."
                        rows={3}
                      />
                    </div>
                  </div>
                </div>

                {/* Terms and Conditions */}
                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">Booking Terms</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Cancellation allowed up to 24 hours before booking time</li>
                    <li>• Please arrive on time for your booking</li>
                    <li>• Follow space guidelines and respect other users</li>
                    <li>• Payment is required to confirm your booking</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Space Info */}
                <div>
                  <h4 className="font-semibold text-lg">{space.name}</h4>
                  <div className="flex items-center text-muted-foreground mt-1">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="text-sm">
                      {space.address.city}, {space.address.state}
                    </span>
                  </div>
                </div>

                <Separator />

                {/* Booking Details */}
                <div className="space-y-3">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-3 text-muted-foreground" />
                    <div>
                      <div className="font-medium">
                        {startDateTime.toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-3 text-muted-foreground" />
                    <div>
                      <div className="font-medium">
                        {startDateTime.toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        -{" "}
                        {endDateTime.toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {bookingData.duration} hour{bookingData.duration > 1 ? "s" : ""}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-3 text-muted-foreground" />
                    <div>
                      <div className="font-medium">Up to {space.capacity} people</div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Price Breakdown */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Duration</span>
                    <span>
                      {bookingData.duration} hour{bookingData.duration > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rate</span>
                    <span>₹{(bookingData.totalAmount / bookingData.duration).toFixed(2)}/hour</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span className="text-primary">₹{bookingData.totalAmount}</span>
                  </div>
                </div>

                {/* Confirm Button */}
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleConfirmBooking}
                  disabled={processing || !userDetails.name || !userDetails.email || !userDetails.phone}
                >
                  {processing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Proceed to Payment
                    </>
                  )}
                </Button>

                <div className="text-center">
                  <div className="flex items-center justify-center text-sm text-muted-foreground">
                    <Check className="h-4 w-4 mr-1 text-green-500" />
                    Secure payment with Razorpay
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
