import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const lat = searchParams.get('lat')
    const lng = searchParams.get('lng')
    const radius = searchParams.get('radius') || '5' // default 5km radius

    const vendors = await db.vendor.findMany({
      where: {
        isApproved: true,
        isOnline: true,
        ...(category && category !== 'ALL' && { category: category as any })
      },
      include: {
        user: {
          select: {
            name: true,
            phone: true
          }
        },
        products: {
          where: { isAvailable: true },
          take: 5,
          select: {
            id: true,
            name: true,
            price: true,
            unit: true
          }
        },
        _count: {
          select: {
            orders: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // If location is provided, filter by distance and add distance info
    let filteredVendors = vendors
    if (lat && lng) {
      const userLat = parseFloat(lat)
      const userLng = parseFloat(lng)
      const maxRadius = parseFloat(radius)

      filteredVendors = vendors.filter(vendor => {
        if (!vendor.latitude || !vendor.longitude) return false
        
        const distance = calculateDistance(userLat, userLng, vendor.latitude, vendor.longitude)
        return distance <= maxRadius
      }).map(vendor => ({
        ...vendor,
        distance: vendor.latitude && vendor.longitude 
          ? calculateDistance(userLat, userLng, vendor.latitude, vendor.longitude)
          : null
      })).sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity))
    }

    return NextResponse.json(filteredVendors)
  } catch (error) {
    console.error('Error fetching vendors:', error)
    return NextResponse.json(
      { error: 'Failed to fetch vendors' },
      { status: 500 }
    )
  }
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}