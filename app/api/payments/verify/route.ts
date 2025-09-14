import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/db"
import Booking from "@/models/Booking"
import { verifyAccessToken } from "@/lib/auth"
import crypto from "crypto"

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

    const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json()

    // Verify booking exists and belongs to user
    const booking = await Booking.findById(bookingId)
    if (!booking || booking.user.toString() !== payload.userId) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET || "test_secret"
    const body = razorpay_order_id + "|" + razorpay_payment_id
    const expectedSignature = crypto.createHmac("sha256", keySecret).update(body.toString()).digest("hex")

    const isValidSignature = expectedSignature === razorpay_signature

    if (isValidSignature) {
      // Update booking status
      booking.paymentStatus = "paid"
      booking.status = "confirmed"
      booking.paymentId = razorpay_payment_id
      booking.razorpayOrderId = razorpay_order_id
      await booking.save()

      return NextResponse.json({
        message: "Payment verified successfully",
        booking,
      })
    } else {
      booking.paymentStatus = "failed"
      booking.status = "cancelled"
      await booking.save()

      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 })
    }
  } catch (error) {
    console.error("Error verifying payment:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
