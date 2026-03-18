import { DemandForecast, MarketTrend, CustomerAnalytics, PriceOptimization } from '@prisma/client'

// AI Analytics Engine for Business Intelligence
export class AIAnalyticsEngine {
  
  // Demand Forecasting with Machine Learning
  static async predictDemand(
    productId: string,
    vendorId: string,
    location: string,
    historicalData: any[],
    timeHorizon: number = 30
  ): Promise<{
    prediction: number;
    confidence: number;
    factors: any;
    seasonality: number;
    trend: number;
  }> {
    try {
      // Simulate ML model prediction
      const baseDemand = this.calculateBaseDemand(historicalData);
      const seasonalFactor = this.calculateSeasonality(historicalData, new Date());
      const trendFactor = this.calculateTrend(historicalData);
      const weatherFactor = await this.getWeatherImpact(location);
      const eventFactor = await this.getEventImpact(location);
      
      // Combine factors with weights
      const weights = {
        base: 0.4,
        seasonal: 0.25,
        trend: 0.15,
        weather: 0.1,
        event: 0.1
      };
      
      const prediction = Math.round(
        baseDemand * weights.base *
        seasonalFactor * weights.seasonal *
        trendFactor * weights.trend *
        weatherFactor * weights.weather *
        eventFactor * weights.event
      );
      
      // Calculate confidence based on data quality and model accuracy
      const confidence = this.calculatePredictionConfidence(historicalData, {
        seasonalFactor,
        trendFactor,
        weatherFactor,
        eventFactor
      });
      
      return {
        prediction,
        confidence,
        factors: {
          seasonal: seasonalFactor,
          trend: trendFactor,
          weather: weatherFactor,
          event: eventFactor
        },
        seasonality: seasonalFactor,
        trend: trendFactor
      };
      
    } catch (error) {
      console.error('Error in demand prediction:', error);
      throw new Error('Failed to predict demand');
    }
  }

  // Customer Churn Prediction
  static predictChurnRisk(customer: CustomerAnalytics): {
    risk: number;
    factors: any;
    recommendations: string[];
    timeframe: string;
  } {
    const factors = {
      orderFrequency: customer.totalOrders / 30, // orders per day
      avgOrderValue: customer.avgOrderValue,
      lastActiveDays: Math.floor((Date.now() - new Date(customer.lastActive).getTime()) / (1000 * 60 * 60 * 24)),
      deviceType: customer.deviceType === 'mobile' ? 0.8 : 1.2, // mobile users slightly higher risk
      preferredCategories: JSON.parse(customer.preferredCategories || '[]').length
    };
    
    // Calculate churn risk score (0-1)
    let risk = 0;
    
    // High frequency orders = lower risk
    if (factors.orderFrequency < 0.5) risk += 0.2;
    
    // Low order value = higher risk
    if (factors.avgOrderValue < 200) risk += 0.15;
    
    // Long inactive period = higher risk
    if (factors.lastActiveDays > 30) risk += 0.3;
    if (factors.lastActiveDays > 60) risk += 0.2;
    
    // Mobile users = slightly higher risk
    if (factors.deviceType === 'mobile') risk += 0.1;
    
    // Limited category preferences = higher risk
    if (factors.preferredCategories < 3) risk += 0.1;
    
    // Normalize risk to 0-1 range
    risk = Math.min(risk, 1);
    
    // Generate recommendations
    const recommendations = [];
    
    if (factors.lastActiveDays > 30) {
      recommendations.push('Send re-engagement campaign');
      recommendations.push('Offer personalized discounts');
    }
    
    if (factors.avgOrderValue < 200) {
      recommendations.push('Promote higher-value products');
      recommendations.push('Create bundle offers');
    }
    
    if (factors.orderFrequency < 0.5) {
      recommendations.push('Send regular order reminders');
      recommendations.push('Implement loyalty program');
    }
    
    // Determine timeframe
    let timeframe = 'low';
    if (risk > 0.7) timeframe = 'high';
    else if (risk > 0.3) timeframe = 'medium';
    
    return {
      risk,
      factors,
      recommendations,
      timeframe
    };
  }

