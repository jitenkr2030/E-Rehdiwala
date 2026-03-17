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
  ShoppingCart, 
  Store, 
  Users, 
  Package, 
  Truck, 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  TrendingUp,
  DollarSign,
  Building,
  Coffee,
  ChefHat,
  Storefront,
  CreditCard,
  Receipt,
  Send,
  Download,
  Plus,
  Edit,
  Trash2,
  Eye,
  Filter,
  Search
} from 'lucide-react'

interface WholesaleProduct {
  id: string
  vendorId: string
  vendorName: string
  name: string
  description: string
  category: string
  price: number
  minQuantity: number
  unit: string
  available: boolean
  wholesaleOnly: boolean
  image: string
  createdAt: string
}

interface WholesaleOrder {
  id: string
  vendorId: string
  vendorName: string
  buyerId: string
  buyerName: string
  buyerType: string
  orderNumber: string
  items: Array<{
    productId: string
    productName: string
    quantity: number
    unitPrice: number
    totalPrice: number
  }>
  totalAmount: number
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED'
  deliveryType: 'PICKUP' | 'DELIVERY'
  deliveryAddress?: string
  deliveryFee: number
  specialNotes?: string
  paymentStatus: 'PENDING' | 'PAID' | 'PARTIALLY_PAID' | 'OVERDUE'
  paymentMethod?: string
  createdAt: string
  updatedAt: string
}

interface Invoice {
  id: string
  orderId: string
  orderNumber: string
  invoiceNumber: string
  amount: number
  dueDate: string
  status: 'PENDING' | 'SENT' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED'
  paidAmount: number
  createdAt: string
  updatedAt: string
}

const buyerTypes = [
  { value: 'RESTAURANT', label: 'Restaurant', icon: <ChefHat className="w-4 h-4" /> },
  { value: 'HOTEL', label: 'Hotel', icon: <Building className="w-4 h-4" /> },
  { value: 'CAFE', label: 'Cafe', icon: <Coffee className="w-4 h-4" /> },
  { value: 'CATERING', label: 'Catering', icon: <Users className="w-4 h-4" /> },
  { value: 'GROCERY_STORE', label: 'Grocery Store', icon: <Storefront className="w-4 h-4" /> },
  { value: 'SUPERMARKET', label: 'Supermarket', icon: <Store className="w-4 h-4" /> },
  { value: 'INSTITUTION', label: 'Institution', icon: <Building className="w-4 h-4" /> },
  { value: 'OTHER', label: 'Other', icon: <Package className="w-4 h-4" /> }
]

const categories = [
  'Vegetables',
  'Fruits',
  'Dairy',
  'Grains',
  'Spices',
  'Bakery',
  'Meat',
  'Seafood',
  'Frozen',
  'Beverages',
  'Snacks',
  'Other'
]

