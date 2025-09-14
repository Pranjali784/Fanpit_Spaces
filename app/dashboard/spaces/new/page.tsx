"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { X, Plus } from "lucide-react"
import Navbar from "@/components/navbar"

export default function NewSpacePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    address: {
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "India",
    },
    capacity: "",
    pricing: {
      type: "hourly",
      baseRate: "",
      peakMultiplier: "",
      offPeakMultiplier: "",
    },
    availability: {
      days: [] as string[],
      hours: {
        start: "09:00",
        end: "18:00",
      },
    },
  })
  const [amenities, setAmenities] = useState<string[]>([])
  const [newAmenity, setNewAmenity] = useState("")
  const [images, setImages] = useState<string[]>([])

  const weekDays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]

  const commonAmenities = [
    "WiFi",
    "Coffee",
    "Parking",
    "Air Conditioning",
    "Projector",
    "Whiteboard",
    "Kitchen",
    "Printer",
    "Meeting Rooms",
    "Phone Booth",
  ]

  const handleInputChange = (field: string, value: any) => {
    if (field.includes(".")) {
      const [parent, child] = field.split(".")
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof typeof prev],
          [child]: value,
        },
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }))
    }
  }

  const handleDayToggle = (day: string) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        days: prev.availability.days.includes(day)
          ? prev.availability.days.filter((d) => d !== day)
          : [...prev.availability.days, day],
      },
    }))
  }

  const addAmenity = (amenity: string) => {
    if (amenity && !amenities.includes(amenity)) {
      setAmenities((prev) => [...prev, amenity])
    }
    setNewAmenity("")
  }

  const removeAmenity = (amenity: string) => {
    setAmenities((prev) => prev.filter((a) => a !== amenity))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const spaceData = {
        ...formData,
        capacity: Number.parseInt(formData.capacity),
        pricing: {
          ...formData.pricing,
          baseRate: Number.parseFloat(formData.pricing.baseRate),
          peakMultiplier: formData.pricing.peakMultiplier
            ? Number.parseFloat(formData.pricing.peakMultiplier)
            : undefined,
          offPeakMultiplier: formData.pricing.offPeakMultiplier
            ? Number.parseFloat(formData.pricing.offPeakMultiplier)
            : undefined,
        },
        amenities,
        images,
      }

      const response = await fetch("/api/spaces", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify(spaceData),
      })

      if (response.ok) {
        router.push("/dashboard")
      } else {
        const error = await response.json()
        alert(error.error || "Failed to create space")
      }
    } catch (error) {
      console.error("Error creating space:", error)
      alert("Failed to create space")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={{ name: "Brand Owner", role: "brand_owner" }} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Add New Space</h1>
          <p className="text-muted-foreground">Create a new listing for your space</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Space Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter space name"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Describe your space..."
                  rows={4}
                  required
                />
              </div>

              <div>
                <Label htmlFor="capacity">Capacity *</Label>
                <Input
                  id="capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => handleInputChange("capacity", e.target.value)}
                  placeholder="Maximum number of people"
                  min="1"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Address */}
          <Card>
            <CardHeader>
              <CardTitle>Address</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="street">Street Address *</Label>
                <Input
                  id="street"
                  value={formData.address.street}
                  onChange={(e) => handleInputChange("address.street", e.target.value)}
                  placeholder="Enter street address"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    value={formData.address.city}
                    onChange={(e) => handleInputChange("address.city", e.target.value)}
                    placeholder="City"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="state">State *</Label>
                  <Input
                    id="state"
                    value={formData.address.state}
                    onChange={(e) => handleInputChange("address.state", e.target.value)}
                    placeholder="State"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="zipCode">ZIP Code *</Label>
                  <Input
                    id="zipCode"
                    value={formData.address.zipCode}
                    onChange={(e) => handleInputChange("address.zipCode", e.target.value)}
                    placeholder="ZIP Code"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={formData.address.country}
                    onChange={(e) => handleInputChange("address.country", e.target.value)}
                    placeholder="Country"
                    disabled
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="pricingType">Pricing Type *</Label>
                <Select
                  value={formData.pricing.type}
                  onValueChange={(value) => handleInputChange("pricing.type", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="hourly">Hourly</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.pricing.type !== "free" && (
                <div>
                  <Label htmlFor="baseRate">Base Rate (₹) *</Label>
                  <Input
                    id="baseRate"
                    type="number"
                    value={formData.pricing.baseRate}
                    onChange={(e) => handleInputChange("pricing.baseRate", e.target.value)}
                    placeholder="Enter base rate"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="peakMultiplier">Peak Hour Multiplier</Label>
                  <Input
                    id="peakMultiplier"
                    type="number"
                    value={formData.pricing.peakMultiplier}
                    onChange={(e) => handleInputChange("pricing.peakMultiplier", e.target.value)}
                    placeholder="e.g., 1.5"
                    min="1"
                    step="0.1"
                  />
                </div>
                <div>
                  <Label htmlFor="offPeakMultiplier">Off-Peak Multiplier</Label>
                  <Input
                    id="offPeakMultiplier"
                    type="number"
                    value={formData.pricing.offPeakMultiplier}
                    onChange={(e) => handleInputChange("pricing.offPeakMultiplier", e.target.value)}
                    placeholder="e.g., 0.8"
                    min="0.1"
                    step="0.1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Availability */}
          <Card>
            <CardHeader>
              <CardTitle>Availability</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Available Days *</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {weekDays.map((day) => (
                    <div key={day} className="flex items-center space-x-2">
                      <Checkbox
                        id={day}
                        checked={formData.availability.days.includes(day)}
                        onCheckedChange={() => handleDayToggle(day)}
                      />
                      <Label htmlFor={day} className="capitalize">
                        {day}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={formData.availability.hours.start}
                    onChange={(e) => handleInputChange("availability.hours.start", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="endTime">End Time</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={formData.availability.hours.end}
                    onChange={(e) => handleInputChange("availability.hours.end", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Amenities */}
          <Card>
            <CardHeader>
              <CardTitle>Amenities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Common Amenities</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {commonAmenities.map((amenity) => (
                    <Button
                      key={amenity}
                      type="button"
                      variant={amenities.includes(amenity) ? "default" : "outline"}
                      size="sm"
                      onClick={() => (amenities.includes(amenity) ? removeAmenity(amenity) : addAmenity(amenity))}
                    >
                      {amenity}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="customAmenity">Add Custom Amenity</Label>
                <div className="flex gap-2">
                  <Input
                    id="customAmenity"
                    value={newAmenity}
                    onChange={(e) => setNewAmenity(e.target.value)}
                    placeholder="Enter custom amenity"
                    onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addAmenity(newAmenity))}
                  />
                  <Button type="button" variant="outline" onClick={() => addAmenity(newAmenity)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {amenities.length > 0 && (
                <div>
                  <Label>Selected Amenities</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {amenities.map((amenity) => (
                      <Badge key={amenity} variant="secondary" className="flex items-center gap-1">
                        {amenity}
                        <X className="h-3 w-3 cursor-pointer" onClick={() => removeAmenity(amenity)} />
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Space"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
