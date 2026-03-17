'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Shield, 
  Heart, 
  ShoppingCart, 
  Package, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  FileText, 
  Phone, 
  Calendar,
  TrendingUp,
  Activity,
  DollarSign,
  Truck
} from 'lucide-react'

interface InsurancePolicy {
  id: string
  vendorId: string
  policyType: 'CART' | 'INVENTORY' | 'HEALTH' | 'LIABILITY' | 'COMPREHENSIVE'
  provider: string
  premiumAmount: number
  coverageAmount: number
  startDate: string
  endDate: string
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'SUSPENDED'
  nextPremiumDate?: string
}

interface InsuranceClaim {
  id: string
  policyId: string
  vendorId: string
  claimType: string
  amount: number
  description: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PROCESSING' | 'COMPLETED'
  filedDate: string
  resolvedDate?: string
}

interface InsuranceProduct {
  id: string
  name: string
  type: 'CART' | 'INVENTORY' | 'HEALTH' | 'LIABILITY' | 'COMPREHENSIVE'
  provider: string
  premiumAmount: number
  coverageAmount: number
  description: string
  features: string[]
  exclusions: string[]
  documents: string[]
}

const insuranceProducts: InsuranceProduct[] = [
  {
    id: 'cart-basic',
    name: 'Cart Protection - Basic',
    type: 'CART',
    provider: 'E-Rehdiwala Insurance',
    premiumAmount: 150,
    coverageAmount: 15000,
    description: 'Basic protection for your vending cart against theft and damage',
    features: [
      'Theft protection',
      'Fire damage',
      'Natural disasters',
      '24/7 support'
    ],
    exclusions: [
      'Wear and tear',
      'Intentional damage',
      'Unattended cart for more than 2 hours'
    ],
    documents: [
      'Cart photograph',
      'Purchase receipt',
      'Identity proof'
    ]
  },
  {
    id: 'cart-premium',
    name: 'Cart Protection - Premium',
    type: 'CART',
    provider: 'E-Rehdiwala Insurance',
    premiumAmount: 300,
    coverageAmount: 50000,
    description: 'Comprehensive protection with additional benefits',
    features: [
      'Theft protection',
      'Fire and water damage',
      'Natural disasters',
      'Accidental damage',
      'Business interruption cover',
      'Legal assistance'
    ],
    exclusions: [
      'Wear and tear',
      'Intentional damage',
      'Operating without proper license'
    ],
    documents: [
      'Cart photograph',
      'Purchase receipt',
      'Business license',
      'Identity proof'
    ]
  },
  {
    id: 'inventory-basic',
    name: 'Inventory Protection - Basic',
    type: 'INVENTORY',
    provider: 'SecureVendor Insurance',
    premiumAmount: 200,
    coverageAmount: 25000,
    description: 'Protection for your daily inventory against loss and damage',
    features: [
      'Fire damage',
      'Theft protection',
      'Water damage',
      'Spoilage cover'
    ],
    exclusions: [
      'Market fluctuations',
      'Poor storage practices',
      'Expired products'
    ],
    documents: [
      'Inventory list',
      'Storage photos',
      'Purchase invoices'
    ]
  },
  {
    id: 'health-basic',
    name: 'Health Insurance - Basic',
    type: 'HEALTH',
    provider: 'HealthFirst Insurance',
    premiumAmount: 500,
    coverageAmount: 200000,
    description: 'Essential health coverage for vendors and their families',
    features: [
      'Hospitalization cover',
      'Day care procedures',
      'Ambulance services',
      'Pre and post hospitalization'
    ],
    exclusions: [
      'Pre-existing diseases (first year)',
      'Cosmetic procedures',
      'Self-inflicted injuries'
    ],
    documents: [
      'Age proof',
      'Identity proof',
      'Address proof',
      'Medical history'
    ]
  },
  {
    id: 'liability-basic',
    name: 'Liability Insurance - Basic',
    type: 'LIABILITY',
    provider: 'SecureVendor Insurance',
    premiumAmount: 300,
    coverageAmount: 1000000,
    description: 'Third-party liability protection for your business',
    features: [
      'Customer injury protection',
      'Property damage cover',
      'Product liability',
      'Legal defense costs'
    ],
    exclusions: [
      'Employee injuries',
      'Professional negligence',
      'Contractual liabilities'
    ],
    documents: [
      'Business registration',
      'GST registration',
      'Identity proof'
    ]
  },
  {
    id: 'comprehensive',
    name: 'Comprehensive Business Insurance',
    type: 'COMPREHENSIVE',
    provider: 'AllSecure Insurance',
    premiumAmount: 1000,
    coverageAmount: 5000000,
    description: 'Complete business protection with all covers included',
    features: [
      'Cart and equipment protection',
      'Inventory cover',
      'Health insurance for family',
      'Liability protection',
      'Business interruption',
      'Legal assistance'
    ],
    exclusions: [
      'Intentional illegal acts',
      'War and nuclear risks',
      'Non-disclosed pre-existing conditions'
    ],
    documents: [
      'Business registration',
      'Financial statements',
      'Identity proof',
      'Address proof',
      'GST registration'
    ]
  }
]

