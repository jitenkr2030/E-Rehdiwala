import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: vendorId } = await context.params

    const vendor = await db.vendor.findUnique({
      where: { id: vendorId },
      include: {
        user: {
          select: {
            name: true,
            phone: true,
            email: true
          }
        },
        products: {
          where: { isAvailable: true },
          orderBy: { name: 'asc' }
        },
        announcements: {
          where: { isActive: true },
          orderBy: { createdAt: 'desc' },
          take: 3
        },
        _count: {
          select: {
            orders: true
          }
        }
      }
    })

    if (!vendor) {
      return NextResponse.json(
        { error: 'Vendor not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(vendor)
  } catch (error) {
    console.error('Error fetching vendor details:', error)
    return NextResponse.json(
      { error: 'Failed to fetch vendor details' },
      { status: 500 }
    )
  }
}