  // Price Optimization using Elasticity
  static optimizePrice(
    currentPrice: number,
    competitorPrice: number,
    demandHistory: any[],
    costs: {
      variable: number;
      fixed: number;
    }
  ): {
    optimalPrice: number;
    expectedRevenue: number;
    expectedProfit: number;
    elasticity: number;
    confidence: number;
    recommendations: string[];
  } {
    // Calculate price elasticity
    const elasticity = this.calculatePriceElasticity(demandHistory);
    
    // Calculate optimal price using marginal revenue = marginal cost
    const marginalCost = costs.variable;
    const optimalPrice = Math.max(
      marginalCost,
      (currentPrice * (1 + elasticity * 0.1)) // Adjust based on elasticity
    );
    
    // Consider competitor pricing
    let finalOptimalPrice = optimalPrice;
    if (competitorPrice < optimalPrice * 0.95) {
      finalOptimalPrice = Math.max(
        marginalCost,
        competitorPrice * 0.98 // Price slightly below competitor
      );
    }
    
    // Calculate expected demand at optimal price
    const priceChange = (finalOptimalPrice - currentPrice) / currentPrice;
    const expectedDemand = demandHistory[demandHistory.length - 1]?.quantity || 100;
    const expectedQuantity = expectedDemand * (1 + elasticity * priceChange);
    
    const expectedRevenue = finalOptimalPrice * expectedQuantity;
    const expectedProfit = expectedRevenue - (marginalCost * expectedQuantity + costs.fixed);
    
    // Generate recommendations
    const recommendations = [];
    
    if (elasticity < -1) {
      recommendations.push('Price is highly elastic - consider small decreases');
      recommendations.push('Monitor competitor pricing closely');
    } else if (elasticity > -0.5) {
      recommendations.push('Price is inelastic - consider increasing prices');
      recommendations.push('Focus on value-added services');
    }
    
    if (competitorPrice < finalOptimalPrice * 0.95) {
      recommendations.push('Competitor has price advantage');
      recommendations.push('Consider bundling or value-adds');
    }
    
    const confidence = Math.min(0.95, Math.max(0.5, 1 - Math.abs(elasticity) / 2));
    
    return {
      optimalPrice: finalOptimalPrice,
      expectedRevenue,
      expectedProfit,
      elasticity,
      confidence,
      recommendations
    };
  }

  // Market Trend Analysis
  static analyzeMarketTrends(
    marketData: MarketTrend[],
    timeRange: 'week' | 'month' | 'quarter' | 'year'
  ): {
    trends: {
      demand: 'increasing' | 'decreasing' | 'stable';
      supply: 'increasing' | 'decreasing' | 'stable';
      price: 'increasing' | 'decreasing' | 'stable';
      competition: 'increasing' | 'decreasing' | 'stable';
    };
    insights: string[];
    predictions: any;
    opportunities: string[];
    risks: string[];
  } {
    // Sort data by date
    const sortedData = marketData.sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    // Calculate trends
    const trends = {
      demand: this.calculateTrend(sortedData.map(d => d.demand)),
      supply: this.calculateTrend(sortedData.map(d => d.supply)),
      price: this.calculateTrend(sortedData.map(d => d.averagePrice)),
      competition: this.calculateTrend(sortedData.map(d => d.competition))
    };
    
    // Generate insights
    const insights = [];
    
    // Demand-Supply Gap Analysis
    const demandSupplyGap = sortedData.reduce((sum, item) => sum + (item.demand - item.supply), 0);
    if (demandSupplyGap > 0) {
      insights.push('Market demand exceeds supply - opportunity for new vendors');
    } else {
      insights.push('Market supply exceeds demand - vendors may face competition');
    }
    
    // Seasonality Analysis
    const seasonalPatterns = this.detectSeasonalPatterns(sortedData);
    if (seasonalPatterns.length > 0) {
      insights.push(`Strong seasonal patterns detected: ${seasonalPatterns.join(', ')}`);
    }
    
    // Price Trends
    const priceVolatility = this.calculateVolatility(sortedData.map(d => d.averagePrice));
    if (priceVolatility > 0.2) {
      insights.push('High price volatility detected - consider dynamic pricing');
    }
    
    // Generate predictions
    const predictions = {
      nextPeriodDemand: this.predictNextValue(sortedData.map(d => d.demand)),
      nextPeriodPrice: this.predictNextValue(sortedData.map(d => d.averagePrice)),
      marketGrowthRate: this.calculateGrowthRate(sortedData)
    };
    
    // Identify opportunities
    const opportunities = [];
    
    // Low competition areas
    const lowCompetitionAreas = sortedData.filter(d => d.competition < 0.5);
    if (lowCompetitionAreas.length > 0) {
      opportunities.push('Low competition areas identified for expansion');
    }
    
    // High demand areas
    const highDemandAreas = sortedData.filter(d => d.demand > d.supply * 1.2);
    if (highDemandAreas.length > 0) {
      opportunities.push('High demand areas with supply gaps');
    }
    
    // Identify risks
    const risks = [];
    
    // Economic impact
    const economicRisks = sortedData.filter(d => d.economicIndex < 0.8);
    if (economicRisks.length > 0) {
      risks.push('Economic downturn may affect market performance');
    }
    
    // High competition areas
    const highCompetitionAreas = sortedData.filter(d => d.competition > 0.8);
    if (highCompetitionAreas.length > 0) {
      risks.push('High competition areas may impact profitability');
    }
    
    return {
      trends,
      insights,
      predictions,
      opportunities,
      risks
    };
  }

