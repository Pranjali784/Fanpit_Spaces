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

    if (booking.checkIn) {
      return NextResponse.json({ error: "Cannot mark as no-show - guest is already checked in" }, { status: 400 })
    }

    if (booking.status === "no_show") {
      return NextResponse.json({ error: "Booking is already marked as no-show" }, { status: 400 })
    }

    // Update booking status to no-show
    booking.status = "no_show"

    await booking.save()

    return NextResponse.json({
      message: "Booking marked as no-show",
      booking,
    })
  } catch (error) {
    console.error("Error marking no-show:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
