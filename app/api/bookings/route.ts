import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/db"
import Booking from "@/models/Booking"
import Space from "@/models/Space"
import { verifyAccessToken } from "@/lib/auth"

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

    const { spaceId, startTime, endTime, totalAmount, userDetails, notes } = await request.json()

    // Validate required fields
    if (!spaceId || !startTime || !endTime || !totalAmount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Check if space exists
    const space = await Space.findById(spaceId)
    if (!space) {
      return NextResponse.json({ error: "Space not found" }, { status: 404 })
    }

    // Check for conflicting bookings
    const conflictingBooking = await Booking.findOne({
      space: spaceId,
      $or: [
        {
          startTime: { $lt: endTime },
          endTime: { $gt: startTime },
        },
      ],
      status: { $in: ["pending", "confirmed"] },
    })

    if (conflictingBooking) {
      return NextResponse.json({ error: "Time slot is already booked" }, { status: 409 })
    }

    // Create booking
    const booking = new Booking({
      space: spaceId,
      user: payload.userId,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      totalAmount,
      notes,
      status: "pending",
      paymentStatus: "pending",
    })

    await booking.save()

    // Populate space and user details
    await booking.populate("space", "name address capacity")
    await booking.populate("user", "name email")

    return NextResponse.json({ message: "Booking created successfully", booking }, { status: 201 })
  } catch (error) {
    console.error("Error creating booking:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
