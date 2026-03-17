import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const vendorId = searchParams.get('vendorId')
    const buyerId = searchParams.get('buyerId')
    const status = searchParams.get('status')

    const whereClause: any = {}
    if (vendorId) whereClause.vendorId = vendorId
    if (buyerId) whereClause.buyerId = buyerId
    if (status) whereClause.status = status

    const orders = await db.wholesaleOrder.findMany({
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
        buyer: {
          select: {
            name: true,
            phone: true,
            email: true
          }
        },
        wholesaleItems: {
          include: {
            product: {
              select: {
                name: true,
                category: true,
                unit: true
              }
            }
          }
        },
        invoices: {
          orderBy: { createdAt: 'desc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    // Transform data for easier frontend use
    const transformedOrders = orders.map(order => ({
      ...order,
      vendorName: order.vendor.businessName,
      buyerName: order.buyer.name,
      items: order.wholesaleItems.map(item => ({
        productId: item.productId,
        productName: item.product.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice
      }))
    }))

    return NextResponse.json(transformedOrders)

  } catch (error) {
    console.error('Error fetching wholesale orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch wholesale orders' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      vendorId, 
      buyerId, 
      buyerType, 
      items, 
      deliveryType, 
      deliveryAddress, 
      deliveryFee = 0,
      specialNotes,
      paymentMethod
    } = body

    // Validate required fields
    if (!vendorId || !buyerId || !buyerType || !items || items.length === 0) {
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

    // Check if buyer exists
    const buyer = await db.user.findUnique({
      where: { id: buyerId }
    })

    if (!buyer) {
      return NextResponse.json(
        { error: 'Buyer not found' },
        { status: 404 }
      )
    }

    // Calculate total amount
    const totalAmount = items.reduce((sum: number, item: any) => 
      sum + (item.unitPrice * item.quantity), 0
    ) + deliveryFee

    // Create wholesale order
    const order = await db.wholesaleOrder.create({
      data: {
        vendorId,
        buyerId,
        buyerType,
        orderNumber: `WH${Date.now()}`,
        items: items,
        totalAmount,
        status: 'PENDING',
        deliveryType,
        deliveryAddress,
        deliveryFee,
        specialNotes,
        paymentStatus: 'PENDING',
        paymentMethod
      }
    })

    // Create wholesale items
    await Promise.all(items.map((item: any) =>
      db.wholesaleItem.create({
        data: {
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.unitPrice * item.quantity
        }
      })
    ))

    // Create invoice
    const invoice = await db.invoice.create({
      data: {
        orderId: order.id,
        invoiceNumber: `INV-${Date.now()}`,
        amount: totalAmount,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: 'PENDING',
        paidAmount: 0
      }
    })

    return NextResponse.json({
      message: 'Wholesale order created successfully',
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        status: order.status,
        createdAt: order.createdAt
      },
      invoice: {
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        amount: invoice.amount,
        dueDate: invoice.dueDate
      }
    })

  } catch (error) {
    console.error('Error creating wholesale order:', error)
    return NextResponse.json(
      { error: 'Failed to create wholesale order' },
      { status: 500 }
    )
  }
}