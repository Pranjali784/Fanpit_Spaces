import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/db"
import Space from "@/models/Space"
import { verifyAccessToken } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const city = searchParams.get("city")
    const capacity = searchParams.get("capacity")
    const priceRange = searchParams.get("priceRange")

    const query: any = { isActive: true }

    if (city) {
      query["address.city"] = { $regex: city, $options: "i" }
    }

    if (capacity) {
      const capacityNum = Number.parseInt(capacity)
      query.capacity = { $gte: capacityNum }
    }

    if (priceRange) {
      const [min, max] = priceRange.split("-").map(Number)
      query["pricing.baseRate"] = { $gte: min, $lte: max }
    }

    const spaces = await Space.find(query).populate("owner", "name email").sort({ createdAt: -1 }).limit(50)

    return NextResponse.json({ spaces })
  } catch (error) {
    console.error("Error fetching spaces:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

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

    const spaceData = await request.json()

    // Validate required fields
    const requiredFields = ["name", "description", "address", "capacity", "pricing"]
    for (const field of requiredFields) {
      if (!spaceData[field]) {
        return NextResponse.json({ error: `${field} is required` }, { status: 400 })
      }
    }

    const space = new Space({
      ...spaceData,
      owner: payload.userId,
    })

    await space.save()

    return NextResponse.json({ message: "Space created successfully", space }, { status: 201 })
  } catch (error) {
    console.error("Error creating space:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
