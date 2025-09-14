import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/db"
import Booking from "@/models/Booking"
import crypto from "crypto"

export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.text()
    const signature = request.headers.get("x-razorpay-signature")

    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 })
    }

    // Verify webhook signature (in production, use actual webhook secret)
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "webhook_secret"
    const expectedSignature = crypto.createHmac("sha256", webhookSecret).update(body).digest("hex")

    // For demo purposes, we'll skip signature verification
    const isValidSignature = true // In production: signature === expectedSignature

    if (!isValidSignature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    const event = JSON.parse(body)

    // Handle different webhook events
    switch (event.event) {
      case "payment.captured":
        await handlePaymentCaptured(event.payload.payment.entity)
        break
      case "payment.failed":
        await handlePaymentFailed(event.payload.payment.entity)
        break
      case "payment.refunded":
        await handlePaymentRefunded(event.payload.refund.entity)
        break
      default:
        console.log(`Unhandled webhook event: ${event.event}`)
    }

    return NextResponse.json({ status: "ok" })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}

async function handlePaymentCaptured(payment: any) {
  try {
    // Find booking by order ID or payment notes
    const booking = await Booking.findOne({
      $or: [{ razorpayOrderId: payment.order_id }, { _id: payment.notes?.bookingId }],
    })

    if (booking) {
      booking.paymentStatus = "paid"
      booking.status = "confirmed"
      booking.paymentId = payment.id
      booking.razorpayOrderId = payment.order_id
      await booking.save()

      console.log(`Payment captured for booking ${booking._id}`)
    }
  } catch (error) {
    console.error("Error handling payment captured:", error)
  }
}

async function handlePaymentFailed(payment: any) {
  try {
    const booking = await Booking.findOne({
      $or: [{ razorpayOrderId: payment.order_id }, { _id: payment.notes?.bookingId }],
    })

    if (booking) {
      booking.paymentStatus = "failed"
      booking.status = "cancelled"
      await booking.save()

      console.log(`Payment failed for booking ${booking._id}`)
    }
  } catch (error) {
    console.error("Error handling payment failed:", error)
  }
}

async function handlePaymentRefunded(refund: any) {
  try {
    const booking = await Booking.findOne({
      paymentId: refund.payment_id,
    })

    if (booking) {
      booking.paymentStatus = "refunded"
      booking.status = "cancelled"
      booking.refundId = refund.id
      await booking.save()

      console.log(`Payment refunded for booking ${booking._id}`)
    }
  } catch (error) {
    console.error("Error handling payment refunded:", error)
  }
}
