import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { user, vendor } = body

    // Validate required fields
    if (!user.name || !user.email || !user.phone || !vendor.businessName || !vendor.category || !vendor.address) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email: user.email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }

    // Check if business name already exists
    const existingVendor = await db.vendor.findUnique({
      where: { businessName: vendor.businessName }
    })

    if (existingVendor) {
      return NextResponse.json(
        { error: 'Business name already exists' },
        { status: 400 }
      )
    }

    // Create user and vendor in a transaction
    const result = await db.$transaction(async (tx) => {
      // Create user
      const newUser = await tx.user.create({
        data: {
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: 'VENDOR',
          isVerified: false,
          latitude: vendor.latitude || null,
          longitude: vendor.longitude || null,
          address: vendor.address
        }
      })

      // Create vendor
      const newVendor = await tx.vendor.create({
        data: {
          userId: newUser.id,
          businessName: vendor.businessName,
          category: vendor.category,
          description: vendor.description || null,
          address: vendor.address,
          serviceRadius: vendor.serviceRadius || 2.0,
          upiId: vendor.upiId || null,
          latitude: vendor.latitude || null,
          longitude: vendor.longitude || null,
          isApproved: false, // Requires admin approval
          isOnline: true
        }
      })

      // Create subscription (free plan by default)
      await tx.subscription.create({
        data: {
          vendorId: newVendor.id,
          plan: 'FREE',
          status: 'ACTIVE',
          amount: 0
        }
      })

      return { user: newUser, vendor: newVendor }
    })

    return NextResponse.json({
      message: 'Registration successful! Your application is under review.',
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email
      },
      vendor: {
        id: result.vendor.id,
        businessName: result.vendor.businessName,
        isApproved: result.vendor.isApproved
      }
    })

  } catch (error) {
    console.error('Vendor registration error:', error)
    return NextResponse.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 }
    )
  }
}