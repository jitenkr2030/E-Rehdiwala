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
  IndianRupee, 
  Calculator, 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  TrendingUp,
  Calendar,
  CreditCard,
  Percent,
  DollarSign
} from 'lucide-react'

interface LoanApplication {
  id: string
  amount: number
  interestRate: number
  tenureMonths: number
  emiAmount: number
  purpose: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'DISBURSED' | 'ACTIVE' | 'COMPLETED' | 'DEFAULTED'
  applicationDate: string
  approvedDate?: string
  disbursedDate?: string
  nextDueDate?: string
  remainingAmount: number
  paidAmount: number
}

interface LoanProduct {
  id: string
  name: string
  minAmount: number
  maxAmount: number
  interestRate: number
  minTenure: number
  maxTenure: number
  description: string
  eligibility: string[]
  documents: string[]
}

const loanProducts: LoanProduct[] = [
  {
    id: 'working-capital',
    name: 'Working Capital Loan',
    minAmount: 5000,
    maxAmount: 50000,
    interestRate: 12,
    minTenure: 6,
    maxTenure: 24,
    description: 'For daily business operations and inventory purchase',
    eligibility: [
      'Minimum 6 months in business',
      'Monthly revenue of ₹15,000+',
      'Active E-Rehdiwala vendor'
    ],
    documents: [
      'Business registration proof',
      '6 months bank statements',
      'PAN card and Aadhaar card',
      'Business address proof'
    ]
  },
  {
    id: 'equipment',
    name: 'Equipment Purchase Loan',
    minAmount: 10000,
    maxAmount: 100000,
    interestRate: 14,
    minTenure: 12,
    maxTenure: 36,
    description: 'For purchasing carts, equipment, or vehicles',
    eligibility: [
      'Minimum 1 year in business',
      'Good credit history',
      'Valid business registration'
    ],
    documents: [
      'Equipment quotation',
      '1 year bank statements',
      'PAN card and Aadhaar card',
      'Business registration proof'
    ]
  },
  {
    id: 'emergency',
    name: 'Emergency Loan',
    minAmount: 2000,
    maxAmount: 20000,
    interestRate: 18,
    minTenure: 3,
    maxTenure: 12,
    description: 'Quick approval for urgent business needs',
    eligibility: [
      'Minimum 3 months in business',
      'Active vendor with good ratings',
      'No previous loan defaults'
    ],
    documents: [
      'PAN card and Aadhaar card',
      '3 months business proof',
      'Bank account details',
      'Emergency reason documentation'
    ]
  }
]

