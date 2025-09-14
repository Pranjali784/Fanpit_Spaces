// Demo data seeding script for Fanpit Spaces
// This creates demo users and spaces for testing

const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/fanpit-spaces"

// User Schema
const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, enum: ["consumer", "brand_owner", "staff"], default: "consumer" },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true },
)

// Space Schema
const SpaceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    capacity: { type: Number, required: true },
    amenities: [String],
    images: [String],
    pricing: {
      type: { type: String, enum: ["free", "hourly", "daily", "monthly"] },
      baseRate: Number,
      peakMultiplier: Number,
      offPeakMultiplier: Number,
    },
    availability: {
      days: [String],
      hours: {
        start: String,
        end: String,
      },
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

const User = mongoose.models.User || mongoose.model("User", UserSchema)
const Space = mongoose.models.Space || mongoose.model("Space", SpaceSchema)

async function seedData() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log("Connected to MongoDB")

    // Clear existing data
    await User.deleteMany({})
    await Space.deleteMany({})
    console.log("Cleared existing data")

    // Create demo users
    const hashedPassword = await bcrypt.hash("password123", 12)

    const users = await User.insertMany([
      {
        email: "consumer@demo.com",
        password: hashedPassword,
        name: "Demo Consumer",
        role: "consumer",
        isVerified: true,
      },
      {
        email: "owner@demo.com",
        password: hashedPassword,
        name: "Demo Brand Owner",
        role: "brand_owner",
        isVerified: true,
      },
      {
        email: "staff@demo.com",
        password: hashedPassword,
        name: "Demo Staff",
        role: "staff",
        isVerified: true,
      },
    ])

    console.log("Created demo users")

    // Get brand owner ID
    const brandOwner = users.find((u) => u.role === "brand_owner")

    // Create demo spaces
    const spaces = await Space.insertMany([
      {
        name: "Creative Hub Downtown",
        description:
          "A vibrant co-working space in the heart of the city, perfect for creative professionals and startups. Features modern amenities, high-speed internet, and a collaborative atmosphere.",
        address: {
          street: "123 Innovation Street",
          city: "Mumbai",
          state: "Maharashtra",
          zipCode: "400001",
          country: "India",
        },
        capacity: 25,
        amenities: ["WiFi", "Coffee", "Parking", "Air Conditioning", "Projector", "Whiteboard"],
        images: ["/modern-coworking-space.png"],
        pricing: {
          type: "hourly",
          baseRate: 250,
          peakMultiplier: 1.5,
          offPeakMultiplier: 0.8,
        },
        availability: {
          days: ["monday", "tuesday", "wednesday", "thursday", "friday"],
          hours: {
            start: "09:00",
            end: "18:00",
          },
        },
        owner: brandOwner._id,
        isActive: true,
      },
      {
        name: "Tech Startup Lounge",
        description:
          "Modern workspace designed for tech startups and entrepreneurs. Equipped with the latest technology and networking opportunities.",
        address: {
          street: "456 Tech Park",
          city: "Bangalore",
          state: "Karnataka",
          zipCode: "560001",
          country: "India",
        },
        capacity: 40,
        amenities: ["WiFi", "Coffee", "Parking", "Meeting Rooms", "Printer", "Kitchen"],
        images: ["/tech-startup-office.png"],
        pricing: {
          type: "hourly",
          baseRate: 300,
          peakMultiplier: 1.3,
          offPeakMultiplier: 0.9,
        },
        availability: {
          days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
          hours: {
            start: "08:00",
            end: "20:00",
          },
        },
        owner: brandOwner._id,
        isActive: true,
      },
      {
        name: "Quiet Study Space",
        description:
          "Perfect for focused work and study sessions. Quiet environment with comfortable seating and excellent lighting.",
        address: {
          street: "789 Library Lane",
          city: "Delhi",
          state: "Delhi",
          zipCode: "110001",
          country: "India",
        },
        capacity: 15,
        amenities: ["WiFi", "Air Conditioning", "Quiet Zone", "Charging Stations"],
        images: ["/quiet-study-library.jpg"],
        pricing: {
          type: "hourly",
          baseRate: 150,
          peakMultiplier: 1.2,
          offPeakMultiplier: 0.8,
        },
        availability: {
          days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
          hours: {
            start: "07:00",
            end: "22:00",
          },
        },
        owner: brandOwner._id,
        isActive: true,
      },
      {
        name: "Event Venue Central",
        description:
          "Spacious venue perfect for workshops, seminars, and corporate events. Professional setup with AV equipment.",
        address: {
          street: "321 Event Plaza",
          city: "Chennai",
          state: "Tamil Nadu",
          zipCode: "600001",
          country: "India",
        },
        capacity: 100,
        amenities: ["WiFi", "Projector", "Sound System", "Parking", "Catering", "Air Conditioning"],
        images: ["/event-venue-conference.jpg"],
        pricing: {
          type: "daily",
          baseRate: 5000,
          peakMultiplier: 1.5,
          offPeakMultiplier: 0.8,
        },
        availability: {
          days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
          hours: {
            start: "09:00",
            end: "21:00",
          },
        },
        owner: brandOwner._id,
        isActive: true,
      },
      {
        name: "Freelancer Cafe",
        description:
          "Casual workspace with a cafe atmosphere. Great for freelancers and remote workers who enjoy a relaxed environment.",
        address: {
          street: "654 Cafe Street",
          city: "Pune",
          state: "Maharashtra",
          zipCode: "411001",
          country: "India",
        },
        capacity: 20,
        amenities: ["WiFi", "Coffee", "Food", "Comfortable Seating", "Music"],
        images: ["/cafe-coworking-freelancer.jpg"],
        pricing: {
          type: "hourly",
          baseRate: 200,
          peakMultiplier: 1.2,
          offPeakMultiplier: 0.9,
        },
        availability: {
          days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
          hours: {
            start: "08:00",
            end: "19:00",
          },
        },
        owner: brandOwner._id,
        isActive: true,
      },
    ])

    console.log("Created demo spaces")
    console.log(`Seeded ${users.length} users and ${spaces.length} spaces`)

    console.log("\nDemo Accounts:")
    console.log("Consumer: consumer@demo.com / password123")
    console.log("Brand Owner: owner@demo.com / password123")
    console.log("Staff: staff@demo.com / password123")
  } catch (error) {
    console.error("Error seeding data:", error)
  } finally {
    await mongoose.disconnect()
    console.log("Disconnected from MongoDB")
  }
}

seedData()
