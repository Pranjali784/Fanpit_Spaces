import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/db"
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
    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const spaces = await Space.find({ owner: payload.userId }).sort({ createdAt: -1 })

    return NextResponse.json({ spaces })
  } catch (error) {
    console.error("Error fetching user spaces:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
