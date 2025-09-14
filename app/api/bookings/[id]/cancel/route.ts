import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/db"
import Booking from "@/models/Booking"
import { verifyAccessToken } from "@/lib/auth"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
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

    const booking = await Booking.findById(params.id)
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    // Check if user owns this booking
    if (booking.user.toString() !== payload.userId) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    // Check if booking can be cancelled (24 hours before start time)
    const now = new Date()
    const bookingStart = new Date(booking.startTime)
    const hoursUntilBooking = (bookingStart.getTime() - now.getTime()) / (1000 * 60 * 60)

    if (hoursUntilBooking <= 24) {
      return NextResponse.json({ error: "Cannot cancel booking less than 24 hours before start time" }, { status: 400 })
    }

    if (booking.status !== "confirmed") {
      return NextResponse.json({ error: "Only confirmed bookings can be cancelled" }, { status: 400 })
    }

    // Update booking status
    booking.status = "cancelled"
    await booking.save()

    // In a real implementation, you would also:
    // 1. Process refund through Razorpay
    // 2. Send cancellation email
    // 3. Update space availability

    return NextResponse.json({
      message: "Booking cancelled successfully",
      booking,
    })
  } catch (error) {
    console.error("Error cancelling booking:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
