import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { policyId, vendorId, claimType, amount, description, incidentDate } = body

    // Validate required fields
    if (!policyId || !vendorId || !claimType || !amount || !description) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if policy exists and belongs to vendor
    const policy = await db.insurancePolicy.findFirst({
      where: {
        id: policyId,
        vendorId: vendorId
      }
    })

    if (!policy) {
      return NextResponse.json(
        { error: 'Policy not found or does not belong to vendor' },
        { status: 404 }
      )
    }

    // Check if policy is active
    if (policy.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Policy is not active' },
        { status: 400 }
      )
    }

    // Check if claim amount exceeds coverage
    if (amount > policy.coverageAmount) {
      return NextResponse.json(
        { error: 'Claim amount exceeds policy coverage' },
        { status: 400 }
      )
    }

    // Create insurance claim
    const claim = await db.insuranceClaim.create({
      data: {
        policyId,
        vendorId,
        claimType,
        amount: parseFloat(amount),
        description,
        filedDate: incidentDate ? new Date(incidentDate) : new Date(),
        status: 'PENDING'
      }
    })

    // In a real application, you would:
    // 1. Submit claim to insurance provider
    // 2. Upload supporting documents
    // 3. Initiate claim review process
    // 4. Send notifications to vendor and provider

    return NextResponse.json({
      message: 'Insurance claim filed successfully',
      claim: {
        id: claim.id,
        policyId: claim.policyId,
        claimType: claim.claimType,
        amount: claim.amount,
        status: claim.status,
        filedDate: claim.filedDate
      }
    })

  } catch (error) {
    console.error('Insurance claim filing error:', error)
    return NextResponse.json(
      { error: 'Failed to file insurance claim' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const vendorId = searchParams.get('vendorId')
    const policyId = searchParams.get('policyId')
    const status = searchParams.get('status')

    const whereClause: any = {}
    if (vendorId) whereClause.vendorId = vendorId
    if (policyId) whereClause.policyId = policyId
    if (status) whereClause.status = status

    const claims = await db.insuranceClaim.findMany({
      where: whereClause,
      include: {
        policy: {
          select: {
            policyType: true,
            provider: true,
            coverageAmount: true
          }
        },
        vendor: {
          select: {
            businessName: true,
            user: {
              name: true,
              phone: true
            }
          }
        }
      },
      orderBy: { filedDate: 'desc' }
    })

    return NextResponse.json(claims)

  } catch (error) {
    console.error('Error fetching insurance claims:', error)
    return NextResponse.json(
      { error: 'Failed to fetch insurance claims' },
      { status: 500 }
    )
  }
}