export default function MicroLoans() {
  const [applications, setApplications] = useState<LoanApplication[]>([])
  const [selectedProduct, setSelectedProduct] = useState<LoanProduct | null>(null)
  const [showApplicationDialog, setShowApplicationDialog] = useState(false)
  const [showCalculatorDialog, setShowCalculatorDialog] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Form state
  const [formData, setFormData] = useState({
    amount: '',
    tenureMonths: '',
    purpose: '',
    productId: ''
  })

  // Calculator state
  const [calcAmount, setCalcAmount] = useState('10000')
  const [calcTenure, setCalcTenure] = useState('12')
  const [calcInterest, setCalcInterest] = useState('12')

  useEffect(() => {
    // Mock loan applications
    const mockApplications: LoanApplication[] = [
      {
        id: '1',
        amount: 25000,
        interestRate: 12,
        tenureMonths: 12,
        emiAmount: 2224,
        purpose: 'Purchase new cart and equipment',
        status: 'ACTIVE',
        applicationDate: '2024-01-15',
        approvedDate: '2024-01-18',
        disbursedDate: '2024-01-20',
        nextDueDate: '2024-02-05',
        remainingAmount: 18000,
        paidAmount: 7000
      },
      {
        id: '2',
        amount: 10000,
        interestRate: 18,
        tenureMonths: 6,
        emiAmount: 1826,
        purpose: 'Working capital for inventory',
        status: 'COMPLETED',
        applicationDate: '2023-10-01',
        approvedDate: '2023-10-03',
        disbursedDate: '2023-10-05',
        nextDueDate: null,
        remainingAmount: 0,
        paidAmount: 10000
      }
    ]
    setApplications(mockApplications)
  }, [])

  // Calculate EMI
  const calculateEMI = (principal: number, rate: number, tenure: number): number => {
    const monthlyRate = rate / 12 / 100
    const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, tenure) / (Math.pow(1 + monthlyRate, tenure) - 1)
    return Math.round(emi)
  }

  // Calculate total interest
  const calculateTotalInterest = (principal: number, rate: number, tenure: number): number => {
    const emi = calculateEMI(principal, rate, tenure)
    return Math.round(emi * tenure - principal)
  }

  // Handle loan application
  const handleApplyForLoan = async () => {
    if (!selectedProduct || !formData.amount || !formData.tenureMonths || !formData.purpose) {
      setError('Please fill all required fields')
      return
    }

    const amount = parseFloat(formData.amount)
    const tenure = parseInt(formData.tenureMonths)

    if (amount < selectedProduct.minAmount || amount > selectedProduct.maxAmount) {
      setError(`Amount must be between ₹${selectedProduct.minAmount} and ₹${selectedProduct.maxAmount}`)
      return
    }

    if (tenure < selectedProduct.minTenure || tenure > selectedProduct.maxTenure) {
      setError(`Tenure must be between ${selectedProduct.minTenure} and ${selectedProduct.maxTenure} months`)
      return
    }

    setLoading(true)
    setError('')

    try {
      const emiAmount = calculateEMI(amount, selectedProduct.interestRate, tenure)
      
      // Mock API call
      const newApplication: LoanApplication = {
        id: Date.now().toString(),
        amount,
        interestRate: selectedProduct.interestRate,
        tenureMonths: tenure,
        emiAmount,
        purpose: formData.purpose,
        status: 'PENDING',
        applicationDate: new Date().toISOString(),
        remainingAmount: amount,
        paidAmount: 0
      }

      setApplications(prev => [newApplication, ...prev])
      setShowApplicationDialog(false)
      setFormData({ amount: '', tenureMonths: '', purpose: '', productId: '' })
      setSelectedProduct(null)

    } catch (error) {
      console.error('Error applying for loan:', error)
      setError('Failed to submit application. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'APPROVED': return 'bg-blue-100 text-blue-800'
      case 'REJECTED': return 'bg-red-100 text-red-800'
      case 'DISBURSED': return 'bg-purple-100 text-purple-800'
      case 'ACTIVE': return 'bg-green-100 text-green-800'
      case 'COMPLETED': return 'bg-gray-100 text-gray-800'
      case 'DEFAULTED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <Clock className="w-4 h-4" />
      case 'APPROVED': return <CheckCircle className="w-4 h-4" />
      case 'REJECTED': return <AlertCircle className="w-4 h-4" />
      case 'DISBURSED': return <DollarSign className="w-4 h-4" />
      case 'ACTIVE': return <TrendingUp className="w-4 h-4" />
      case 'COMPLETED': return <CheckCircle className="w-4 h-4" />
      case 'DEFAULTED': return <AlertCircle className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  const calculatedEMI = calcAmount && calcTenure && calcInterest 
    ? calculateEMI(parseFloat(calcAmount), parseFloat(calcInterest), parseInt(calcTenure))
    : 0

  const totalInterest = calcAmount && calcTenure && calcInterest
    ? calculateTotalInterest(parseFloat(calcAmount), parseFloat(calcInterest), parseInt(calcTenure))
    : 0

  const totalPayment = calculatedEMI * parseInt(calcTenure) + totalInterest

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Micro-Loans</h1>
          <p className="text-gray-600">Quick and easy financing for your business needs</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={showCalculatorDialog} onOpenChange={setShowCalculatorDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Calculator className="w-4 h-4 mr-2" />
                EMI Calculator
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>EMI Calculator</DialogTitle>
                <DialogDescription>
                  Calculate your monthly EMI and total interest
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="calc-amount">Loan Amount (₹)</Label>
                    <Input
                      id="calc-amount"
                      type="number"
                      value={calcAmount}
                      onChange={(e) => setCalcAmount(e.target.value)}
                      placeholder="10000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="calc-tenure">Tenure (Months)</Label>
                    <Input
                      id="calc-tenure"
                      type="number"
                      value={calcTenure}
                      onChange={(e) => setCalcTenure(e.target.value)}
                      placeholder="12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="calc-interest">Interest Rate (%)</Label>
                    <Input
                      id="calc-interest"
                      type="number"
                      step="0.1"
                      value={calcInterest}
                      onChange={(e) => setCalcInterest(e.target.value)}
                      placeholder="12"
                    />
                  </div>
                </div>
                
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="font-semibold mb-4">Calculation Results</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Monthly EMI:</span>
                      <span className="font-bold">₹{calculatedEMI.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Interest:</span>
                      <span className="font-bold">₹{totalInterest.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Payment:</span>
                      <span className="font-bold">₹{totalPayment.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showApplicationDialog} onOpenChange={setShowApplicationDialog}>
            <DialogTrigger asChild>
              <Button>
                <CreditCard className="w-4 h-4 mr-2" />
                Apply for Loan
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Apply for Micro-Loan</DialogTitle>
                <DialogDescription>
                  Choose a loan product and fill in your details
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
                  <div>
                    <Label htmlFor="product">Select Loan Product</Label>
                    <Select value={formData.productId} onValueChange={(value) => {
                      const product = loanProducts.find(p => p.id === value)
                      setSelectedProduct(product || null)
                      setFormData(prev => ({ ...prev, productId: value }))
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a loan product" />
                      </SelectTrigger>
                      <SelectContent>
                        {loanProducts.map((product) => (
                          <SelectItem key={product.id} value={product.id}>
                            <div>
                              <div className="font-medium">{product.name}</div>
                              <div className="text-sm text-gray-500">
                                ₹{product.minAmount.toLocaleString('en-IN')} - ₹{product.maxAmount.toLocaleString('en-IN')} @ {product.interestRate}%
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
                      <p className="text-sm text-gray-600 mb-2">{selectedProduct.description}</p>
                      <div className="text-sm">
                        <p><strong>Amount:</strong> ₹{selectedProduct.minAmount.toLocaleString('en-IN')} - ₹{selectedProduct.maxAmount.toLocaleString('en-IN')}</p>
                        <p><strong>Tenure:</strong> {selectedProduct.minTenure} - {selectedProduct.maxTenure} months</p>
                        <p><strong>Interest Rate:</strong> {selectedProduct.interestRate}% per annum</p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="amount">Loan Amount (₹)</Label>
                      <Input
                        id="amount"
                        type="number"
                        value={formData.amount}
                        onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                        placeholder="10000"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tenure">Tenure (Months)</Label>
                      <Input
                        id="tenure"
                        type="number"
                        value={formData.tenureMonths}
                        onChange={(e) => setFormData(prev => ({ ...prev, tenureMonths: e.target.value }))}
                        placeholder="12"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="purpose">Loan Purpose</Label>
                    <Textarea
                      id="purpose"
                      value={formData.purpose}
                      onChange={(e) => setFormData(prev => ({ ...prev, purpose: e.target.value }))}
                      placeholder="Describe how you plan to use this loan..."
                      rows={3}
                    />
                  </div>

                  {selectedProduct && formData.amount && formData.tenureMonths && (
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="font-medium mb-2">Estimated EMI</h4>
                      <p className="text-2xl font-bold text-green-700">
                        ₹{calculateEMI(
                          parseFloat(formData.amount),
                          selectedProduct.interestRate,
                          parseInt(formData.tenureMonths)
                        ).toLocaleString('en-IN')} / month
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowApplicationDialog(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleApplyForLoan}
                    disabled={loading || !selectedProduct}
                  >
                    {loading ? 'Submitting...' : 'Submit Application'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Loan Products */}
      <Card>
        <CardHeader>
          <CardTitle>Available Loan Products</CardTitle>
          <CardDescription>
            Choose the right loan product for your business needs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loanProducts.map((product) => (
              <Card key={product.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                  <CardDescription>{product.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Interest Rate:</span>
                    <Badge variant="outline">{product.interestRate}% p.a.</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Loan Amount:</span>
                    <span className="text-sm font-medium">
                      ₹{product.minAmount.toLocaleString('en-IN')} - ₹{product.maxAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Tenure:</span>
                    <span className="text-sm font-medium">
                      {product.minTenure} - {product.maxTenure} months
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Eligibility:</p>
                    <ul className="text-xs text-gray-600 space-y-1">
                      {product.eligibility.map((eligibility, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-green-500 mr-1">✓</span>
                          {eligibility}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button 
                    className="w-full" 
                    onClick={() => {
                      setSelectedProduct(product)
                      setFormData(prev => ({ ...prev, productId: product.id }))
                      setShowApplicationDialog(true)
                    }}
                  >
                    Apply Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* My Applications */}
      <Card>
        <CardHeader>
          <CardTitle>My Loan Applications</CardTitle>
          <CardDescription>
            Track the status of your loan applications
          </CardDescription>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No loan applications yet</h3>
              <p className="text-gray-600 mb-4">Apply for a loan to get started</p>
              <Button onClick={() => setShowApplicationDialog(true)}>
                Apply for Loan
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((application) => (
                <Card key={application.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-lg">Loan #{application.id.slice(-6)}</h4>
                        <p className="text-sm text-gray-600">Applied on {new Date(application.applicationDate).toLocaleDateString()}</p>
                        <p className="text-sm text-gray-600">Purpose: {application.purpose}</p>
                      </div>
                      <Badge className={getStatusColor(application.status)}>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(application.status)}
                          <span className="capitalize">{application.status}</span>
                        </div>
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Loan Amount</p>
                        <p className="font-medium">₹{application.amount.toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Interest Rate</p>
                        <p className="font-medium">{application.interestRate}% p.a.</p>
                      </div>
                      <div>
                        <p className="text-gray-600">EMI</p>
                        <p className="font-medium">₹{application.emiAmount.toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Tenure</p>
                        <p className="font-medium">{application.tenureMonths} months</p>
                      </div>
                    </div>

                    {application.status === 'ACTIVE' && (
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium">Repayment Progress</span>
                          <span className="text-sm text-gray-600">
                            ₹{application.paidAmount.toLocaleString('en-IN')} / ₹{application.amount.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full" 
                            style={{ width: `${(application.paidAmount / application.amount) * 100}%` }}
                          />
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-gray-600">Next Due:</span>
                          <span className="text-xs font-medium">
                            {application.nextDueDate ? new Date(application.nextDueDate).toLocaleDateString() : 'N/A'}
                          </span>
                        </div>
                      </div>
                    )}

                    {application.status === 'COMPLETED' && (
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex items-center space-x-2 text-green-600">
                          <CheckCircle className="w-4 h-4" />
                          <span className="text-sm font-medium">Loan fully repaid on {new Date(application.applicationDate).toLocaleDateString()}</span>
                        </div>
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
          <CardTitle>Loan Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">₹{applications.reduce((sum, app) => sum + app.amount, 0).toLocaleString('en-IN')}</div>
              <p className="text-sm text-gray-600">Total Disbursed</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{applications.filter(app => app.status === 'ACTIVE').length}</div>
              <p className="text-sm text-gray-600">Active Loans</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{applications.filter(app => app.status === 'COMPLETED').length}</div>
              <p className="text-sm text-gray-600">Completed Loans</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">12%</div>
              <p className="text-sm text-gray-600">Average Interest Rate</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}