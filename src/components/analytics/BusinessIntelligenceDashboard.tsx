'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart, 
  Activity, 
  Users, 
  DollarSign, 
  ShoppingCart, 
  Target, 
  Brain, 
  MapPin, 
  Calendar, 
  Clock, 
  AlertCircle,
  Eye,
  Download,
  RefreshCw,
  Filter,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Globe,
  Building,
  Store,
  Package,
  Truck,
  CreditCard,
  FileText,
  Settings,
  Bell,
  ChevronUp,
  ChevronDown,
  MoreHorizontal
} from 'lucide-react'

// Mock data for demonstration
const mockData = {
  demandForecast: [
    {
      id: '1',
      productName: 'Fresh Tomatoes',
      vendorName: 'Fresh Farm Wholesale',
      location: 'Mumbai',
      date: '2024-01-15',
      predictedDemand: 450,
      actualDemand: 420,
      confidence: 0.85,
      factors: { weather: 'sunny', season: 'winter', events: 'marriage_season' }
    },
    {
      id: '2',
      productName: 'Organic Potatoes',
      vendorName: 'City Dairy Suppliers',
      location: 'Delhi',
      date: '2024-01-15',
      predictedDemand: 380,
      actualDemand: 390,
      confidence: 0.92,
      factors: { weather: 'cloudy', season: 'winter', events: 'none' }
    },
    {
      id: '3',
      productName: 'Fresh Milk',
      vendorName: 'Fresh Farm Wholesale',
      location: 'Bangalore',
      date: '2024-01-15',
      predictedDemand: 520,
      actualDemand: null,
      confidence: 0.78,
      factors: { weather: 'rainy', season: 'monsoon', events: 'festival' }
    }
  ],
  customerAnalytics: [
    {
      id: '1',
      customerId: '1',
      customerName: 'Rajesh Kumar',
      totalOrders: 45,
      totalSpent: 12500,
      avgOrderValue: 278,
      preferredCategories: '["vegetables", "fruits"]',
      location: 'Mumbai',
      deviceType: 'mobile',
      lastActive: '2024-01-15T10:30:00Z',
      churnRisk: 0.15,
      lifetimeValue: 18500
    },
    {
      id: '2',
      customerId: '2',
      customerName: 'Priya Sharma',
      totalOrders: 32,
      totalSpent: 8900,
      avgOrderValue: 278,
      preferredCategories: '["dairy", "snacks"]',
      location: 'Delhi',
      deviceType: 'desktop',
      lastActive: '2024-01-14T15:45:00Z',
      churnRisk: 0.35,
      lifetimeValue: 12400
    },
    {
      id: '3',
      customerId: '3',
      customerName: 'Amit Patel',
      totalOrders: 67,
      totalSpent: 23400,
      avgOrderValue: 349,
      preferredCategories: '["vegetables", "fruits", "dairy"]',
      location: 'Bangalore',
      deviceType: 'mobile',
      lastActive: '2024-01-15T09:15:00Z',
      churnRisk: 0.08,
      lifetimeValue: 31200
    }
  ],
  competitorAnalysis: [
    {
      id: '1',
      competitorId: 'comp_001',
      name: 'BigBasket',
      location: 'Mumbai',
      category: 'vegetables',
      pricing: { tomatoes: 45, potatoes: 35, onions: 40 },
      promotions: { discount: '10%', freeDelivery: true },
      marketShare: 0.25,
      rating: 4.2,
      strengths: '["wide_selection", "fast_delivery", "good_quality"]',
      weaknesses: '["higher_prices", "minimum_order"]'
    },
    {
      id: '2',
      competitorId: 'comp_002',
      name: 'Amazon Fresh',
      location: 'Delhi',
      category: 'vegetables',
      pricing: { tomatoes: 48, potatoes: 38, onions: 42 },
      promotions: { discount: '15%', freeDelivery: false },
      marketShare: 0.18,
      rating: 4.5,
      strengths: '["premium_quality", "customer_service", "fast_delivery"]',
      weaknesses: '["limited_selection", "higher_prices"]'
    }
  ],
  marketTrends: [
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
  ],
  priceOptimization: [
    {
      id: '1',
      productId: '1',
      productName: 'Fresh Tomatoes',
      vendorName: 'Fresh Farm Wholesale',
      currentPrice: 45,
      suggestedPrice: 42,
      elasticity: -0.8,
      demandFactor: 1.2,
      competitorPrice: 44,
      optimalPrice: 43.5,
      expectedRevenue: 18900,
      confidence: 0.92,
      factors: { season: 'winter', competition: 'medium', demand: 'high' }
    },
    {
      id: '2',
      productId: '2',
      productName: 'Organic Potatoes',
      vendorName: 'City Dairy Suppliers',
      currentPrice: 38,
      suggestedPrice: 36,
      elasticity: -0.6,
      demandFactor: 1.1,
      competitorPrice: 37,
      optimalPrice: 37.5,
      expectedRevenue: 14875,
      confidence: 0.88,
      factors: { season: 'winter', competition: 'high', demand: 'medium' }
    }
  ],
  locationInsights: [
    {
      id: '1',
      city: 'Mumbai',
      area: 'Andheri',
      latitude: 19.0760,
      longitude: 72.8777,
      population: 2500000,
      incomeLevel: 'high',
      competition: 0.85,
      demandScore: 0.92,
      marketPotential: 0.88,
      recommendations: 'High demand for premium products, consider expanding delivery zones'
    },
    {
      id: '2',
      city: 'Delhi',
      area: 'Connaught Place',
      latitude: 28.6328,
      longitude: 77.2197,
      population: 1800000,
      incomeLevel: 'very_high',
      competition: 0.72,
      demandScore: 0.85,
      marketPotential: 0.91,
      recommendations: 'Strong market for organic products, focus on quality over price'
    }
  ]
}

