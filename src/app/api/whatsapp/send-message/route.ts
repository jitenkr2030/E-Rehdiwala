import { NextRequest, NextResponse } from 'next/server'

// Mock WhatsApp service - in production, this would connect to the actual WhatsApp service
const WHATSAPP_SERVICE_URL = process.env.WHATSAPP_SERVICE_URL || 'http://localhost:3005'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { to, message, language = 'en' } = body

    // Validate required fields
    if (!to || !message) {
      return NextResponse.json(
        { error: 'Phone number and message are required' },
        { status: 400 }
      )
    }

    // Send message via WhatsApp service
    const response = await fetch(`${WHATSAPP_SERVICE_URL}/send-message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to,
        message,
        language
      })
    })

    if (!response.ok) {
      throw new Error('Failed to send WhatsApp message')
    }

    const result = await response.json()

    return NextResponse.json({
      success: true,
      message: 'Message sent successfully',
      messageId: result.messageId || 'msg_' + Date.now(),
      to,
      message: message.substring(0, 50) + (message.length > 50 ? '...' : '')
    })

  } catch (error) {
    console.error('WhatsApp send error:', error)
    return NextResponse.json(
      { error: 'Failed to send WhatsApp message' },
      { status: 500 }
    )
  }
}