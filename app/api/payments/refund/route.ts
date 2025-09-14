import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/db"
import Booking from "@/models/Booking"
import { verifyAccessToken } from "@/lib/auth"
const Razorpay = require("razorpay")

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_key",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "test_secret",
})

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Authorization token required" }, { status: 401 })
    }

    const payload = verifyAccessToken(token)
    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { bookingId, amount, reason } = await request.json()

    // Verify booking exists and user has permission (owner or admin)
    const booking = await Booking.findById(bookingId).populate("space")
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    // Check if user is the booking owner or space owner
    const isBookingOwner = booking.user.toString() === payload.userId
    const isSpaceOwner = booking.space.owner.toString() === payload.userId
    const isAdmin = payload.role === "admin"

    if (!isBookingOwner && !isSpaceOwner && !isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    // Check if booking is paid
    if (booking.paymentStatus !== "paid") {
      return NextResponse.json({ error: "Booking is not paid" }, { status: 400 })
    }

    // Create refund
    const refund = await razorpay.payments.refund(booking.paymentId, {
      amount: Math.round(amount * 100), // Convert to paise
      notes: {
        bookingId: bookingId,
        reason: reason || "Booking cancellation",
      },
    })

    // Update booking status
    booking.paymentStatus = "refunded"
    booking.status = "cancelled"
    booking.refundId = refund.id
    await booking.save()

    return NextResponse.json({
      message: "Refund initiated successfully",
      refund,
      booking,
    })
  } catch (error) {
    console.error("Error creating refund:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
