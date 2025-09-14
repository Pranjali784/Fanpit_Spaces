import mongoose, { Schema, type Document } from "mongoose"

export interface ISpace extends Document {
  name: string
  description: string
  address: {
    street: string
    city: string
    state: string
    zipCode: string
    country: string
    coordinates?: {
      lat: number
      lng: number
    }
  }
  capacity: number
  amenities: string[]
  images: string[]
  pricing: {
    type: "free" | "hourly" | "daily" | "monthly"
    baseRate: number
    peakMultiplier?: number
    offPeakMultiplier?: number
    timeBlocks?: {
      name: string
      duration: number
      price: number
    }[]
    monthlyPass?: number
  }
  availability: {
    days: string[]
    hours: {
      start: string
      end: string
    }
  }
  owner: mongoose.Types.ObjectId
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const SpaceSchema = new Schema<ISpace>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      zipCode: { type: String, required: true },
      country: { type: String, required: true },
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
    },
    amenities: [
      {
        type: String,
      },
    ],
    images: [
      {
        type: String,
      },
    ],
    pricing: {
      type: {
        type: String,
        enum: ["free", "hourly", "daily", "monthly"],
        required: true,
      },
      baseRate: {
        type: Number,
        required: true,
        min: 0,
      },
      peakMultiplier: Number,
      offPeakMultiplier: Number,
      timeBlocks: [
        {
          name: String,
          duration: Number,
          price: Number,
        },
      ],
      monthlyPass: Number,
    },
    availability: {
      days: [
        {
          type: String,
          enum: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
        },
      ],
      hours: {
        start: String,
        end: String,
      },
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

export default mongoose.models.Space || mongoose.model<ISpace>("Space", SpaceSchema)
