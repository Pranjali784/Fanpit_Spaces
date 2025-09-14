import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/db"
import Space from "@/models/Space"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB()

    const space = await Space.findById(params.id).populate("owner", "name email")

    if (!space) {
      return NextResponse.json({ error: "Space not found" }, { status: 404 })
    }

    return NextResponse.json({ space })
  } catch (error) {
    console.error("Error fetching space:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
