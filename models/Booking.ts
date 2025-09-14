import mongoose, { Schema, type Document } from "mongoose"

export interface IBooking extends Document {
  space: mongoose.Types.ObjectId
  user: mongoose.Types.ObjectId
  startTime: Date
  endTime: Date
  totalAmount: number
  status: "pending" | "confirmed" | "cancelled" | "completed" | "no_show"
  paymentStatus: "pending" | "paid" | "failed" | "refunded"
  paymentId?: string
  razorpayOrderId?: string
  refundId?: string
  checkIn?: {
    time: Date
    staff: mongoose.Types.ObjectId
  }
  checkOut?: {
    time: Date
    staff: mongoose.Types.ObjectId
  }
  promoCode?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const BookingSchema = new Schema<IBooking>(
  {
    space: {
      type: Schema.Types.ObjectId,
      ref: "Space",
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed", "no_show"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    paymentId: String,
    razorpayOrderId: String,
    refundId: String,
    checkIn: {
      time: Date,
      staff: {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    },
    checkOut: {
      time: Date,
      staff: {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    },
    promoCode: String,
    notes: String,
  },
  {
    timestamps: true,
  },
)

export default mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema)