  // Location Intelligence
  static analyzeLocationPotential(
    location: {
      latitude: number;
      longitude: number;
      population: number;
      incomeLevel: string;
      existingVendors: number;
    },
    marketData: MarketTrend[]
  ): {
    potentialScore: number;
    recommendations: string[];
    competitorAnalysis: any;
    demandForecast: any;
    investmentRequired: {
      setup: number;
      monthly: number;
    };
    } {
    // Find nearby market data
    const nearbyMarkets = marketData.filter(market => {
      const distance = this.calculateDistance(
        location.latitude,
        location.longitude,
        19.0760, // Mumbai center (example)
        72.8777
      );
      return distance < 50; // within 50km
    });
    
    // Calculate potential score
    let potentialScore = 0;
    
    // Population factor
    if (location.population > 1000000) potentialScore += 0.3;
    else if (location.population > 500000) potentialScore += 0.2;
    else if (location.population > 100000) potentialScore += 0.1;
    
    // Income level factor
    const incomeScores = { 'very_high': 0.3, 'high': 0.25, 'medium': 0.15, 'low': 0.1 };
    potentialScore += incomeScores[location.incomeLevel as keyof typeof incomeScores] || 0;
    
    // Competition factor
    const competitionScore = Math.max(0, 0.3 - (location.existingVendors * 0.05));
    potentialScore += competitionScore;
    
    // Market demand factor
    const avgDemand = nearbyMarkets.reduce((sum, m) => sum + m.demand, 0) / nearbyMarkets.length;
    if (avgDemand > 1000) potentialScore += 0.2;
    else if (avgDemand > 500) potentialScore += 0.1;
    
    // Generate recommendations
    const recommendations = [];
    
    if (location.existingVendors < 5) {
      recommendations.push('Low competition - good entry opportunity');
    } else if (location.existingVendors > 20) {
      recommendations.push('High competition - consider differentiation strategy');
    }
    
    if (location.incomeLevel === 'very_high') {
      recommendations.push('High-income area - focus on premium products');
      recommendations.push('Consider value-added services');
    }
    
    if (nearbyMarkets.some(m => m.demand > m.supply * 1.3)) {
      recommendations.push('Supply gap detected - high demand opportunity');
    }
    
    // Calculate investment requirements
    const investmentRequired = {
      setup: location.population > 1000000 ? 500000 : 250000,
      monthly: location.population > 1000000 ? 50000 : 25000
    };
    
    // Competitor analysis
    const competitorAnalysis = {
      total: location.existingVendors,
      density: location.existingVendors / (location.population / 10000), // vendors per 10k people
      averageRating: 4.2, // Mock data
      marketLeadership: nearbyMarkets.slice(0, 3).map(m => m.city)
    };
    
    // Demand forecast
    const demandForecast = {
      monthly: avgDemand * 1.1, // 10% growth assumption
      seasonal: this.detectSeasonalPatterns(nearbyMarkets),
      confidence: 0.85
    };
    
    return {
      potentialScore: Math.min(1, potentialScore),
      recommendations,
      competitorAnalysis,
      demandForecast,
      investmentRequired
    };
  }

  // Helper methods
  private static calculateBaseDemand(historicalData: any[]): number {
    if (historicalData.length === 0) return 100;
    
    const recentData = historicalData.slice(-30); // Last 30 days
    return recentData.reduce((sum, item) => sum + item.demand, 0) / recentData.length;
  }

  private static calculateSeasonality(historicalData: any[], currentDate: Date): number {
    const month = currentDate.getMonth();
    
    // Simple seasonality calculation based on historical patterns
    const seasonalFactors = {
      0: 1.2, // January - New Year demand
      1: 0.9, // February
      2: 1.0, // March
      3: 1.1, // April - Summer beginning
      4: 1.3, // May - Peak summer
      5: 1.4, // June - Peak summer
      6: 1.3, // July
      7: 1.2, // August
      8: 1.1, // September
      9: 1.0, // October
      10: 1.1, // November - Festival season
      11: 1.3  // December - Festival season
    };
    
    return seasonalFactors[month] || 1.0;
  }

