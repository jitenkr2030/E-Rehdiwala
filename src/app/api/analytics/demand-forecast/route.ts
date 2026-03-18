import { NextRequest, NextResponse } from 'next/server'
import { AIAnalyticsEngine } from '@/lib/analytics/aiAnalyticsEngine'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      productId, 
      vendorId, 
      location, 
      historicalData = [],
      timeHorizon = 30 
    } = body

    // Validate required fields
    if (!productId || !vendorId || !location) {
      return NextResponse.json(
        { error: 'Missing required fields: productId, vendorId, location' },
        { status: 400 }
      )
    }

    // Get demand forecast from AI engine
    const forecast = await AIAnalyticsEngine.predictDemand(
      productId,
      vendorId,
      location,
      historicalData,
      timeHorizon
    )

    // Store forecast in database (in production)
    // await db.demandForecast.create({
    //   data: forecast
    // })

    return NextResponse.json({
      success: true,
      forecast: {
        productId,
        vendorId,
        location,
        prediction: forecast.prediction,
        confidence: forecast.confidence,
        factors: forecast.factors,
        seasonality: forecast.seasonality,
        trend: forecast.trend,
        timeHorizon,
        generatedAt: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Error in demand forecast:', error)
    return NextResponse.json(
      { error: 'Failed to generate demand forecast' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')
    const vendorId = searchParams.get('vendorId')
    const location = searchParams.get('location')

    // Validate required parameters
    if (!productId || !vendorId || !location) {
      return NextResponse.json(
        { error: 'Missing required parameters: productId, vendorId, location' },
        { status: 400 }
      )
    }

    // Fetch existing forecasts from database
    // const forecasts = await db.demandForecast.findMany({
    //   where: {
    //     productId,
    //     vendorId,
    //     location
    //   },
    //   orderBy: { createdAt: 'desc' },
    //   take: 10
    // })

    // Mock data for demonstration
    const forecasts = [
      {
        id: '1',
        productId,
        vendorId,
        location,
        prediction: 450,
        confidence: 0.85,
        factors: { seasonal: 1.2, trend: 1.1 },
        date: '2024-01-15',
        createdAt: new Date().toISOString()
      }
    ]

    return NextResponse.json({
      success: true,
      forecasts,
      count: forecasts.length
    })

  } catch (error) {
    console.error('Error fetching demand forecasts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch demand forecasts' },
      { status: 500 }
    )
  }
}