export default function BusinessIntelligenceDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedCity, setSelectedCity] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d')
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Calculate metrics
  const totalRevenue = 2847500
  const totalOrders = 1247
  const totalCustomers = 892
  const avgOrderValue = 2283
  const growthRate = 12.5
  const profitMargin = 18.3

  const metrics = [
    {
      title: 'Total Revenue',
      value: `₹${(totalRevenue / 100000).toFixed(1)}L`,
      change: '+12.5%',
      trend: 'up',
      icon: DollarSign,
      color: 'text-green-600'
    },
    {
      title: 'Total Orders',
      value: totalOrders.toLocaleString(),
      change: '+8.2%',
      trend: 'up',
      icon: ShoppingCart,
      color: 'text-blue-600'
    },
    {
      title: 'Active Customers',
      value: totalCustomers.toLocaleString(),
      change: '+15.3%',
      trend: 'up',
      icon: Users,
      color: 'text-purple-600'
    },
    {
      title: 'Avg Order Value',
      value: `₹${avgOrderValue}`,
      change: '+5.7%',
      trend: 'up',
      icon: Target,
      color: 'text-orange-600'
    }
  ]

  const demandForecastMetrics = {
    totalForecasts: mockData.demandForecast.length,
    avgConfidence: mockData.demandForecast.reduce((sum, item) => sum + item.confidence, 0) / mockData.demandForecast.length,
    accuracy: 87.3,
    highRiskItems: mockData.demandForecast.filter(item => item.confidence < 0.7).length
  }

  const customerAnalyticsMetrics = {
    totalCustomers: mockData.customerAnalytics.length,
    avgLifetimeValue: mockData.customerAnalytics.reduce((sum, item) => sum + item.lifetimeValue, 0) / mockData.customerAnalytics.length,
    highChurnRisk: mockData.customerAnalytics.filter(item => item.churnRisk > 0.3).length,
    mobileUsers: mockData.customerAnalytics.filter(item => item.deviceType === 'mobile').length
  }

  const competitorMetrics = {
    totalCompetitors: mockData.competitorAnalysis.length,
    avgMarketShare: mockData.competitorAnalysis.reduce((sum, item) => sum + item.marketShare, 0) / mockData.competitorAnalysis.length,
    topCompetitor: mockData.competitorAnalysis.sort((a, b) => b.marketShare - a.marketShare)[0],
    priceLeader: mockData.competitorAnalysis.sort((a, b) => a.pricing.tomatoes - b.pricing.tomatoes)[0]
  }

  const marketTrendsMetrics = {
    totalMarkets: mockData.marketTrends.length,
    avgDemand: mockData.marketTrends.reduce((sum, item) => sum + item.demand, 0) / mockData.marketTrends.length,
    highSeasonality: mockData.marketTrends.filter(item => item.seasonality > 1.1).length,
    economicImpact: mockData.marketTrends.filter(item => item.economicIndex < 0.8).length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Business Intelligence Dashboard</h1>
          <p className="text-gray-600">Advanced analytics and insights for data-driven decisions</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <metric.icon className={`h-8 w-8 ${metric.color}`} />
                  <div>
                    <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                    <p className="text-2xl font-bold">{metric.value}</p>
                  </div>
                </div>
                <div className={`flex items-center space-x-1 ${
                  metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {metric.trend === 'up' ? (
                    <ArrowUpRight className="h-4 w-4" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4" />
                  )}
                  <span className="text-sm font-medium">{metric.change}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="demand">Demand Forecasting</TabsTrigger>
          <TabsTrigger value="customers">Customer Analytics</TabsTrigger>
          <TabsTrigger value="competitors">Competitor Analysis</TabsTrigger>
          <TabsTrigger value="market">Market Trends</TabsTrigger>
          <TabsTrigger value="pricing">Price Optimization</TabsTrigger>
          <TabsTrigger value="locations">Location Insights</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  Revenue Trend
                </CardTitle>
                <CardDescription>Monthly revenue performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Revenue chart visualization</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Customer Growth */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  Customer Growth
                </CardTitle>
                <CardDescription>New customer acquisition and retention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Customer growth chart</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Market Share */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <PieChart className="h-5 w-5 text-purple-600" />
                Market Share by Category
              </CardTitle>
                <CardDescription>Category-wise market distribution</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <PieChart className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Market share visualization</p>
                  </div>
                </div>
              </CardContent>
            </Card>
        </TabsContent>

        {/* Demand Forecasting Tab */}
        <TabsContent value="demand" className="space-y-6">
          {/* Forecast Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Forecasts</p>
                    <p className="text-2xl font-bold">{demandForecastMetrics.totalForecasts}</p>
                  </div>
                  <Brain className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Confidence</p>
                    <p className="text-2xl font-bold">{(demandForecastMetrics.avgConfidence * 100).toFixed(1)}%</p>
                  </div>
                  <Target className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Accuracy</p>
                    <p className="text-2xl font-bold">{demandForecastMetrics.accuracy}%</p>
                  </div>
                  <Activity className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">High Risk Items</p>
                    <p className="text-2xl font-bold text-red-600">{demandForecastMetrics.highRiskItems}</p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Demand Forecast Table */}
          <Card>
            <CardHeader>
              <CardTitle>Demand Forecast Details</CardTitle>
              <CardDescription>AI-powered demand predictions with confidence scores</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Product</th>
                      <th className="text-left p-2">Vendor</th>
                      <th className="text-left p-2">Location</th>
                      <th className="text-left p-2">Predicted</th>
                      <th className="text-left p-2">Actual</th>
                      <th className="text-left p-2">Confidence</th>
                      <th className="text-left p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockData.demandForecast.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="p-2">
                          <div>
                            <p className="font-medium">{item.productName}</p>
                            <p className="text-sm text-gray-600">{item.vendorName}</p>
                          </div>
                        </td>
                        <td className="p-2">
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span>{item.location}</span>
                          </div>
                        </td>
                        <td className="p-2">{item.predictedDemand}</td>
                        <td className="p-2">
                          {item.actualDemand || (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="p-2">
                          <Badge 
                            variant={item.confidence > 0.8 ? 'default' : item.confidence > 0.6 ? 'secondary' : 'destructive'}
                          >
                            {(item.confidence * 100).toFixed(0)}%
                          </Badge>
                        </td>
                        <td className="p-2">
                          <Badge 
                            variant={item.actualDemand ? 'default' : 'secondary'}
                          >
                            {item.actualDemand ? 'Actual' : 'Predicted'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Customer Analytics Tab */}
        <TabsContent value="customers" className="space-y-6">
          {/* Customer Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Customers</p>
                    <p className="text-2xl font-bold">{customerAnalyticsMetrics.totalCustomers}</p>
                  </div>
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Lifetime Value</p>
                    <p className="text-2xl font-bold">₹{Math.round(customerAnalyticsMetrics.avgLifetimeValue)}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">High Churn Risk</p>
                    <p className="text-2xl font-bold text-red-600">{customerAnalyticsMetrics.highChurnRisk}</p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Mobile Users</p>
                    <p className="text-2xl font-bold">{customerAnalyticsMetrics.mobileUsers}</p>
                  </div>
                  <div className="h-8 w-8 text-purple-600 flex items-center justify-center">
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Customer Segments */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Segments</CardTitle>
              <CardDescription>Customer behavior and preferences analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockData.customerAnalytics.map((customer) => (
                  <div key={customer.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="font-semibold">{customer.customerName}</h4>
                        <p className="text-sm text-gray-600">
                          {customer.totalOrders} orders • ₹{customer.totalSpent.toLocaleString()} spent
                        </p>
                      </div>
                      <Badge 
                        variant={customer.churnRisk > 0.3 ? 'destructive' : 'default'}
                      >
                        {customer.churnRisk > 0.3 ? 'High Risk' : 'Low Risk'}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Avg Order Value</p>
                        <p className="font-medium">₹{customer.avgOrderValue}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Location</p>
                        <p className="font-medium">{customer.location}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Device</p>
                        <p className="font-medium">{customer.deviceType}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Preferred Categories</p>
                        <p className="font-medium">{JSON.parse(customer.preferredCategories).join(', ')}</p>
                      </div>
                    </div>
                    <div className="mt-2 pt-2 border-t">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Lifetime Value</span>
                        <span className="font-medium">₹{customer.lifetimeValue.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Last Active</span>
                        <span className="font-medium">{new Date(customer.lastActive).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Competitor Analysis Tab */}
        <TabsContent value="competitors" className="space-y-6">
          {/* Competitor Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Competitors</p>
                    <p className="text-2xl font-bold">{competitorMetrics.totalCompetitors}</p>
                  </div>
                  <Store className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Market Share</p>
                    <p className="text-2xl font-bold">{(competitorMetrics.avgMarketShare * 100).toFixed(1)}%</p>
                  </div>
                  <PieChart className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Top Competitor</p>
                    <p className="text-lg font-bold">{competitorMetrics.topCompetitor.name}</p>
                    <p className="text-sm text-gray-600">{(competitorMetrics.topCompetitor.marketShare * 100).toFixed(1)}%</p>
                  </div>
                  <Trophy className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Price Leader</p>
                    <p className="text-lg font-bold">{competitorMetrics.priceLeader.name}</p>
                    <p className="text-sm text-gray-600">₹{competitorMetrics.priceLeader.pricing.tomatoes}/kg</p>
                  </div>
                  <Tag className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Competitor Analysis Table */}
          <Card>
            <CardHeader>
              <CardTitle>Competitor Intelligence</CardTitle>
              <CardDescription>Comprehensive analysis of market competitors</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Competitor</th>
                      <th className="text-left p-2">Location</th>
                      <th className="text-left p-2">Category</th>
                      <th className="text-left p-2">Market Share</th>
                      <th className="text-left p-2">Rating</th>
                      <th className="text-left p-2">Pricing</th>
                      <th className="text-left p-2">Strengths</th>
                      <th className="text-left p-2">Weaknesses</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockData.competitorAnalysis.map((competitor) => (
                      <tr key={competitor.id} className="border-b">
                        <td className="p-2">
                          <div>
                            <p className="font-medium">{competitor.name}</p>
                            <p className="text-sm text-gray-600">{competitor.location}</p>
                          </div>
                        </td>
                        <td className="p-2">{competitor.category}</td>
                        <td className="p-2">
                          <Badge variant="outline">
                            {(competitor.marketShare * 100).toFixed(1)}%
                          </Badge>
                        </td>
                        <td className="p-2">
                          <div className="flex items-center space-x-1">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <svg
                                  key={i}
                                  className={`w-4 h-4 ${
                                    i < Math.floor(competitor.rating || 0)
                                      ? 'text-yellow-400 fill-current'
                                      : 'text-gray-300'
                                  }`}
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.049 2.927c.3-.321.537-.098.767-.098h2.604c.29 0 .537.098.767.098l2.828-2.828a1 1 0 0 1-1.414 0l-2.828 2.828a1 1 0 0 1-.098.767l-.098-.767H4.045a1 1 0 0 1-.767-.098L2.05 6.05a1 1 0 0 1 .098-.767l.098-.767H6.05a1 1 0 0 1 .767.098l2.828 2.828a1 1 0 0 1 1.414 0l2.828-2.828a1 1 0 0 1 .098-.767l.098-.767H8.05a1 1 0 0 1 .767.098l2.828 2.828a1 1 0 0 1 1.414 0l2.828-2.828a1 1 0 0 1 .098-.767l.098-.767z"/>
                                </svg>
                              ))}
                            </div>
                            <span className="text-sm text-gray-600 ml-1">
                              {(competitor.rating || 0).toFixed(1)}
                            </span>
                          </div>
                        </td>
                        <td className="p-2">
                          <div className="text-sm">
                            <div>Tomatoes: ₹{competitor.pricing.tomatoes}</div>
                            <div>Potatoes: ₹{competitor.pricing.potatoes}</div>
                          </div>
                        </td>
                        <td className="p-2">
                          <div className="space-y-1">
                            {JSON.parse(competitor.strengths).map((strength, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {strength}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="p-2">
                          <div className="space-y-1">
                            {JSON.parse(competitor.weaknesses).map((weakness, index) => (
                              <Badge key={index} variant="destructive" className="text-xs">
                                {weakness}
                              </Badge>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Market Trends Tab */}
        <TabsContent value="market" className="space-y-6">
          {/* Market Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Markets</p>
                    <p className="text-2xl font-bold">{marketTrendsMetrics.totalMarkets}</p>
                  </div>
                  <Globe className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Demand</p>
                    <p className="text-2xl font-bold">{Math.round(marketTrendsMetrics.avgDemand)}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">High Seasonality</p>
                    <p className="text-2xl font-bold text-orange-600">{marketTrendsMetrics.highSeasonality}</p>
                  </div>
                  <Calendar className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Economic Impact</p>
                    <p className="text-2xl font-bold text-red-600">{marketTrendsMetrics.economicImpact}</p>
                  </div>
                  <Activity className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Market Trends Table */}
          <Card>
            <CardHeader>
              <CardTitle>Market Intelligence</CardTitle>
              <CardDescription>Real-time market trends and economic indicators</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">City</th>
                      <th className="text-left p-2">Category</th>
                      <th className="text-left p-2">Demand</th>
                      <th className="text-left p-2">Supply</th>
                      <th className="text-left p-2">Price</th>
                      <th className="text-left p-2">Competition</th>
                      <th className="text-left p-2">Seasonality</th>
                      <th className="text-left p-2">Economic</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockData.marketTrends.map((trend) => (
                      <tr key={trend.id} className="border-b">
                        <td className="p-2">
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span>{trend.city}</span>
                          </div>
                        </td>
                        <td className="p-2">{trend.category}</td>
                        <td className="p-2">
                          <Badge variant={trend.demand > trend.supply ? 'default' : 'secondary'}>
                            {trend.demand}
                          </Badge>
                        </td>
                        <td className="p-2">{trend.supply}</td>
                        <td className="p-2">₹{trend.averagePrice}</td>
                        <td className="p-2">
                          <Badge 
                            variant={trend.competition > 0.8 ? 'destructive' : 'default'}
                          >
                            {(trend.competition * 100).toFixed(0)}%
                          </Badge>
                        </td>
                        <td className="p-2">
                          <Badge 
                            variant={trend.seasonality > 1.1 ? 'default' : 'secondary'}
                          >
                            {trend.seasonality.toFixed(2)}
                          </Badge>
                        </td>
                        <td className="p-2">
                          <Badge 
                            variant={trend.economicIndex > 0.9 ? 'default' : 'destructive'}
                          >
                            {trend.economicIndex.toFixed(2)}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Price Optimization Tab */}
        <TabsContent value="pricing" className="space-y-6">
          {/* Pricing Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Optimizations</p>
                    <p className="text-2xl font-bold">{mockData.priceOptimization.length}</p>
                  </div>
                  <Brain className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Confidence</p>
                    <p className="text-2xl font-bold">
                      {(mockData.priceOptimization.reduce((sum, item) => sum + item.confidence, 0) / mockData.priceOptimization.length * 100).toFixed(1)}%
                    </p>
                  </div>
                  <Target className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Potential Revenue</p>
                    <p className="text-2xl font-bold">₹{mockData.priceOptimization.reduce((sum, item) => sum + item.expectedRevenue, 0).toLocaleString()}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Price Elasticity</p>
                    <p className="text-2xl font-bold">
                      {(mockData.priceOptimization.reduce((sum, item) => sum + Math.abs(item.elasticity), 0) / mockData.priceOptimization.length).toFixed(2)}
                    </p>
                  </div>
                  <Activity className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Price Optimization Table */}
          <Card>
            <CardHeader>
              <CardTitle>AI-Powered Price Optimization</CardTitle>
              <CardDescription>Machine learning recommendations for optimal pricing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Product</th>
                      <th className="text-left p-2">Current Price</th>
                      <th className="text-left p-2">Suggested Price</th>
                      <th className="text-left p-2">Optimal Price</th>
                      <th className="text-left p-2">Elasticity</th>
                      <th className="text-left p-2">Expected Revenue</th>
                      <th className="text-left p-2">Confidence</th>
                      <th className="text-left p-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockData.priceOptimization.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="p-2">
                          <div>
                            <p className="font-medium">{item.productName}</p>
                            <p className="text-sm text-gray-600">{item.vendorName}</p>
                          </div>
                        </td>
                        <td className="p-2">₹{item.currentPrice}</td>
                        <td className="p-2">₹{item.suggestedPrice}</td>
                        <td className="p-2">₹{item.optimalPrice}</td>
                        <td className="p-2">
                          <Badge 
                            variant={Math.abs(item.elasticity) > 1 ? 'destructive' : 'default'}
                          >
                            {item.elasticity.toFixed(2)}
                          </Badge>
                        </td>
                        <td className="p-2">₹{item.expectedRevenue.toLocaleString()}</td>
                        <td className="p-2">
                          <Badge 
                            variant={item.confidence > 0.8 ? 'default' : 'secondary'}
                          >
                            {(item.confidence * 100).toFixed(0)}%
                          </Badge>
                        </td>
                        <td className="p-2">
                          <Button size="sm" variant="outline">
                            Apply
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Location Insights Tab */}
        <TabsContent value="locations" className="space-y-6">
          {/* Location Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Locations</p>
                    <p className="text-2xl font-bold">{mockData.locationInsights.length}</p>
                  </div>
                  <MapPin className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">High Potential</p>
                    <p className="text-2xl font-bold text-green-600">
                      {mockData.locationInsights.filter(loc => loc.marketPotential > 0.8).length}
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">High Competition</p>
                    <p className="text-2xl font-bold text-red-600">
                      {mockData.locationInsights.filter(loc => loc.competition > 0.8).length}
                    </p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Demand Score</p>
                    <p className="text-2xl font-bold">
                      {(mockData.locationInsights.reduce((sum, loc) => sum + loc.demandScore, 0) / mockData.locationInsights.length).toFixed(2)}
                    </p>
                  </div>
                  <Activity className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Location Insights Table */}
          <Card>
            <CardHeader>
              <CardTitle>Location Intelligence</CardTitle>
              <CardDescription>Strategic location analysis and recommendations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">City</th>
                      <th className="text-left p-2">Area</th>
                      <th className="text-left p-2">Population</th>
                      <th className="text-left p-2">Income Level</th>
                      <th className="text-left p-2">Competition</th>
                      <th className="text-left p-2">Demand Score</th>
                      <th className="text-left p-2">Potential</th>
                      <th className="text-left p-2">Recommendations</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockData.locationInsights.map((location) => (
                      <tr key={location.id} className="border-b">
                        <td className="p-2">
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span>{location.city}</span>
                          </div>
                        </td>
                        <td className="p-2">{location.area}</td>
                        <td className="p-2">{location.population.toLocaleString()}</td>
                        <td className="p-2">
                          <Badge 
                            variant={
                              location.incomeLevel === 'very_high' ? 'default' : 
                              location.incomeLevel === 'high' ? 'secondary' : 
                              'outline'
                            }
                          >
                            {location.incomeLevel.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="p-2">
                          <Badge 
                            variant={location.competition > 0.8 ? 'destructive' : 'default'}
                          >
                            {(location.competition * 100).toFixed(0)}%
                          </Badge>
                        </td>
                        <td className="p-2">
                          <Badge 
                            variant={location.demandScore > 0.8 ? 'default' : 'secondary'}
                          >
                            {(location.demandScore * 100).toFixed(0)}%
                          </Badge>
                        </td>
                        <td className="p-2">
                          <Badge 
                            variant={location.marketPotential > 0.8 ? 'default' : 'secondary'}
                          >
                            {(location.marketPotential * 100).toFixed(0)}%
                          </Badge>
                        </td>
                        <td className="p-2 max-w-xs">
                          <p className="text-xs text-gray-600 truncate">
                            {location.recommendations}
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}