  private static calculateTrend(historicalData: number[]): 'increasing' | 'decreasing' | 'stable' {
    if (historicalData.length < 2) return 'stable';
    
    let increasing = 0;
    let decreasing = 0;
    
    for (let i = 1; i < historicalData.length; i++) {
      if (historicalData[i] > historicalData[i - 1]) increasing++;
      else if (historicalData[i] < historicalData[i - 1]) decreasing++;
    }
    
    const threshold = historicalData.length * 0.6;
    
    if (increasing > threshold) return 'increasing';
    if (decreasing > threshold) return 'decreasing';
    return 'stable';
  }

  private static calculateTrend(values: number[]): 'increasing' | 'decreasing' | 'stable' {
    return this.calculateTrend(values);
  }

  private static calculatePriceElasticity(demandHistory: any[]): number {
    if (demandHistory.length < 2) return -1; // Default elasticity
    
    // Simple linear regression to calculate elasticity
    let sumXY = 0, sumX = 0, sumY = 0, sumX2 = 0;
    const n = demandHistory.length;
    
    for (let i = 0; i < n; i++) {
      const price = demandHistory[i].price || 1;
      const quantity = demandHistory[i].quantity || 1;
      
      const lnPrice = Math.log(price);
      const lnQuantity = Math.log(quantity);
      
      sumXY += lnPrice * lnQuantity;
      sumX += lnPrice;
      sumY += lnQuantity;
      sumX2 += lnPrice * lnPrice;
    }
    
    const elasticity = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    
    return elasticity;
  }

  private static calculateVolatility(values: number[]): number {
    if (values.length < 2) return 0;
    
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    
    return Math.sqrt(variance) / mean;
  }

  private static calculateGrowthRate(data: any[]): number {
    if (data.length < 2) return 0;
    
    const firstValue = data[0].value || data[0];
    const lastValue = data[data.length - 1].value || data[data.length - 1];
    
    return ((lastValue - firstValue) / firstValue) * 100;
  }

  private static predictNextValue(values: number[]): number {
    if (values.length < 3) return values[values.length - 1];
    
    // Simple linear prediction
    const lastThree = values.slice(-3);
    const trend = (lastThree[2] - lastThree[0]) / 2;
    
    return lastThree[2] + trend;
  }

  private static detectSeasonalPatterns(data: any[]): string[] {
    const patterns = [];
    
    // Simple pattern detection
    for (let i = 1; i < data.length - 1; i++) {
      if (data[i].demand > data[i-1].demand * 1.2 && 
          data[i+1].demand > data[i].demand * 1.2) {
        patterns.push('Increasing demand trend');
      }
      
      if (data[i].demand < data[i-1].demand * 0.8 && 
          data[i+1].demand < data[i].demand * 0.8) {
        patterns.push('Decreasing demand trend');
      }
    }
    
    return [...new Set(patterns)]; // Remove duplicates
  }

  private static calculatePredictionConfidence(
    historicalData: any[], 
    factors: any
  ): number {
    let confidence = 0.8; // Base confidence
    
    // More historical data = higher confidence
    if (historicalData.length > 100) confidence += 0.1;
    else if (historicalData.length < 30) confidence -= 0.2;
    
    // Consistent factors = higher confidence
    const factorVariance = this.calculateFactorVariance(factors);
    if (factorVariance < 0.1) confidence += 0.1;
    else if (factorVariance > 0.3) confidence -= 0.2;
    
    return Math.max(0.3, Math.min(0.95, confidence));
  }

  private static calculateFactorVariance(factors: any): number {
    const values = Object.values(factors);
    if (values.length === 0) return 0;
    
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    
    return Math.sqrt(variance);
  }

  private static async getWeatherImpact(location: string): Promise<number> {
    // Simulate weather API call
    // In production, integrate with real weather API
    return 1.05; // 5% increase due to good weather
  }

  private static async getEventImpact(location: string): Promise<number> {
    // Simulate event API call
    // In production, integrate with local events API
    return 1.1; // 10% increase due to local events
  }

  private static calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}

// Export utility functions for easy use
export const {
  predictDemand,
  predictChurnRisk,
  optimizePrice,
  analyzeMarketTrends,
  analyzeLocationPotential
} = AIAnalyticsEngine;