export default function WholesalePortal() {
  const [products, setProducts] = useState<WholesaleProduct[]>([])
  const [orders, setOrders] = useState<WholesaleOrder[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [selectedProducts, setSelectedProducts] = useState<Array<{ product: WholesaleProduct; quantity: number }>>([])
  const [showOrderDialog, setShowOrderDialog] = useState(false)
  const [showProductDialog, setShowProductDialog] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedBuyerType, setSelectedBuyerType] = useState('all')

  // Form state
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    minQuantity: '',
    unit: 'kg',
    available: true,
    wholesaleOnly: true
  })

  const [orderForm, setOrderForm] = useState({
    buyerType: '',
    deliveryType: 'PICKUP',
    deliveryAddress: '',
    specialNotes: ''
  })

  useEffect(() => {
    // Mock wholesale products
    const mockProducts: WholesaleProduct[] = [
      {
        id: '1',
        vendorId: '1',
        vendorName: 'Fresh Farm Wholesale',
        name: 'Premium Tomatoes',
        description: 'Fresh, juicy tomatoes perfect for restaurants',
        category: 'Vegetables',
        price: 25,
        minQuantity: 10,
        unit: 'kg',
        available: true,
        wholesaleOnly: true,
        image: '/api/placeholder/200/200',
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        vendorId: '1',
        vendorName: 'Fresh Farm Wholesale',
        name: 'Organic Potatoes',
        description: 'High-quality organic potatoes for bulk orders',
        category: 'Vegetables',
        price: 20,
        minQuantity: 20,
        unit: 'kg',
        available: true,
        wholesaleOnly: true,
        image: '/api/placeholder/200/200',
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        vendorId: '2',
        vendorName: 'City Dairy Suppliers',
        name: 'Fresh Milk',
        description: 'Fresh pasteurized milk for cafes and restaurants',
        category: 'Dairy',
        price: 45,
        minQuantity: 50,
        unit: 'liter',
        available: true,
        wholesaleOnly: true,
        image: '/api/placeholder/200/200',
        createdAt: new Date().toISOString()
      }
    ]
    setProducts(mockProducts)

    // Mock wholesale orders
    const mockOrders: WholesaleOrder[] = [
      {
        id: '1',
        vendorId: '1',
        vendorName: 'Fresh Farm Wholesale',
        buyerId: '2',
        buyerName: 'Grand Hotel Restaurant',
        buyerType: 'HOTEL',
        orderNumber: 'WH2024001',
        items: [
          {
            productId: '1',
            productName: 'Premium Tomatoes',
            quantity: 15,
            unitPrice: 25,
            totalPrice: 375
          },
          {
            productId: '2',
            productName: 'Organic Potatoes',
            quantity: 25,
            unitPrice: 20,
            totalPrice: 500
          }
        ],
        totalAmount: 875,
        status: 'CONFIRMED',
        deliveryType: 'DELIVERY',
        deliveryAddress: '123 Main Street, City Center',
        deliveryFee: 50,
        specialNotes: 'Please deliver before 9 AM',
        paymentStatus: 'PAID',
        paymentMethod: 'BANK_TRANSFER',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 43200000).toISOString()
      }
    ]
    setOrders(mockOrders)

    // Mock invoices
    const mockInvoices: Invoice[] = [
      {
        id: '1',
        orderId: '1',
        orderNumber: 'WH2024001',
        invoiceNumber: 'INV-2024-001',
        amount: 875,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'PAID',
        paidAmount: 875,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 43200000).toISOString()
      }
    ]
    setInvoices(mockInvoices)
  }, [])

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const matchesBuyerType = selectedBuyerType === 'all' || order.buyerType === selectedBuyerType
    return matchesBuyerType
  })

  // Handle adding product to cart
  const handleAddToCart = (product: WholesaleProduct, quantity: number) => {
    const existingItem = selectedProducts.find(item => item.product.id === product.id)
    
    if (existingItem) {
      setSelectedProducts(prev => 
        prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      )
    } else {
      setSelectedProducts(prev => [...prev, { product, quantity }])
    }
  }

  // Handle removing from cart
  const handleRemoveFromCart = (productId: string) => {
    setSelectedProducts(prev => prev.filter(item => item.product.id !== productId))
  }

  // Handle placing wholesale order
  const handlePlaceOrder = async () => {
    if (selectedProducts.length === 0) {
      setError('Please add products to your order')
      return
    }

    // Validate minimum quantities
    const invalidItems = selectedProducts.filter(item => item.quantity < item.product.minQuantity)
    if (invalidItems.length > 0) {
      setError(`Minimum quantity not met for: ${invalidItems.map(item => item.product.name).join(', ')}`)
      return
    }

    setLoading(true)
    setError('')

    try {
      const totalAmount = selectedProducts.reduce((sum, item) => 
        sum + (item.product.price * item.quantity), 0
      ) + (orderForm.deliveryType === 'DELIVERY' ? 50 : 0)

      const newOrder: WholesaleOrder = {
        id: Date.now().toString(),
        vendorId: '1', // Would get from actual products
        vendorName: 'Fresh Farm Wholesale',
        buyerId: '2', // Would get from auth
        buyerName: 'Current User',
        buyerType: orderForm.buyerType,
        orderNumber: `WH${Date.now()}`,
        items: selectedProducts.map(item => ({
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          unitPrice: item.product.price,
          totalPrice: item.product.price * item.quantity
        })),
        totalAmount,
        status: 'PENDING',
        deliveryType: orderForm.deliveryType as 'PICKUP' | 'DELIVERY',
        deliveryAddress: orderForm.deliveryAddress,
        deliveryFee: orderForm.deliveryType === 'DELIVERY' ? 50 : 0,
        specialNotes: orderForm.specialNotes,
        paymentStatus: 'PENDING',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      setOrders(prev => [newOrder, ...prev])
      setSelectedProducts([])
      setShowOrderDialog(false)
      setOrderForm({ buyerType: '', deliveryType: 'PICKUP', deliveryAddress: '', specialNotes: '' })

    } catch (error) {
      console.error('Error placing wholesale order:', error)
      setError('Failed to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Handle adding wholesale product
  const handleAddProduct = async () => {
    if (!productForm.name || !productForm.price || !productForm.minQuantity) {
      setError('Please fill all required fields')
      return
    }

    setLoading(true)
    setError('')

    try {
      const newProduct: WholesaleProduct = {
        id: Date.now().toString(),
        vendorId: '1', // Would get from auth
        vendorName: 'Current Vendor',
        name: productForm.name,
        description: productForm.description,
        category: productForm.category,
        price: parseFloat(productForm.price),
        minQuantity: parseInt(productForm.minQuantity),
        unit: productForm.unit,
        available: productForm.available,
        wholesaleOnly: productForm.wholesaleOnly,
        image: '/api/placeholder/200/200',
        createdAt: new Date().toISOString()
      }

      setProducts(prev => [newProduct, ...prev])
      setShowProductDialog(false)
      setProductForm({
        name: '',
        description: '',
        category: '',
        price: '',
        minQuantity: '',
        unit: 'kg',
        available: true,
        wholesaleOnly: true
      })

    } catch (error) {
      console.error('Error adding wholesale product:', error)
      setError('Failed to add product. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800'
      case 'PREPARING': return 'bg-purple-100 text-purple-800'
      case 'READY': return 'bg-green-100 text-green-800'
      case 'DELIVERED': return 'bg-gray-100 text-gray-800'
      case 'CANCELLED': return 'bg-red-100 text-red-800'
      case 'PAID': return 'bg-green-100 text-green-800'
      case 'OVERDUE': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <Clock className="w-4 h-4" />
      case 'CONFIRMED': return <CheckCircle className="w-4 h-4" />
      case 'PREPARING': return <Package className="w-4 h-4" />
      case 'READY': return <Truck className="w-4 h-4" />
      case 'DELIVERED': return <CheckCircle className="w-4 h-4" />
      case 'CANCELLED': return <AlertCircle className="w-4 h-4" />
      case 'PAID': return <DollarSign className="w-4 h-4" />
      case 'OVERDUE': return <AlertCircle className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  const cartTotal = selectedProducts.reduce((sum, item) => 
    sum + (item.product.price * item.quantity), 0
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Wholesale B2B Portal</h1>
          <p className="text-gray-600">Connect with restaurants, hotels, and bulk buyers</p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={showProductDialog} onOpenChange={setShowProductDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Wholesale Product</DialogTitle>
                <DialogDescription>
                  Add a new product for wholesale buyers
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="productName">Product Name</Label>
                    <Input
                      id="productName"
                      value={productForm.name}
                      onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter product name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select value={productForm.category} onValueChange={(value) => setProductForm(prev => ({ ...prev, category: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>{category}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">Price (₹)</Label>
                    <Input
                      id="price"
                      type="number"
                      value={productForm.price}
                      onChange={(e) => setProductForm(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="Enter wholesale price"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="minQuantity">Minimum Quantity</Label>
                    <Input
                      id="minQuantity"
                      type="number"
                      value={productForm.minQuantity}
                      onChange={(e) => setProductForm(prev => ({ ...prev, minQuantity: e.target.value }))}
                      placeholder="Enter minimum order quantity"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="unit">Unit</Label>
                    <Select value={productForm.unit} onValueChange={(value) => setProductForm(prev => ({ ...prev, unit: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="kg">kg</SelectItem>
                        <SelectItem value="liter">liter</SelectItem>
                        <SelectItem value="dozen">dozen</SelectItem>
                        <SelectItem value="piece">piece</SelectItem>
                        <SelectItem value="box">box</SelectItem>
                        <SelectItem value="bag">bag</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={productForm.description}
                      onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe your product..."
                      rows={3}
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="available"
                      checked={productForm.available}
                      onChange={(e) => setProductForm(prev => ({ ...prev, available: e.target.checked }))}
                      className="rounded"
                    />
                    <Label htmlFor="available">Available</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="wholesaleOnly"
                      checked={productForm.wholesaleOnly}
                      onChange={(e) => setProductForm(prev => ({ ...prev, wholesaleOnly: e.target.checked }))}
                      className="rounded"
                    />
                    <Label htmlFor="wholesaleOnly">Wholesale Only</Label>
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowProductDialog(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleAddProduct}
                    disabled={loading}
                  >
                    {loading ? 'Adding...' : 'Add Product'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showOrderDialog} onOpenChange={setShowOrderDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Place Order ({selectedProducts.length})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Place Wholesale Order</DialogTitle>
                <DialogDescription>
                  Review and confirm your wholesale order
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
                  <h3 className="font-medium">Order Details</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="buyerType">Buyer Type</Label>
                      <Select value={orderForm.buyerType} onValueChange={(value) => setOrderForm(prev => ({ ...prev, buyerType: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select buyer type" />
                        </SelectTrigger>
                        <SelectContent>
                          {buyerTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              <div className="flex items-center space-x-2">
                                {type.icon}
                                <span>{type.label}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="deliveryType">Delivery Type</Label>
                      <Select value={orderForm.deliveryType} onValueChange={(value) => setOrderForm(prev => ({ ...prev, deliveryType: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select delivery type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PICKUP">Pickup</SelectItem>
                          <SelectItem value="DELIVERY">Delivery</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {orderForm.deliveryType === 'DELIVERY' && (
                    <div className="space-y-2">
                      <Label htmlFor="deliveryAddress">Delivery Address</Label>
                      <Textarea
                        id="deliveryAddress"
                        value={orderForm.deliveryAddress}
                        onChange={(e) => setOrderForm(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                        placeholder="Enter delivery address"
                        rows={2}
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="specialNotes">Special Notes (Optional)</Label>
                    <Textarea
                      id="specialNotes"
                      value={orderForm.specialNotes}
                      onChange={(e) => setOrderForm(prev => ({ ...prev, specialNotes: e.target.value }))}
                      placeholder="Any special requirements or notes..."
                      rows={2}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-medium">Order Items</h3>
                  
                  {selectedProducts.length === 0 ? (
                    <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                      <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No items in cart</h3>
                      <p className="text-gray-600 mb-4">Add products to place your order</p>
                      <Button onClick={() => setShowOrderDialog(false)}>
                        Add Products
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedProducts.map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-medium">{item.product.name}</h4>
                            <p className="text-sm text-gray-600">
                              {item.product.vendorName} • {item.product.category}
                            </p>
                            <p className="text-sm text-gray-600">
                              ₹{item.product.price}/{item.product.unit} • Min: {item.product.minQuantity} {item.product.unit}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">₹{item.product.price * item.quantity}</p>
                            <p className="text-sm text-gray-600">{item.quantity} {item.product.unit}</p>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRemoveFromCart(item.product.id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {selectedProducts.length > 0 && (
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-medium">Subtotal:</span>
                      <span className="text-lg font-medium">₹{cartTotal.toLocaleString('en-IN')}</span>
                    </div>
                    {orderForm.deliveryType === 'DELIVERY' && (
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-lg font-medium">Delivery Fee:</span>
                        <span className="text-lg font-medium">₹50</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-bold">Total:</span>
                      <span className="text-xl font-bold">
                        ₹{(cartTotal + (orderForm.deliveryType === 'DELIVERY' ? 50 : 0)).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowOrderDialog(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handlePlaceOrder}
                    disabled={loading || selectedProducts.length === 0}
                  >
                    {loading ? 'Placing Order...' : 'Place Order'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Products</p>
                <p className="text-2xl font-bold text-gray-900">{products.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <ShoppingCart className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Orders</p>
                <p className="text-2xl font-bold text-gray-900">{orders.filter(o => o.status !== 'CANCELLED').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending Invoices</p>
                <p className="text-2xl font-bold text-gray-900">{invoices.filter(i => i.status === 'PENDING').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                <p className="text-2xl font-bold text-gray-900">₹{(orders.reduce((sum, order) => sum + order.totalAmount, 0)).toLocaleString('en-IN')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="products" className="space-y-6">
        <TabsList>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-6">
          {/* Search and Filter */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button variant="outline">
                  <Filter className="w-4 h-4 mr-2" />
                  More Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="aspect-square bg-gray-200 rounded-lg mb-4 flex items-center justify-center">
                    <Package className="w-12 h-12 text-gray-400" />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">{product.name}</h3>
                    <p className="text-sm text-gray-600">{product.description}</p>
                    
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{product.category}</Badge>
                      <Badge variant={product.available ? 'default' : 'secondary'}>
                        {product.available ? 'Available' : 'Out of Stock'}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-green-600">₹{product.price}</p>
                        <p className="text-sm text-gray-600">per {product.unit}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Min. Order</p>
                        <p className="font-medium">{product.minQuantity} {product.unit}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4">
                      <p className="text-sm text-gray-600">{product.vendorName}</p>
                      <Button
                        onClick={() => handleAddToCart(product, product.minQuantity)}
                        disabled={!product.available}
                        size="sm"
                      >
                        <ShoppingCart className="w-4 h-4 mr-1" />
                        Add to Order
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          {/* Order Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <Select value={selectedBuyerType} onValueChange={setSelectedBuyerType}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Buyer Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Buyer Types</SelectItem>
                      {buyerTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center space-x-2">
                            {type.icon}
                            <span>{type.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button variant="outline">
                  <Filter className="w-4 h-4 mr-2" />
                  More Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Orders List */}
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <Card key={order.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-lg">Order #{order.orderNumber}</h4>
                      <p className="text-sm text-gray-600">{order.buyerName}</p>
                      <p className="text-sm text-gray-600">{order.vendorName}</p>
                    </div>
                    <div className="text-right">
                      <Badge className={getStatusColor(order.status)}>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(order.status)}
                          <span className="capitalize">{order.status}</span>
                        </div>
                      </Badge>
                      <p className="text-sm text-gray-600 mt-1">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Buyer Type</p>
                      <div className="flex items-center space-x-2">
                        {buyerTypes.find(t => t.value === order.buyerType)?.icon}
                        <span className="text-sm">{order.buyerType}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Delivery Type</p>
                      <p className="text-sm">{order.deliveryType}</p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <p className="text-sm font-medium text-gray-700">Order Items:</p>
                    <div className="space-y-1">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span>{item.productName}</span>
                          <span>{item.quantity} {item.unitPrice}/{item.totalPrice}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {order.specialNotes && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-1">Special Notes:</p>
                      <p className="text-sm text-gray-600">{order.specialNotes}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t">
                    <div>
                      <p className="text-sm text-gray-600">Payment Status:</p>
                      <Badge className={getStatusColor(order.paymentStatus)}>
                        {order.paymentStatus}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Total Amount:</p>
                      <p className="text-xl font-bold">₹{order.totalAmount.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="invoices" className="space-y-6">
          {/* Invoices List */}
          <div className="space-y-4">
            {invoices.map((invoice) => (
              <Card key={invoice.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-lg">Invoice #{invoice.invoiceNumber}</h4>
                      <p className="text-sm text-gray-600">Order #{invoice.orderNumber}</p>
                      <p className="text-sm text-gray-600">Due: {new Date(invoice.dueDate).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <Badge className={getStatusColor(invoice.status)}>
                        {invoice.status}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Invoice Amount</p>
                      <p className="font-medium">₹{invoice.amount.toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Paid Amount</p>
                      <p className="font-medium">₹{invoice.paidAmount.toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Balance</p>
                      <p className="font-medium">₹{(invoice.amount - invoice.paidAmount).toLocaleString('en-IN')}</p>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2 pt-4 border-t">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </Button>
                    <Button variant="outline" size="sm">
                      <Send className="w-4 h-4 mr-1" />
                      Send
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Analytics Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-sm font-medium text-gray-600 mb-2">Total Revenue</h3>
                <p className="text-2xl font-bold text-green-600">
                  ₹{orders.reduce((sum, order) => sum + order.totalAmount, 0).toLocaleString('en-IN')}
                </p>
                <p className="text-sm text-gray-600">+12% from last month</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <h3 className="text-sm font-medium text-gray-600 mb-2">Total Orders</h3>
                <p className="text-2xl font-bold text-blue-600">{orders.length}</p>
                <p className="text-sm text-gray-600">+8% from last month</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <h3 className="text-sm font-medium text-gray-600 mb-2">Active Buyers</h3>
                <p className="text-2xl font-bold text-purple-600">24</p>
                <p className="text-sm text-gray-600">+15% from last month</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <h3 className="text-sm font-medium text-gray-600 mb-2">Avg Order Value</h3>
                <p className="text-2xl font-bold text-orange-600">
                  ₹{orders.length > 0 ? Math.round(orders.reduce((sum, order) => sum + order.totalAmount, 0) / orders.length).toLocaleString('en-IN') : '0'}
                </p>
                <p className="text-sm text-gray-600">+5% from last month</p>
              </CardContent>
            </Card>
          </div>

          {/* Buyer Type Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Orders by Buyer Type</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {buyerTypes.map((type) => {
                  const orderCount = orders.filter(order => order.buyerType === type.value).length
                  const percentage = orders.length > 0 ? (orderCount / orders.length * 100).toFixed(1) : '0'
                  
                  return (
                    <div key={type.value} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {type.icon}
                        <span className="font-medium">{type.label}</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full" 
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-600 w-12 text-right">{orderCount}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Revenue Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Revenue chart would go here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}