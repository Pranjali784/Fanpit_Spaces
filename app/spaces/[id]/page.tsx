"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Users, Clock, Wifi, Coffee, Car, Star, CalendarIcon, ArrowLeft } from "lucide-react"
import Navbar from "@/components/navbar"

interface Space {
  _id: string
  name: string
  description: string
  address: {
    street: string
    city: string
    state: string
    zipCode: string
  }
  capacity: number
  amenities: string[]
  images: string[]
  pricing: {
    type: string
    baseRate: number
    peakMultiplier?: number
    offPeakMultiplier?: number
  }
  availability: {
    days: string[]
    hours: {
      start: string
      end: string
    }
  }
  owner: {
    name: string
    email: string
  }
}

export default function SpaceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [space, setSpace] = useState<Space | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [selectedTime, setSelectedTime] = useState("")
  const [duration, setDuration] = useState("1")
  const [totalPrice, setTotalPrice] = useState(0)

  useEffect(() => {
    if (params.id) {
      fetchSpace(params.id as string)
    }
  }, [params.id])

  useEffect(() => {
    calculatePrice()
  }, [selectedDate, selectedTime, duration, space])

  const fetchSpace = async (id: string) => {
    try {
      const response = await fetch(`/api/spaces/${id}`)
      if (response.ok) {
        const data = await response.json()
        setSpace(data.space)
      } else {
        router.push("/spaces")
      }
    } catch (error) {
      console.error("Error fetching space:", error)
      router.push("/spaces")
    } finally {
      setLoading(false)
    }
  }

  const calculatePrice = () => {
    if (!space || !selectedDate || !selectedTime || !duration) {
      setTotalPrice(0)
      return
    }

    let basePrice = space.pricing.baseRate
    const durationNum = Number.parseInt(duration)

    // Apply peak/off-peak multipliers based on time
    const hour = Number.parseInt(selectedTime.split(":")[0])
    if (hour >= 9 && hour <= 17 && space.pricing.peakMultiplier) {
      basePrice *= space.pricing.peakMultiplier
    } else if ((hour < 9 || hour > 17) && space.pricing.offPeakMultiplier) {
      basePrice *= space.pricing.offPeakMultiplier
    }

    const total = basePrice * durationNum
    setTotalPrice(Math.round(total * 100) / 100)
  }

  const generateTimeSlots = () => {
    if (!space) return []

    const slots = []
    const start = Number.parseInt(space.availability.hours.start.split(":")[0])
    const end = Number.parseInt(space.availability.hours.end.split(":")[0])

    for (let hour = start; hour < end; hour++) {
      slots.push(`${hour.toString().padStart(2, "0")}:00`)
      slots.push(`${hour.toString().padStart(2, "0")}:30`)
    }

    return slots
  }

  const handleBooking = () => {
    if (!selectedDate || !selectedTime || !duration) {
      alert("Please select date, time, and duration")
      return
    }

    const bookingData = {
      spaceId: space?._id,
      date: selectedDate.toISOString().split("T")[0],
      time: selectedTime,
      duration: Number.parseInt(duration),
      totalAmount: totalPrice,
    }

    // Store booking data and redirect to booking confirmation
    localStorage.setItem("pendingBooking", JSON.stringify(bookingData))
    router.push("/booking/confirm")
  }

  const getAmenityIcon = (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case "wifi":
        return <Wifi className="h-4 w-4" />
      case "coffee":
        return <Coffee className="h-4 w-4" />
      case "parking":
        return <Car className="h-4 w-4" />
      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading space details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!space) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Space not found</h2>
            <Button onClick={() => router.push("/spaces")}>Browse Other Spaces</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Spaces
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="aspect-video bg-muted rounded-lg overflow-hidden">
              <Image
                src={space.images[0] || `/placeholder.svg?height=400&width=600&query=modern workspace interior`}
                alt={space.name}
                width={600}
                height={400}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Space Info */}
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-4">{space.name}</h1>

              <div className="flex items-center space-x-6 text-muted-foreground mb-6">
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span>
                    {space.address.city}, {space.address.state}
                  </span>
                </div>
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  <span>Up to {space.capacity} people</span>
                </div>
                <div className="flex items-center">
                  <Star className="h-4 w-4 mr-1 fill-yellow-400 text-yellow-400" />
                  <span>4.8 (24 reviews)</span>
                </div>
              </div>

              <p className="text-foreground text-lg leading-relaxed mb-6">{space.description}</p>

              {/* Amenities */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-4">Amenities</h3>
                <div className="flex flex-wrap gap-3">
                  {space.amenities.map((amenity, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-2 px-3 py-2">
                      {getAmenityIcon(amenity)}
                      {amenity}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Address */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-4">Location</h3>
                <div className="bg-muted p-4 rounded-lg">
                  <p className="text-foreground">
                    {space.address.street}
                    <br />
                    {space.address.city}, {space.address.state} {space.address.zipCode}
                  </p>
                </div>
              </div>

              {/* Availability */}
              <div>
                <h3 className="text-xl font-semibold mb-4">Availability</h3>
                <div className="bg-muted p-4 rounded-lg">
                  <div className="flex items-center mb-2">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>
                      {space.availability.hours.start} - {space.availability.hours.end}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {space.availability.days.map((day) => (
                      <Badge key={day} variant="outline" className="capitalize">
                        {day}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Book This Space</span>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">₹{space.pricing.baseRate}</div>
                    <div className="text-sm text-muted-foreground">
                      per {space.pricing.type === "hourly" ? "hour" : "day"}
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Date Selection */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Select Date</label>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date < new Date()}
                    className="rounded-md border"
                  />
                </div>

                {/* Time Selection */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Select Time</label>
                  <Select value={selectedTime} onValueChange={setSelectedTime}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose time slot" />
                    </SelectTrigger>
                    <SelectContent>
                      {generateTimeSlots().map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Duration Selection */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Duration (hours)</label>
                  <Select value={duration} onValueChange={setDuration}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((hour) => (
                        <SelectItem key={hour} value={hour.toString()}>
                          {hour} hour{hour > 1 ? "s" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Price Breakdown */}
                {totalPrice > 0 && (
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-2">
                      <span>
                        Base rate × {duration} hour{Number.parseInt(duration) > 1 ? "s" : ""}
                      </span>
                      <span>₹{totalPrice}</span>
                    </div>
                    <div className="flex justify-between items-center font-semibold text-lg">
                      <span>Total</span>
                      <span className="text-primary">₹{totalPrice}</span>
                    </div>
                  </div>
                )}

                {/* Book Button */}
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleBooking}
                  disabled={!selectedDate || !selectedTime || !duration}
                >
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  Book Now
                </Button>

                {/* Contact Owner */}
                <div className="text-center pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">Hosted by {space.owner.name}</p>
                  <Button variant="outline" size="sm">
                    Contact Host
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
