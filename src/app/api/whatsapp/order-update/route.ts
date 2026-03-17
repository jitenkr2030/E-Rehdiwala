import { NextRequest, NextResponse } from 'next/server'

const WHATSAPP_SERVICE_URL = process.env.WHATSAPP_SERVICE_URL || 'http://localhost:3005'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { orderId, customerPhone, status, message } = body

    // Validate required fields
    if (!orderId || !customerPhone || !status) {
      return NextResponse.json(
        { error: 'Order ID, customer phone, and status are required' },
        { status: 400 }
      )
    }

    // Send order update via WhatsApp service
    const response = await fetch(`${WHATSAPP_SERVICE_URL}/send-order-update`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        orderId,
        customerPhone,
        status,
        message
      })
    })

    if (!response.ok) {
      throw new Error('Failed to send WhatsApp order update')
    }

    const result = await response.json()

    return NextResponse.json({
      success: true,
      message: 'Order update sent successfully via WhatsApp',
      orderId,
      status,
      customerPhone
    })

  } catch (error) {
    console.error('WhatsApp order update error:', error)
    return NextResponse.json(
      { error: 'Failed to send WhatsApp order update' },
      { status: 500 }
    )
  }
}