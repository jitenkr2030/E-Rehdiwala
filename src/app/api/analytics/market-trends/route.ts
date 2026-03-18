import { NextRequest, NextResponse } from 'next/server'
import { AIAnalyticsEngine } from '@/lib/analytics/aiAnalyticsEngine'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      city,
      category,
      timeRange = 'month',
      includePredictions = true,
      includeCompetitorAnalysis = true
    } = body

    // Validate required fields
    if (!city || !category) {
      return NextResponse.json(
        { error: 'Missing required fields: city, category' },
        { status: 400 }
      )
    }

    // Mock market data (in production, fetch from database)
    const marketData = [
      {
        id: '1',
        city,
        category,
        date: '2024-01-01',
        demand: 1200,
        supply: 1100,
        averagePrice: 45.5,
        competition: 0.75,
        seasonality: 1.1,
        economicIndex: 0.92,
        weather: { temperature: 28, humidity: 65, condition: 'sunny' },
        events: ['weekend']
      },
      {
        id: '2',
        city,
        category,
        date: '2024-01-08',
        demand: 1350,
        supply: 1250,
        averagePrice: 47.2,
        competition: 0.78,
        seasonality: 1.15,
        economicIndex: 0.94,
        weather: { temperature: 30, humidity: 70, condition: 'partly_cloudy' },
        events: ['festival', 'weekend']
      },
      {
        id: '3',
        city,
        category,
        date: '2024-01-15',
        demand: 1180,
        supply: 1150,
        averagePrice: 44.8,
        competition: 0.82,
        seasonality: 0.95,
        economicIndex: 0.88,
        weather: { temperature: 26, humidity: 60, condition: 'cloudy' },
        events: ['weekday']
      }
    ]

    // Analyze market trends using AI engine
    const analysis = AIAnalyticsEngine.analyzeMarketTrends(marketData, timeRange as any)

    // Add competitor analysis if requested
    let competitorAnalysis = null
    if (includeCompetitorAnalysis) {
      competitorAnalysis = {
        totalCompetitors: 5,
        marketLeaders: [
          { name: 'BigBasket', marketShare: 0.25, pricing: 'premium' },
          { name: 'Amazon Fresh', marketShare: 0.18, pricing: 'premium' },
          { name: 'Reliance Fresh', marketShare: 0.15, pricing: 'competitive' }
        ],
        pricingStrategy: 'mixed',
        newEntrants: 2,
        priceWars: false
      }
    }

    // Add predictions if requested
    let predictions = null
    if (includePredictions) {
      predictions = {
        nextPeriodDemand: analysis.predictions.nextPeriodDemand,
        nextPeriodPrice: analysis.predictions.nextPeriodPrice,
        demandTrend: analysis.trends.demand,
        priceTrend: analysis.trends.price,
        confidence: 0.87,
        factors: {
          seasonal: 1.1,
          economic: 0.92,
          weather: 1.05,
          events: 1.12
        }
      }
    }

    return NextResponse.json({
      success: true,
      analysis: {
        city,
        category,
        timeRange,
        trends: analysis.trends,
        insights: analysis.insights,
        predictions,
        opportunities: analysis.opportunities,
        risks: analysis.risks,
        competitorAnalysis,
        marketHealth: {
          demandSupplyBalance: analysis.insights.includes('Market demand exceeds supply') ? 'demand_excess' : 'balanced',
          competitionLevel: analysis.trends.competition === 'increasing' ? 'high' : analysis.trends.competition === 'decreasing' ? 'low' : 'moderate',
          priceStability: analysis.trends.price === 'stable' ? 'stable' : 'volatile',
          economicOutlook: analysis.risks.includes('Economic downturn') ? 'negative' : 'positive'
        },
        recommendations: this.generateRecommendations(analysis),
        analyzedAt: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Error in market trends analysis:', error)
    return NextResponse.json(
      { error: 'Failed to analyze market trends' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const city = searchParams.get('city')
    const category = searchParams.get('category')
    const timeRange = searchParams.get('timeRange') || 'month'

    // Build where clause
    const whereClause: any = {}
    if (city) whereClause.city = city
    if (category) whereClause.category = category

    // Fetch market trends from database
    // const trends = await db.marketTrend.findMany({
    //   where: whereClause,
    //   orderBy: { date: 'desc' },
    //   take: 100
    // })

    // Mock data for demonstration
    const trends = [
      {
        id: '1',
        city: 'Mumbai',
        category: 'vegetables',
        date: '2024-01-15',
        demand: 1250,
        supply: 1180,
        averagePrice: 42.5,
        competition: 0.85,
        seasonality: 1.2,
        economicIndex: 0.95,
        weather: { temperature: 28, humidity: 65, condition: 'sunny' },
        events: ['marriage_season', 'weekend']
      },
      {
        id: '2',
        city: 'Delhi',
        category: 'vegetables',
        date: '2024-01-15',
        demand: 980,
        supply: 1020,
        averagePrice: 38.5,
        competition: 0.72,
        seasonality: 0.9,
        economicIndex: 0.88,
        weather: { temperature: 22, humidity: 55, condition: 'cloudy' },
        events: ['weekend']
      },
      {
        id: '3',
        city: 'Bangalore',
        category: 'dairy',
        date: '2024-01-15',
        demand: 780,
        supply: 750,
        averagePrice: 55.0,
        competition: 0.65,
        seasonality: 1.1,
        economicIndex: 0.92,
        weather: { temperature: 24, humidity: 70, condition: 'rainy' },
        events: ['festival']
      }
    ]

    // Calculate summary statistics
    const summary = {
      totalMarkets: trends.length,
      totalDemand: trends.reduce((sum, trend) => sum + trend.demand, 0),
      totalSupply: trends.reduce((sum, trend) => sum + trend.supply, 0),
      avgPrice: trends.reduce((sum, trend) => sum + trend.averagePrice, 0) / trends.length,
      highDemandMarkets: trends.filter(t => t.demand > t.supply * 1.2).length,
      highCompetitionMarkets: trends.filter(t => t.competition > 0.8).length,
      cities: [...new Set(trends.map(t => t.city))],
      categories: [...new Set(trends.map(t => t.category))],
      topPerformingMarkets: trends
        .sort((a, b) => (b.demand / b.supply) - (a.demand / a.supply))
        .slice(0, 5)
    }

    return NextResponse.json({
      success: true,
      trends,
      summary,
      count: trends.length
    })

  } catch (error) {
    console.error('Error fetching market trends:', error)
    return NextResponse.json(
      { error: 'Failed to fetch market trends' },
      { status: 500 }
    )
  }
}

// Helper function to generate recommendations
function generateRecommendations(analysis: any): string[] {
  const recommendations = []

  // Demand-Supply Recommendations
  if (analysis.insights.includes('Market demand exceeds supply')) {
    recommendations.push('Increase supply to meet high demand')
    recommendations.push('Consider premium pricing due to high demand')
  } else if (analysis.insights.includes('Market supply exceeds demand')) {
    recommendations.push('Focus on marketing to increase demand')
    recommendations.push('Consider promotional pricing to stimulate demand')
  }

  // Competition Recommendations
  if (analysis.trends.competition === 'increasing') {
    recommendations.push('Differentiate your products to stand out')
    recommendations.push('Focus on quality and service')
    recommendations.push('Consider value-added services')
  } else if (analysis.trends.competition === 'decreasing') {
    recommendations.push('Market opportunity with lower competition')
    recommendations.push('Consider market expansion')
  }

  // Price Recommendations
  if (analysis.trends.price === 'increasing') {
    recommendations.push('Monitor cost structure carefully')
    recommendations.push('Consider long-term contracts with suppliers')
  } else if (analysis.trends.price === 'decreasing') {
    recommendations.push('Opportunity for competitive pricing')
    recommendations.push('Consider volume discounts to increase demand')
  }

  // Seasonal Recommendations
  if (analysis.insights.some((insight: string) => insight.includes('seasonal'))) {
    recommendations.push('Plan inventory based on seasonal patterns')
    recommendations.push('Adjust pricing for seasonal demand')
    recommendations.push('Prepare promotional campaigns for peak seasons')
  }

  // Economic Recommendations
  if (analysis.risks.some((risk: string) => risk.includes('Economic'))) {
    recommendations.push('Focus on value-for-money products')
    recommendations.push('Consider cost optimization measures')
    recommendations.push('Maintain cash reserves during economic uncertainty')
  }

  return recommendations
}