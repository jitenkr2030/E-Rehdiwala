import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { vendorId, amount, interestRate, tenureMonths, purpose } = body

    // Validate required fields
    if (!vendorId || !amount || !interestRate || !tenureMonths || !purpose) {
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

    // Calculate EMI
    const monthlyRate = interestRate / 12 / 100
    const emiAmount = Math.round(amount * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths) / (Math.pow(1 + monthlyRate, tenureMonths) - 1))

    // Create loan application
    const loan = await db.microLoan.create({
      data: {
        vendorId,
        amount,
        interestRate,
        tenureMonths,
        emiAmount,
        purpose,
        status: 'PENDING',
        remainingAmount: amount,
        paidAmount: 0
      }
    })

    // In a real application, you would:
    // 1. Send application to loan underwriting team
    // 2. Perform credit check
    // 3. Verify documents
    // 4. Send notifications

    return NextResponse.json({
      message: 'Loan application submitted successfully',
      loan: {
        id: loan.id,
        amount: loan.amount,
        interestRate: loan.interestRate,
        tenureMonths: loan.tenureMonths,
        emiAmount: loan.emiAmount,
        status: loan.status,
        applicationDate: loan.applicationDate
      }
    })

  } catch (error) {
    console.error('Loan application error:', error)
    return NextResponse.json(
      { error: 'Failed to submit loan application' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const vendorId = searchParams.get('vendorId')
    const status = searchParams.get('status')

    const whereClause: any = {}
    if (vendorId) whereClause.vendorId = vendorId
    if (status) whereClause.status = status

    const loans = await db.microLoan.findMany({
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
        repayments: {
          orderBy: { paymentDate: 'desc' }
        }
      },
      orderBy: { applicationDate: 'desc' }
    })

    return NextResponse.json(loans)

  } catch (error) {
    console.error('Error fetching loans:', error)
    return NextResponse.json(
      { error: 'Failed to fetch loans' },
      { status: 500 }
    )
  }
}