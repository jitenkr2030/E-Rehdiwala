import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { vendorId, productId, startDate, endDate } = body

    // Validate required fields
    if (!vendorId || !productId || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if vendor exists
    const vendor = await db.vendor.findUnique({
      where: { id: vendorId }
    })

    if (!vendor) {
      return NextResponse.json(
        { error: 'Vendor not found' },
        { status: 404 }
      )
    }

    // Mock product data - in real app, fetch from insurance provider
    const insuranceProducts = {
      'cart-basic': { premiumAmount: 150, coverageAmount: 15000, provider: 'E-Rehdiwala Insurance' },
      'cart-premium': { premiumAmount: 300, coverageAmount: 50000, provider: 'E-Rehdiwala Insurance' },
      'inventory-basic': { premiumAmount: 200, coverageAmount: 25000, provider: 'SecureVendor Insurance' },
      'health-basic': { premiumAmount: 500, coverageAmount: 200000, provider: 'HealthFirst Insurance' },
      'liability-basic': { premiumAmount: 300, coverageAmount: 1000000, provider: 'SecureVendor Insurance' },
      'comprehensive': { premiumAmount: 1000, coverageAmount: 5000000, provider: 'AllSecure Insurance' }
    }

    const product = insuranceProducts[productId as keyof typeof insuranceProducts]
    if (!product) {
      return NextResponse.json(
        { error: 'Invalid insurance product' },
        { status: 400 }
      )
    }

    // Create insurance policy
    const policy = await db.insurancePolicy.create({
      data: {
        vendorId,
        policyType: productId.includes('cart') ? 'CART' : 
                   productId.includes('inventory') ? 'INVENTORY' :
                   productId.includes('health') ? 'HEALTH' :
                   productId.includes('liability') ? 'LIABILITY' : 'COMPREHENSIVE',
        provider: product.provider,
        premiumAmount: product.premiumAmount,
        coverageAmount: product.coverageAmount,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: 'ACTIVE',
        nextPremiumDate: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000)
      }
    })

    // In a real application, you would:
    // 1. Create policy with insurance provider
    // 2. Generate policy documents
    // 3. Set up premium payments
    // 4. Send confirmation to vendor

    return NextResponse.json({
      message: 'Insurance policy purchased successfully',
      policy: {
        id: policy.id,
        policyType: policy.policyType,
        provider: policy.provider,
        premiumAmount: policy.premiumAmount,
        coverageAmount: policy.coverageAmount,
        startDate: policy.startDate,
        endDate: policy.endDate,
        status: policy.status
      }
    })

  } catch (error) {
    console.error('Insurance policy purchase error:', error)
    return NextResponse.json(
      { error: 'Failed to purchase insurance policy' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const vendorId = searchParams.get('vendorId')
    const policyType = searchParams.get('policyType')

    const whereClause: any = {}
    if (vendorId) whereClause.vendorId = vendorId
    if (policyType) whereClause.policyType = policyType

    const policies = await db.insurancePolicy.findMany({
      where: whereClause,
      include: {
        vendor: {
          select: {
            businessName: true,
            user: {
              name: true,
              phone: true
            }
          }
        },
        claims: {
          orderBy: { filedDate: 'desc' }
        }
      },
      orderBy: { startDate: 'desc' }
    })

    return NextResponse.json(policies)

  } catch (error) {
    console.error('Error fetching insurance policies:', error)
    return NextResponse.json(
      { error: 'Failed to fetch insurance policies' },
      { status: 500 }
    )
  }
}