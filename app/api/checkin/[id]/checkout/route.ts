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
    if (!payload || payload.role !== "staff") {
      return NextResponse.json({ error: "Staff access required" }, { status: 403 })
    }

    const booking = await Booking.findById(params.id)
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    if (!booking.checkIn) {
      return NextResponse.json({ error: "Guest is not checked in" }, { status: 400 })
    }

    if (booking.checkOut) {
      return NextResponse.json({ error: "Guest is already checked out" }, { status: 400 })
    }

    // Update booking with check-out info
    booking.checkOut = {
      time: new Date(),
      staff: payload.userId,
    }
    booking.status = "completed"

    await booking.save()

    return NextResponse.json({
      message: "Guest checked out successfully",
      booking,
    })
  } catch (error) {
    console.error("Error checking out guest:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
