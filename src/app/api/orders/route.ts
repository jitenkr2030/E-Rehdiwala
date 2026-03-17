import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { vendorId, items, customerInfo, deliveryType, deliveryAddress, specialNotes } = body

    // Validate required fields
    if (!vendorId || !items || items.length === 0 || !customerInfo) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Generate unique order number
    const orderNumber = `ORD${Date.now()}${Math.floor(Math.random() * 1000)}`

    // Calculate total amount
    let totalAmount = 0
    const orderItemsData = []

    for (const item of items) {
      const product = await db.product.findUnique({
        where: { id: item.productId }
      })

      if (!product || !product.isAvailable) {
        return NextResponse.json(
          { error: `Product ${item.productId} is not available` },
          { status: 400 }
        )
      }

      if (product.stock && product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${product.name}` },
          { status: 400 }
        )
      }

      const itemTotal = product.price * item.quantity
      totalAmount += itemTotal

      orderItemsData.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price
      })
    }

    // Add delivery fee if applicable
    let deliveryFee = 0
    if (deliveryType === 'DELIVERY') {
      deliveryFee = 20 // Fixed delivery fee for now
      totalAmount += deliveryFee
    }

    // Create or get customer user
    let customerUser = await db.user.findUnique({
      where: { email: customerInfo.email }
    })

    if (!customerUser) {
      customerUser = await db.user.create({
        data: {
          name: customerInfo.name,
          email: customerInfo.email,
          phone: customerInfo.phone,
          role: 'CUSTOMER',
          address: deliveryAddress || null,
          isVerified: false
        }
      })
    }

    // Create order and order items in a transaction
    const result = await db.$transaction(async (tx) => {
      // Create order
      const order = await tx.order.create({
        data: {
          orderNumber,
          customerId: customerUser.id,
          vendorId,
          totalAmount,
          deliveryType: deliveryType || 'PICKUP',
          deliveryAddress: deliveryAddress || null,
          deliveryFee,
          specialNotes: specialNotes || null,
          paymentStatus: 'PENDING'
        }
      })

      // Create order items
      for (const itemData of orderItemsData) {
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            productId: itemData.productId,
            quantity: itemData.quantity,
            price: itemData.price
          }
        })
      }

      // Update product stock
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity
            }
          }
        })
      }

      // Update vendor sales (create or update today's record)
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      await tx.vendorSale.upsert({
        where: {
          vendorId_date: {
            vendorId,
            date: today
          }
        },
        update: {
          totalOrders: {
            increment: 1
          },
          totalRevenue: {
            increment: totalAmount
          },
          totalCustomers: {
            increment: 1
          }
        },
        create: {
          vendorId,
          date: today,
          totalOrders: 1,
          totalRevenue: totalAmount,
          totalCustomers: 1
        }
      })

      return order
    })

    return NextResponse.json({
      message: 'Order placed successfully!',
      order: {
        id: result.id,
        orderNumber: result.orderNumber,
        totalAmount: result.totalAmount,
        status: result.status,
        deliveryType: result.deliveryType
      }
    })

  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json(
      { error: 'Failed to place order. Please try again.' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const vendorId = searchParams.get('vendorId')
    const customerId = searchParams.get('customerId')

    const whereClause: any = {}
    if (vendorId) whereClause.vendorId = vendorId
    if (customerId) whereClause.customerId = customerId

    const orders = await db.order.findMany({
      where: whereClause,
      include: {
        customer: {
          select: {
            name: true,
            phone: true,
            email: true
          }
        },
        vendor: {
          select: {
            businessName: true,
            user: {
              select: {
                phone: true
              }
            }
          }
        },
        items: {
          include: {
            product: {
              select: {
                name: true,
                unit: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}