export default function InsuranceIntegration() {
  const [policies, setPolicies] = useState<InsurancePolicy[]>([])
  const [claims, setClaims] = useState<InsuranceClaim[]>([])
  const [selectedProduct, setSelectedProduct] = useState<InsuranceProduct | null>(null)
  const [showPolicyDialog, setShowPolicyDialog] = useState(false)
  const [showClaimDialog, setShowClaimDialog] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Form state
  const [policyForm, setPolicyForm] = useState({
    productId: '',
    startDate: '',
    endDate: ''
  })

  const [claimForm, setClaimForm] = useState({
    policyId: '',
    claimType: '',
    amount: '',
    description: '',
    incidentDate: ''
  })

  useEffect(() => {
    // Mock insurance policies
    const mockPolicies: InsurancePolicy[] = [
      {
        id: '1',
        vendorId: '1',
        policyType: 'CART',
        provider: 'E-Rehdiwala Insurance',
        premiumAmount: 300,
        coverageAmount: 50000,
        startDate: '2024-01-01',
        endDate: '2025-01-01',
        status: 'ACTIVE',
        nextPremiumDate: '2024-02-01'
      },
      {
        id: '2',
        vendorId: '1',
        policyType: 'HEALTH',
        provider: 'HealthFirst Insurance',
        premiumAmount: 500,
        coverageAmount: 200000,
        startDate: '2024-01-15',
        endDate: '2025-01-15',
        status: 'ACTIVE',
        nextPremiumDate: '2024-02-15'
      }
    ]
    setPolicies(mockPolicies)

    // Mock insurance claims
    const mockClaims: InsuranceClaim[] = [
      {
        id: '1',
        policyId: '1',
        vendorId: '1',
        claimType: 'Cart Damage',
        amount: 5000,
        description: 'Cart damaged during heavy rain and wind',
        status: 'APPROVED',
        filedDate: '2024-01-20',
        resolvedDate: '2024-01-25'
      }
    ]
    setClaims(mockClaims)
  }, [])

  // Handle policy purchase
  const handlePurchasePolicy = async () => {
    if (!selectedProduct || !policyForm.startDate || !policyForm.endDate) {
      setError('Please fill all required fields')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Mock API call
      const newPolicy: InsurancePolicy = {
        id: Date.now().toString(),
        vendorId: '1', // Would get from auth
        policyType: selectedProduct.type,
        provider: selectedProduct.provider,
        premiumAmount: selectedProduct.premiumAmount,
        coverageAmount: selectedProduct.coverageAmount,
        startDate: policyForm.startDate,
        endDate: policyForm.endDate,
        status: 'ACTIVE',
        nextPremiumDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }

      setPolicies(prev => [newPolicy, ...prev])
      setShowPolicyDialog(false)
      setPolicyForm({ productId: '', startDate: '', endDate: '' })
      setSelectedProduct(null)

    } catch (error) {
      console.error('Error purchasing policy:', error)
      setError('Failed to purchase policy. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Handle claim filing
  const handleFileClaim = async () => {
    if (!claimForm.policyId || !claimForm.claimType || !claimForm.amount || !claimForm.description) {
      setError('Please fill all required fields')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Mock API call
      const newClaim: InsuranceClaim = {
        id: Date.now().toString(),
        policyId: claimForm.policyId,
        vendorId: '1', // Would get from auth
        claimType: claimForm.claimType,
        amount: parseFloat(claimForm.amount),
        description: claimForm.description,
        status: 'PENDING',
        filedDate: new Date().toISOString()
      }

      setClaims(prev => [newClaim, ...prev])
      setShowClaimDialog(false)
      setClaimForm({ policyId: '', claimType: '', amount: '', description: '', incidentDate: '' })

    } catch (error) {
      console.error('Error filing claim:', error)
      setError('Failed to file claim. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Get policy type icon
  const getPolicyTypeIcon = (type: string) => {
    switch (type) {
      case 'CART': return <ShoppingCart className="w-4 h-4" />
      case 'INVENTORY': return <Package className="w-4 h-4" />
      case 'HEALTH': return <Heart className="w-4 h-4" />
      case 'LIABILITY': return <Shield className="w-4 h-4" />
      case 'COMPREHENSIVE': return <Activity className="w-4 h-4" />
      default: return <Shield className="w-4 h-4" />
    }
  }

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800'
      case 'EXPIRED': return 'bg-red-100 text-red-800'
      case 'CANCELLED': return 'bg-gray-100 text-gray-800'
      case 'SUSPENDED': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Get claim status color
  const getClaimStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'APPROVED': return 'bg-blue-100 text-blue-800'
      case 'REJECTED': return 'bg-red-100 text-red-800'
      case 'PROCESSING': return 'bg-purple-100 text-purple-800'
      case 'COMPLETED': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Insurance Protection</h1>
          <p className="text-gray-600">Comprehensive insurance coverage for your business and personal needs</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={showClaimDialog} onOpenChange={setShowClaimDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <FileText className="w-4 h-4 mr-2" />
                File Claim
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>File Insurance Claim</DialogTitle>
                <DialogDescription>
                  Submit a claim for your insured items or incidents
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="policy">Select Policy</Label>
                    <Select value={claimForm.policyId} onValueChange={(value) => setClaimForm(prev => ({ ...prev, policyId: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose your insurance policy" />
                      </SelectTrigger>
                      <SelectContent>
                        {policies.map((policy) => (
                          <SelectItem key={policy.id} value={policy.id}>
                            <div className="flex items-center space-x-2">
                              {getPolicyTypeIcon(policy.policyType)}
                              <div>
                                <div className="font-medium">{policy.provider}</div>
                                <div className="text-sm text-gray-500">
                                  {policy.policyType} - ₹{policy.coverageAmount.toLocaleString('en-IN')}
                                </div>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="claimType">Claim Type</Label>
                    <Input
                      id="claimType"
                      value={claimForm.claimType}
                      onChange={(e) => setClaimForm(prev => ({ ...prev, claimType: e.target.value }))}
                      placeholder="e.g., Cart Damage, Theft, Fire Damage"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="amount">Claim Amount (₹)</Label>
                      <Input
                        id="amount"
                        type="number"
                        value={claimForm.amount}
                        onChange={(e) => setClaimForm(prev => ({ ...prev, amount: e.target.value }))}
                        placeholder="5000"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="incidentDate">Incident Date</Label>
                      <Input
                        id="incidentDate"
                        type="date"
                        value={claimForm.incidentDate}
                        onChange={(e) => setClaimForm(prev => ({ ...prev, incidentDate: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={claimForm.description}
                      onChange={(e) => setClaimForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe what happened and when..."
                      rows={4}
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowClaimDialog(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleFileClaim}
                    disabled={loading || !claimForm.policyId}
                  >
                    {loading ? 'Submitting...' : 'Submit Claim'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showPolicyDialog} onOpenChange={setShowPolicyDialog}>
            <DialogTrigger asChild>
              <Button>
                <Shield className="w-4 h-4 mr-2" />
                Buy Insurance
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Purchase Insurance Policy</DialogTitle>
                <DialogDescription>
                  Choose the right insurance coverage for your needs
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="product">Select Insurance Product</Label>
                    <Select value={policyForm.productId} onValueChange={(value) => {
                      const product = insuranceProducts.find(p => p.id === value)
                      setSelectedProduct(product || null)
                      setPolicyForm(prev => ({ ...prev, productId: value }))
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose an insurance product" />
                      </SelectTrigger>
                      <SelectContent>
                        {insuranceProducts.map((product) => (
                          <SelectItem key={product.id} value={product.id}>
                            <div className="p-2">
                              <div className="font-medium">{product.name}</div>
                              <div className="text-sm text-gray-500">{product.provider}</div>
                              <div className="flex items-center space-x-4 mt-1">
                                <span className="text-sm">Premium: ₹{product.premiumAmount}/month</span>
                                <span className="text-sm">Coverage: ₹{product.coverageAmount.toLocaleString('en-IN')}</span>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedProduct && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium mb-2">{selectedProduct.name}</h4>
                      <p className="text-sm text-gray-600 mb-3">{selectedProduct.description}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                        <div>
                          <p className="text-sm font-medium text-green-700">Premium: ₹{selectedProduct.premiumAmount}/month</p>
                          <p className="text-sm font-medium text-blue-700">Coverage: ₹{selectedProduct.coverageAmount.toLocaleString('en-IN')}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium">Provider: {selectedProduct.provider}</p>
                          <p className="text-sm font-medium">Type: {selectedProduct.type}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium">Coverage Includes:</p>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {selectedProduct.features.map((feature, index) => (
                            <li key={index} className="flex items-start">
                              <span className="text-green-500 mr-1">✓</span>
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium text-red-700">Exclusions:</p>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {selectedProduct.exclusions.map((exclusion, index) => (
                            <li key={index} className="flex items-start">
                              <span className="text-red-500 mr-1">✗</span>
                              {exclusion}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium">Required Documents:</p>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {selectedProduct.documents.map((doc, index) => (
                            <li key={index} className="flex items-start">
                              <span className="text-blue-500 mr-1">📄</span>
                              {doc}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="startDate">Policy Start Date</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={policyForm.startDate}
                        onChange={(e) => setPolicyForm(prev => ({ ...prev, startDate: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endDate">Policy End Date</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={policyForm.endDate}
                        onChange={(e) => setPolicyForm(prev => ({ ...prev, endDate: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowPolicyDialog(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handlePurchasePolicy}
                    disabled={loading || !selectedProduct}
                  >
                    {loading ? 'Processing...' : 'Purchase Policy'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Insurance Products */}
      <Card>
        <CardHeader>
          <CardTitle>Available Insurance Products</CardTitle>
          <CardDescription>
            Choose the right insurance coverage for your business and personal needs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="space-y-4">
            <TabsList>
              <TabsTrigger value="all">All Products</TabsTrigger>
              <TabsTrigger value="cart">Cart Protection</TabsTrigger>
              <TabsTrigger value="inventory">Inventory</TabsTrigger>
              <TabsTrigger value="health">Health</TabsTrigger>
              <TabsTrigger value="liability">Liability</TabsTrigger>
              <TabsTrigger value="comprehensive">Comprehensive</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {insuranceProducts.map((product) => (
                  <Card key={product.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center space-x-2">
                        {getPolicyTypeIcon(product.type)}
                        <CardTitle className="text-lg">{product.name}</CardTitle>
                      </div>
                      <CardDescription>{product.provider}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Premium:</span>
                        <span className="font-bold">₹{product.premiumAmount}/month</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Coverage:</span>
                        <span className="font-bold">₹{product.coverageAmount.toLocaleString('en-IN')}</span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mt-2">{product.description}</p>
                      
                      <Button 
                        className="w-full mt-4" 
                        onClick={() => {
                          setSelectedProduct(product)
                          setPolicyForm(prev => ({ ...prev, productId: product.id }))
                          setShowPolicyDialog(true)
                        }}
                      >
                        Get Quote
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="cart">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {insuranceProducts.filter(p => p.type === 'CART').map((product) => (
                  <Card key={product.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center space-x-2">
                        <ShoppingCart className="w-5 h-5 text-blue-600" />
                        <CardTitle>{product.name}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span>Premium:</span>
                          <span className="font-bold">₹{product.premiumAmount}/month</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Coverage:</span>
                          <span className="font-bold">₹{product.coverageAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <Button 
                          className="w-full" 
                          onClick={() => {
                            setSelectedProduct(product)
                            setPolicyForm(prev => ({ ...prev, productId: product.id }))
                            setShowPolicyDialog(true)
                          }}
                        >
                          Get Protected
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

            <TabsContent value="inventory">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {insuranceProducts.filter(p => p.type === 'INVENTORY').map((product) => (
                  <Card key={product.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center space-x-2">
                        <Package className="w-5 h-5 text-green-600" />
                        <CardTitle>{product.name}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span>Premium:</span>
                          <span className="font-bold">₹{product.premiumAmount}/month</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Coverage:</span>
                          <span className="font-bold">₹{product.coverageAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <Button 
                          className="w-full" 
                          onClick={() => {
                            setSelectedProduct(product)
                            setPolicyForm(prev => ({ ...prev, productId: product.id }))
                            setShowPolicyDialog(true)
                          }}
                        >
                          Get Covered
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

            <TabsContent value="health">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {insuranceProducts.filter(p => p.type === 'HEALTH').map((product) => (
                  <Card key={product.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center space-x-2">
                        <Heart className="w-5 h-5 text-red-600" />
                        <CardTitle>{product.name}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span>Premium:</span>
                          <span className="font-bold">₹{product.premiumAmount}/month</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Coverage:</span>
                          <span className="font-bold">₹{product.coverageAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <Button 
                          className="w-full" 
                          onClick={() => {
                            setSelectedProduct(product)
                            setPolicyForm(prev => ({ ...prev, productId: product.id }))
                            setShowPolicyDialog(true)
                          }}
                        >
                          Get Insured
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

            <TabsContent value="liability">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {insuranceProducts.filter(p => p.type === 'LIABILITY').map((product) => (
                  <Card key={product.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center space-x-2">
                        <Shield className="w-5 h-5 text-purple-600" />
                        <CardTitle>{product.name}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span>Premium:</span>
                          <span className="font-bold">₹{product.premiumAmount}/month</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Coverage:</span>
                          <span className="font-bold">₹{product.coverageAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <Button 
                          className="w-full" 
                          onClick={() => {
                            setSelectedProduct(product)
                            setPolicyForm(prev => ({ ...prev, productId: product.id }))
                            setShowPolicyDialog(true)
                          }}
                        >
                          Get Protected
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

            <TabsContent value="comprehensive">
              <div className="max-w-2xl mx-auto">
                {insuranceProducts.filter(p => p.type === 'COMPREHENSIVE').map((product) => (
                  <Card key={product.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center space-x-2">
                        <Activity className="w-5 h-5 text-indigo-600" />
                        <CardTitle>{product.name}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span>Premium:</span>
                          <span className="font-bold">₹{product.premiumAmount}/month</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Coverage:</span>
                          <span className="font-bold">₹{product.coverageAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-4">{product.description}</p>
                        <Button 
                          className="w-full" 
                          onClick={() => {
                            setSelectedProduct(product)
                            setPolicyForm(prev => ({ ...prev, productId: product.id }))
                            setShowPolicyDialog(true)
                          }}
                        >
                          Get Comprehensive Cover
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* My Policies */}
      <Card>
        <CardHeader>
          <CardTitle>My Insurance Policies</CardTitle>
          <CardDescription>
            Manage your active insurance policies and coverage
          </CardDescription>
        </CardHeader>
        <CardContent>
          {policies.length === 0 ? (
            <div className="text-center py-8">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No insurance policies yet</h3>
              <p className="text-gray-600 mb-4">Get protected with our insurance products</p>
              <Button onClick={() => setShowPolicyDialog(true)}>
                Buy Insurance
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {policies.map((policy) => (
                <Card key={policy.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        {getPolicyTypeIcon(policy.policyType)}
                        <div>
                          <h4 className="font-semibold">{policy.provider}</h4>
                          <p className="text-sm text-gray-600">{policy.policyType} Insurance</p>
                        </div>
                      </div>
                      <Badge className={getStatusColor(policy.status)}>
                        {policy.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Premium</p>
                        <p className="font-medium">₹{policy.premiumAmount}/month</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Coverage</p>
                        <p className="font-medium">₹{policy.coverageAmount.toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Start Date</p>
                        <p className="font-medium">{new Date(policy.startDate).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">End Date</p>
                        <p className="font-medium">{new Date(policy.endDate).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {policy.status === 'ACTIVE' && policy.nextPremiumDate && (
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Next Premium Due:</span>
                          <span className="text-sm font-medium">
                            {new Date(policy.nextPremiumDate).toLocaleDateString()}
                          </span>
                        </div>
                        <Button variant="outline" size="sm" className="mt-2">
                          Pay Premium
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Claims */}
      <Card>
        <CardHeader>
          <CardTitle>Insurance Claims</CardTitle>
          <CardDescription>
            Track the status of your insurance claims
          </CardDescription>
        </CardHeader>
        <CardContent>
          {claims.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No claims filed yet</h3>
              <p className="text-gray-600 mb-4">File a claim if you need to use your insurance coverage</p>
              <Button onClick={() => setShowClaimDialog(true)}>
                File Claim
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {claims.map((claim) => (
                <Card key={claim.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-lg">{claim.claimType}</h4>
                        <p className="text-sm text-gray-600">Filed on {new Date(claim.filedDate).toLocaleDateString()}</p>
                        <p className="text-sm text-gray-600">Amount: ₹{claim.amount.toLocaleString('en-IN')}</p>
                      </div>
                      <Badge className={getClaimStatusColor(claim.status)}>
                        {claim.status}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-4">{claim.description}</p>

                    {claim.status === 'COMPLETED' && claim.resolvedDate && (
                      <div className="flex items-center space-x-2 text-green-600">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">
                          Claim resolved on {new Date(claim.resolvedDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}

                    {claim.status === 'PROCESSING' && (
                      <div className="flex items-center space-x-2 text-blue-600">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm font-medium">Claim is under review</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Insurance Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{policies.length}</div>
              <p className="text-sm text-gray-600">Active Policies</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">₹{policies.reduce((sum, policy) => sum + policy.coverageAmount, 0).toLocaleString('en-IN')}</div>
              <p className="text-sm text-gray-600">Total Coverage</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">₹{policies.reduce((sum, policy) => sum + policy.premiumAmount, 0).toLocaleString('en-IN')}</div>
              <p className="text-sm text-gray-600">Monthly Premiums</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{claims.filter(c => c.status === 'COMPLETED').length}</div>
              <p className="text-sm text-gray-600">Claims Settled</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}