"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calendar, Clock, MapPin, CreditCard, Shield, ArrowLeft, CheckCircle } from "lucide-react"
import Navbar from "@/components/navbar"

interface Booking {
  _id: string
  space: {
    name: string
    address: {
      city: string
      state: string
    }
    capacity: number
  }
  startTime: string
  endTime: string
  totalAmount: number
  status: string
  paymentStatus: string
}

declare global {
  interface Window {
    Razorpay: any
  }
}

export default function PaymentPage() {
  const params = useParams()
  const router = useRouter()
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchBooking(params.id as string)
    }
  }, [params.id])

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.async = true
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
    }
  }, [])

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

  const handlePayment = async () => {
    if (!booking) return

    setProcessing(true)

    try {
      // Create Razorpay order
      const orderResponse = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify({
          bookingId: booking._id,
          amount: booking.totalAmount,
        }),
      })

      if (!orderResponse.ok) {
        throw new Error("Failed to create payment order")
      }

      const orderData = await orderResponse.json()

      // Initialize Razorpay
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_key",
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Fanpit Spaces",
        description: `Booking for ${booking.space.name}`,
        order_id: orderData.id,
        handler: async (response: any) => {
          try {
            // Verify payment
            const verifyResponse = await fetch("/api/payments/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
              },
              body: JSON.stringify({
                bookingId: booking._id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            })

            if (verifyResponse.ok) {
              router.push(`/booking/${booking._id}/success`)
            } else {
              alert("Payment verification failed")
            }
          } catch (error) {
            console.error("Payment verification error:", error)
            alert("Payment verification failed")
          }
        },
        prefill: {
          name: "User Name",
          email: "user@example.com",
          contact: "9999999999",
        },
        theme: {
          color: "#8C52FF",
        },
        modal: {
          ondismiss: () => {
            setProcessing(false)
          },
        },
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (error) {
      console.error("Payment error:", error)
      alert("Failed to initiate payment")
      setProcessing(false)
    }
  }

  if (loading || !booking) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading payment details...</p>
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
        {/* Back Button */}
        <Button variant="ghost" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="space-y-6">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">Complete Your Payment</h1>
            <p className="text-muted-foreground">Secure payment powered by Razorpay</p>
          </div>

          {/* Booking Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Booking Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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

              {/* Booking Details */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-3 text-muted-foreground" />
                    <span>Date</span>
                  </div>
                  <span className="font-medium">
                    {startDateTime.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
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

              {/* Price */}
              <div className="flex justify-between items-center text-xl font-bold">
                <span>Total Amount</span>
                <span className="text-primary">₹{booking.totalAmount}</span>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between">
                <span>Status</span>
                <Badge variant={booking.paymentStatus === "paid" ? "default" : "secondary"}>
                  {booking.paymentStatus}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Payment Section */}
          {booking.paymentStatus !== "paid" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="h-5 w-5 mr-2" />
                  Payment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted p-4 rounded-lg">
                  <div className="flex items-center mb-2">
                    <Shield className="h-4 w-4 mr-2 text-green-500" />
                    <span className="text-sm font-medium">Secure Payment</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Your payment is secured by Razorpay with 256-bit SSL encryption. We accept all major credit cards,
                    debit cards, and UPI.
                  </p>
                </div>

                <Button className="w-full" size="lg" onClick={handlePayment} disabled={processing}>
                  {processing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Pay ₹{booking.totalAmount}
                    </>
                  )}
                </Button>

                <div className="text-center text-xs text-muted-foreground">
                  By proceeding, you agree to our Terms of Service and Privacy Policy
                </div>
              </CardContent>
            </Card>
          )}

          {/* Already Paid */}
          {booking.paymentStatus === "paid" && (
            <Card>
              <CardContent className="text-center py-8">
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Payment Completed</h3>
                <p className="text-muted-foreground mb-4">
                  Your booking has been confirmed and payment has been processed.
                </p>
                <Button onClick={() => router.push("/bookings")}>View My Bookings</Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
