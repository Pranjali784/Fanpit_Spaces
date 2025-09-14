"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, MapPin, Users, Wifi, Coffee, Car } from "lucide-react"
import Navbar from "@/components/navbar"

interface Space {
  _id: string
  name: string
  description: string
  address: {
    city: string
    state: string
  }
  capacity: number
  amenities: string[]
  images: string[]
  pricing: {
    type: string
    baseRate: number
  }
}

export default function SpacesPage() {
  const [spaces, setSpaces] = useState<Space[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [cityFilter, setCityFilter] = useState("all")
  const [capacityFilter, setCapacityFilter] = useState("any")
  const [priceFilter, setPriceFilter] = useState("any")

  useEffect(() => {
    fetchSpaces()
  }, [])

  const fetchSpaces = async () => {
    try {
      const response = await fetch("/api/spaces")
      if (response.ok) {
        const data = await response.json()
        setSpaces(data.spaces)
      }
    } catch (error) {
      console.error("Error fetching spaces:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredSpaces = spaces.filter((space) => {
    const matchesSearch =
      space.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      space.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCity = cityFilter === "all" || space.address.city.toLowerCase() === cityFilter.toLowerCase()
    const matchesCapacity =
      capacityFilter === "any" ||
      (capacityFilter === "small" && space.capacity <= 10) ||
      (capacityFilter === "medium" && space.capacity > 10 && space.capacity <= 50) ||
      (capacityFilter === "large" && space.capacity > 50)
    const matchesPrice =
      priceFilter === "any" ||
      (priceFilter === "budget" && space.pricing.baseRate <= 200) ||
      (priceFilter === "mid" && space.pricing.baseRate > 200 && space.pricing.baseRate <= 500) ||
      (priceFilter === "premium" && space.pricing.baseRate > 500)

    return matchesSearch && matchesCity && matchesCapacity && matchesPrice
  })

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
            <p className="text-muted-foreground">Loading spaces...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Discover Amazing Spaces</h1>
          <p className="text-xl text-muted-foreground">
            Find the perfect space for work, events, or community gatherings
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-card rounded-lg p-6 mb-8 border border-border">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search spaces..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Select value={cityFilter} onValueChange={setCityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="City" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                <SelectItem value="mumbai">Mumbai</SelectItem>
                <SelectItem value="delhi">Delhi</SelectItem>
                <SelectItem value="bangalore">Bangalore</SelectItem>
                <SelectItem value="chennai">Chennai</SelectItem>
              </SelectContent>
            </Select>

            <Select value={capacityFilter} onValueChange={setCapacityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Capacity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Size</SelectItem>
                <SelectItem value="small">Small (1-10)</SelectItem>
                <SelectItem value="medium">Medium (11-50)</SelectItem>
                <SelectItem value="large">Large (50+)</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priceFilter} onValueChange={setPriceFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Price Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Price</SelectItem>
                <SelectItem value="budget">Budget (₹0-200)</SelectItem>
                <SelectItem value="mid">Mid-range (₹200-500)</SelectItem>
                <SelectItem value="premium">Premium (₹500+)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            {filteredSpaces.length} space{filteredSpaces.length !== 1 ? "s" : ""} found
          </p>
        </div>

        {/* Spaces Grid */}
        {filteredSpaces.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No spaces found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search criteria or browse all available spaces.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm("")
                setCityFilter("all")
                setCapacityFilter("any")
                setPriceFilter("any")
              }}
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSpaces.map((space) => (
              <Card key={space._id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-muted relative">
                  <Image
                    src={space.images[0] || `/placeholder.svg?height=200&width=300&query=modern workspace`}
                    alt={space.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-2">{space.name}</h3>
                  <div className="flex items-center text-muted-foreground mb-3">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="text-sm">
                      {space.address.city}, {space.address.state}
                    </span>
                  </div>

                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{space.description}</p>

                  <div className="flex items-center mb-4">
                    <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground mr-4">Up to {space.capacity} people</span>
                  </div>

                  {/* Amenities */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {space.amenities.slice(0, 3).map((amenity, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        <span className="mr-1">{getAmenityIcon(amenity)}</span>
                        {amenity}
                      </Badge>
                    ))}
                    {space.amenities.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{space.amenities.length - 3} more
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-primary">₹{space.pricing.baseRate}</span>
                      <span className="text-muted-foreground">/{space.pricing.type === "hourly" ? "hour" : "day"}</span>
                    </div>
                    <Link href={`/spaces/${space._id}`}>
                      <Button>View Details</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
