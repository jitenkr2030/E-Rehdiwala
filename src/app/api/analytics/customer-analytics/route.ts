import { NextRequest, NextResponse } from 'next/server'
import { AIAnalyticsEngine } from '@/lib/analytics/aiAnalyticsEngine'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      customerId,
      customerData 
    } = body

    // Validate required fields
    if (!customerId || !customerData) {
      return NextResponse.json(
        { error: 'Missing required fields: customerId, customerData' },
        { status: 400 }
      )
    }

    // Get churn risk prediction from AI engine
    const churnAnalysis = AIAnalyticsEngine.predictChurnRisk(customerData)

    // Store analysis in database (in production)
    // await db.customerAnalytics.upsert({
    //   where: { customerId },
    //   update: {
    //     churnRisk: churnAnalysis.risk,
    //     recommendations: JSON.stringify(churnAnalysis.recommendations),
    //     lastAnalyzed: new Date()
    //   },
    //   create: {
    //     customerId,
    //     churnRisk: churnAnalysis.risk,
    //     recommendations: JSON.stringify(churnAnalysis.recommendations),
    //     lastAnalyzed: new Date()
    //   }
    // })

    return NextResponse.json({
      success: true,
      analysis: {
        customerId,
        risk: churnAnalysis.risk,
        riskLevel: churnAnalysis.risk > 0.7 ? 'high' : churnAnalysis.risk > 0.3 ? 'medium' : 'low',
        factors: churnAnalysis.factors,
        recommendations: churnAnalysis.recommendations,
        timeframe: churnAnalysis.timeframe,
        analyzedAt: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Error in customer churn analysis:', error)
    return NextResponse.json(
      { error: 'Failed to analyze customer churn risk' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const customerId = searchParams.get('customerId')
    const riskLevel = searchParams.get('riskLevel') // 'high', 'medium', 'low'
    const timeframe = searchParams.get('timeframe') // 'week', 'month', 'quarter'

    // Build where clause
    const whereClause: any = {}
    if (customerId) whereClause.customerId = customerId
    if (riskLevel) {
      const riskValue = riskLevel === 'high' ? { gt: 0.7 } : 
                       riskLevel === 'medium' ? { gte: 0.3, lte: 0.7 } : 
                       { lt: 0.3 }
      whereClause.churnRisk = riskValue
    }

    // Fetch customer analytics from database
    // const analytics = await db.customerAnalytics.findMany({
    //   where: whereClause,
    //   include: {
    //     customer: {
    //       select: {
    //         name: true,
    //         email: true,
    //         phone: true
    //       }
    //     }
    //   },
    //   orderBy: { churnRisk: 'desc' }
    // })

    // Mock data for demonstration
    const analytics = [
      {
        id: '1',
        customerId: '1',
        customerName: 'Rajesh Kumar',
        customerEmail: 'rajesh@example.com',
        customerPhone: '+919876543210',
        totalOrders: 45,
        totalSpent: 12500,
        avgOrderValue: 278,
        preferredCategories: '["vegetables", "fruits"]',
        location: 'Mumbai',
        deviceType: 'mobile',
        lastActive: '2024-01-15T10:30:00Z',
        churnRisk: 0.15,
        recommendations: '["Send regular order reminders", "Implement loyalty program"]',
        lastAnalyzed: '2024-01-15T12:00:00Z'
      },
      {
        id: '2',
        customerId: '2',
        customerName: 'Priya Sharma',
        customerEmail: 'priya@example.com',
        customerPhone: '+919876543211',
        totalOrders: 32,
        totalSpent: 8900,
        avgOrderValue: 278,
        preferredCategories: '["dairy", "snacks"]',
        location: 'Delhi',
        deviceType: 'desktop',
        lastActive: '2024-01-14T15:45:00Z',
        churnRisk: 0.35,
        recommendations: '["Send re-engagement campaign", "Offer personalized discounts"]',
        lastAnalyzed: '2024-01-15T11:30:00Z'
      }
    ]

    // Calculate summary statistics
    const summary = {
      totalCustomers: analytics.length,
      highRiskCount: analytics.filter(a => a.churnRisk > 0.7).length,
      mediumRiskCount: analytics.filter(a => a.churnRisk > 0.3 && a.churnRisk <= 0.7).length,
      lowRiskCount: analytics.filter(a => a.churnRisk <= 0.3).length,
      avgChurnRisk: analytics.reduce((sum, a) => sum + a.churnRisk, 0) / analytics.length,
      topRiskFactors: this.analyzeRiskFactors(analytics)
    }

    return NextResponse.json({
      success: true,
      analytics,
      summary,
      count: analytics.length
    })

  } catch (error) {
    console.error('Error fetching customer analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch customer analytics' },
      { status: 500 }
    )
  }
}

// Helper function to analyze common risk factors
function analyzeRiskFactors(analytics: any[]): any[] {
  const factors = {
    lowOrderFrequency: 0,
    lowOrderValue: 0,
    longInactivity: 0,
    mobileUsers: 0,
    limitedCategories: 0
  }

  analytics.forEach(customer => {
    if (customer.totalOrders < 20) factors.lowOrderFrequency++
    if (customer.avgOrderValue < 200) factors.lowOrderValue++
    
    const daysInactive = Math.floor(
      (Date.now() - new Date(customer.lastActive).getTime()) / (1000 * 60 * 60 * 24)
    )
    if (daysInactive > 30) factors.longInactivity++
    if (customer.deviceType === 'mobile') factors.mobileUsers++
    
    const categories = JSON.parse(customer.preferredCategories || '[]')
    if (categories.length < 3) factors.limitedCategories++
  })

  return Object.entries(factors)
    .map(([factor, count]) => ({
      factor,
      count,
      percentage: (count / analytics.length * 100).toFixed(1)
    }))
    .sort((a, b) => b.count - a.count)
}