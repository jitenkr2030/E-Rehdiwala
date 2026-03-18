import { NextRequest, NextResponse } from 'next/server'
import { AIAnalyticsEngine } from '@/lib/analytics/aiAnalyticsEngine'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      productId,
      vendorId,
      currentPrice,
      competitorPrice,
      demandHistory = [],
      costs = {
        variable: 10,
        fixed: 1000
      }
    } = body

    // Validate required fields
    if (!productId || !vendorId || !currentPrice) {
      return NextResponse.json(
        { error: 'Missing required fields: productId, vendorId, currentPrice' },
        { status: 400 }
      )
    }

    // Get price optimization from AI engine
    const optimization = AIAnalyticsEngine.optimizePrice(
      currentPrice,
      competitorPrice || currentPrice,
      demandHistory,
      costs
    )

    // Store optimization in database (in production)
    // await db.priceOptimization.create({
    //   productId,
    //   vendorId,
    //   currentPrice,
    //   suggestedPrice: optimization.optimalPrice,
    //   elasticity: optimization.elasticity,
    //   expectedRevenue: optimization.expectedRevenue,
    //   confidence: optimization.confidence,
    //   factors: optimization.factors
    // })

    return NextResponse.json({
      success: true,
      optimization: {
        productId,
        vendorId,
        currentPrice,
        suggestedPrice: optimization.optimalPrice,
        optimalPrice: optimization.optimalPrice,
        elasticity: optimization.elasticity,
        elasticityLevel: this.getElasticityLevel(optimization.elasticity),
        expectedRevenue: optimization.expectedRevenue,
        expectedProfit: optimization.expectedProfit,
        confidence: optimization.confidence,
        confidenceLevel: this.getConfidenceLevel(optimization.confidence),
        factors: optimization.factors,
        recommendations: optimization.recommendations,
        potentialImpact: this.calculatePotentialImpact(currentPrice, optimization.optimalPrice, optimization.expectedRevenue),
        analyzedAt: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Error in price optimization:', error)
    return NextResponse.json(
      { error: 'Failed to optimize price' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')
    const vendorId = searchParams.get('vendorId')
    const confidence = searchParams.get('confidence') // 'high', 'medium', 'low'

    // Build where clause
    const whereClause: any = {}
    if (productId) whereClause.productId = productId
    if (vendorId) whereClause.vendorId = vendorId
    if (confidence) {
      const confidenceValue = confidence === 'high' ? { gt: 0.8 } : 
                           confidence === 'medium' ? { gte: 0.5, lte: 0.8 } : 
                           { lt: 0.5 }
      whereClause.confidence = confidenceValue
    }

    // Fetch price optimizations from database
    // const optimizations = await db.priceOptimization.findMany({
    //   where: whereClause,
    //   include: {
    //     product: {
    //       select: {
    //         name: true,
    //         category: true
    //       }
    //     },
    //     vendor: {
    //       select: {
    //         businessName: true
    //       }
    //     }
    //   },
    //   orderBy: { createdAt: 'desc' }
    // })

    // Mock data for demonstration
    const optimizations = [
      {
        id: '1',
        productId: '1',
        productName: 'Fresh Tomatoes',
        vendorId: '1',
        vendorName: 'Fresh Farm Wholesale',
        currentPrice: 45,
        suggestedPrice: 42,
        optimalPrice: 43.5,
        elasticity: -0.8,
        expectedRevenue: 18900,
        expectedProfit: 12500,
        confidence: 0.92,
        createdAt: '2024-01-15T10:00:00Z'
      },
      {
        id: '2',
        productId: '2',
        productName: 'Organic Potatoes',
        vendorId: '2',
        vendorName: 'City Dairy Suppliers',
        currentPrice: 38,
        suggestedPrice: 36,
        optimalPrice: 37.5,
        elasticity: -0.6,
        expectedRevenue: 14875,
        expectedProfit: 9800,
        confidence: 0.88,
        createdAt: '2024-01-15T11:00:00Z'
      }
    ]

    // Calculate summary statistics
    const summary = {
      totalOptimizations: optimizations.length,
      avgConfidence: optimizations.reduce((sum, opt) => sum + opt.confidence, 0) / optimizations.length,
      highConfidenceCount: optimizations.filter(opt => opt.confidence > 0.8).length,
      avgElasticity: optimizations.reduce((sum, opt) => sum + opt.elasticity, 0) / optimizations.length,
      totalPotentialRevenue: optimizations.reduce((sum, opt) => sum + opt.expectedRevenue, 0),
      topElasticityProducts: optimizations
        .sort((a, b) => Math.abs(b.elasticity) - Math.abs(a.elasticity))
        .slice(0, 5)
        .map(opt => ({
          productId: opt.productId,
          productName: opt.productName,
          elasticity: opt.elasticity
        }))
    }

    return NextResponse.json({
      success: true,
      optimizations,
      summary,
      count: optimizations.length
    })

  } catch (error) {
    console.error('Error fetching price optimizations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch price optimizations' },
      { status: 500 }
    )
  }
}

// Helper functions
function getElasticityLevel(elasticity: number): string {
  const absElasticity = Math.abs(elasticity)
  if (absElasticity > 1.5) return 'very_elastic'
  if (absElasticity > 1.0) return 'elastic'
  if (absElasticity > 0.5) return 'moderately_elastic'
  return 'inelastic'
}

function getConfidenceLevel(confidence: number): string {
  if (confidence > 0.8) return 'high'
  if (confidence > 0.6) return 'medium'
  return 'low'
}

function calculatePotentialImpact(currentPrice: number, optimalPrice: number, expectedRevenue: number): {
  revenueChange: number;
  revenueChangePercent: number;
  priceChange: number;
  priceChangePercent: number;
} {
  const priceChange = optimalPrice - currentPrice
  const priceChangePercent = (priceChange / currentPrice) * 100
  
  // Estimate revenue change (simplified)
  const revenueChange = priceChange > 0 ? 
    expectedRevenue * 0.1 : // Assume 10% increase for price increase
    -expectedRevenue * 0.15 // Assume 15% decrease for price decrease
  
  const revenueChangePercent = (revenueChange / expectedRevenue) * 100
  
  return {
    revenueChange,
    revenueChangePercent,
    priceChange,
    priceChangePercent
  }
}