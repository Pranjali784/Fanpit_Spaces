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

    const { bookingId, amount } = await request.json()

    // Verify booking exists and belongs to user
    const booking = await Booking.findById(bookingId)
    if (!booking || booking.user.toString() !== payload.userId) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100), // Convert to paise
      currency: "INR",
      receipt: `booking_${bookingId}`,
      notes: {
        bookingId: bookingId,
      },
    })

    booking.razorpayOrderId = order.id
    await booking.save()

    return NextResponse.json(order)
  } catch (error) {
    console.error("Error creating payment order:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
