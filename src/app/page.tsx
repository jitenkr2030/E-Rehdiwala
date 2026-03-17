'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MapPin, Search, Star, Clock, Phone, ShoppingCart } from 'lucide-react'
import Link from 'next/link'

interface Vendor {
  id: string
  businessName: string
  category: string
  description?: string
  isOnline: boolean
  latitude?: number
  longitude?: number
  address?: string
  user: {
    name?: string
    phone?: string
  }
  products: {
    id: string
    name: string
    price: number
    unit: string
  }[]
  _count: {
    orders: number
  }
}

const vendorCategories = [
  { value: 'VEGETABLES', label: '🥬 Vegetables', color: 'bg-green-100 text-green-800' },
  { value: 'FRUITS', label: '🍎 Fruits', color: 'bg-red-100 text-red-800' },
  { value: 'STREET_FOOD', label: '🍜 Street Food', color: 'bg-orange-100 text-orange-800' },
  { value: 'TEA', label: '🫖 Tea', color: 'bg-amber-100 text-amber-800' },
  { value: 'SNACKS', label: '🍿 Snacks', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'FLOWERS', label: '🌸 Flowers', color: 'bg-pink-100 text-pink-800' },
  { value: 'OTHER', label: '📦 Other', color: 'bg-gray-100 text-gray-800' }
]

export default function Home() {
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)

  useEffect(() => {
    fetchVendors()
    getUserLocation()
  }, [])

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          })
        },
        (error) => {
          console.error('Error getting location:', error)
        }
      )
    }
  }

  const fetchVendors = async () => {
    try {
      const response = await fetch('/api/vendors')
      if (response.ok) {
        const data = await response.json()
        setVendors(data)
      }
    } catch (error) {
      console.error('Error fetching vendors:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = vendor.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vendor.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'ALL' || vendor.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const getCategoryInfo = (category: string) => {
    return vendorCategories.find(c => c.value === category) || vendorCategories[6]
  }

  const calculateDistance = (vendorLat?: number, vendorLng?: number) => {
    if (!userLocation || !vendorLat || !vendorLng) return null
    
    const R = 6371 // Earth's radius in km
    const dLat = (vendorLat - userLocation.lat) * Math.PI / 180
    const dLng = (vendorLng - userLocation.lng) * Math.PI / 180
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(userLocation.lat * Math.PI / 180) * Math.cos(vendorLat * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    return R * c
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">E-Rehdiwala</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                Sign In
              </Button>
              <Link href="/register">
                <Button size="sm">
                  Register Vendor
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4">Find Street Vendors Near You</h2>
          <p className="text-xl mb-8 opacity-90">Fresh vegetables, fruits, street food, and more - delivered from your local rehdiwalas!</p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search for vendors or products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-3 text-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Filter */}
        <div className="mb-8">
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
            <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8">
              <TabsTrigger value="ALL" className="text-xs">All</TabsTrigger>
              {vendorCategories.map((category) => (
                <TabsTrigger key={category.value} value={category.value} className="text-xs">
                  {category.label.split(' ')[0]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Vendor Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Finding vendors near you...</p>
          </div>
        ) : filteredVendors.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🛒</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No vendors found</h3>
            <p className="text-gray-600">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVendors.map((vendor) => {
              const categoryInfo = getCategoryInfo(vendor.category)
              const distance = calculateDistance(vendor.latitude, vendor.longitude)
              
              return (
                <Card key={vendor.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{vendor.businessName}</CardTitle>
                        <CardDescription className="mt-1">
                          {vendor.user.name && `by ${vendor.user.name}`}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <Badge className={categoryInfo.color}>
                          {categoryInfo.label}
                        </Badge>
                        {vendor.isOnline ? (
                          <Badge variant="default" className="bg-green-500">
                            Online
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            Offline
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    {vendor.description && (
                      <p className="text-gray-600 text-sm mb-4">{vendor.description}</p>
                    )}
                    
                    {/* Location Info */}
                    <div className="flex items-center text-sm text-gray-500 mb-3">
                      <MapPin className="w-4 h-4 mr-1" />
                      {distance ? `${distance.toFixed(1)} km away` : vendor.address || 'Location not set'}
                    </div>

                    {/* Popular Products */}
                    {vendor.products.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Popular Items:</p>
                        <div className="flex flex-wrap gap-2">
                          {vendor.products.slice(0, 3).map((product) => (
                            <Badge key={product.id} variant="outline" className="text-xs">
                              {product.name} - ₹{product.price}/{product.unit}
                            </Badge>
                          ))}
                          {vendor.products.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{vendor.products.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Stats */}
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 mr-1 text-yellow-500" />
                        <span>4.5 ({vendor._count.orders} orders)</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        <span>Open now</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex space-x-2">
                      <Link href={`/vendor/${vendor.id}`}>
                        <Button className="flex-1" size="sm">
                          View Menu
                        </Button>
                      </Link>
                      {vendor.user.phone && (
                        <Button variant="outline" size="sm" className="px-3">
                          <Phone className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                  <ShoppingCart className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-bold">E-Rehdiwala</h3>
              </div>
              <p className="text-gray-400 text-sm">Connecting local street vendors with customers through technology.</p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">For Customers</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Find Vendors</li>
                <li>Place Orders</li>
                <li>Track Delivery</li>
                <li>Digital Payments</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">For Vendors</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Register Your Business</li>
                <li>Manage Orders</li>
                <li>Sales Dashboard</li>
                <li>Reach More Customers</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>support@erehdiwala.com</li>
                <li>+91 98765 43210</li>
                <li>Available 24/7</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 E-Rehdiwala. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}