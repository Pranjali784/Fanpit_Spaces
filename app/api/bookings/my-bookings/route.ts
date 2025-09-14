import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/db"
import Booking from "@/models/Booking"
import Space from "@/models/Space"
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
    if (!payload || payload.role !== "brand_owner") {
      return NextResponse.json({ error: "Brand owner access required" }, { status: 403 })
    }

    // Get all spaces owned by this user
    const ownedSpaces = await Space.find({ owner: payload.userId }).select("_id")
    const spaceIds = ownedSpaces.map((space) => space._id)

    // Get bookings for owned spaces
    const bookings = await Booking.find({ space: { $in: spaceIds } })
      .populate("space", "name address")
      .populate("user", "name email phone")
      .sort({ createdAt: -1 })

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error("Error fetching brand owner bookings:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
