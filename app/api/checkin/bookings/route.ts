import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/db"
import Booking from "@/models/Booking"
import { verifyAccessToken } from "@/lib/auth"

export async function GET(request: NextRequest) {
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

    // Get bookings for today and upcoming days
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const bookings = await Booking.find({
      startTime: { $gte: today },
      status: { $in: ["confirmed", "pending", "no_show", "completed"] },
    })
      .populate("space", "name address")
      .populate("user", "name email phone")
      .sort({ startTime: 1 })

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error("Error fetching check-in bookings:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
