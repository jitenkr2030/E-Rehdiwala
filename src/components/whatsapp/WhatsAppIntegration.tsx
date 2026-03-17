'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  MessageCircle, 
  Send, 
  Phone, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  QrCode,
  Copy,
  Smartphone
} from 'lucide-react'

interface WhatsAppOrder {
  id: string
  customerName: string
  customerPhone: string
  vendorName: string
  items: Array<{
    name: string
    quantity: number
    price: number
  }>
  totalAmount: number
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered'
  orderNumber: string
  createdAt: string
}

interface WhatsAppConfig {
  isEnabled: boolean
  businessNumber: string
  autoReply: boolean
  orderUpdates: boolean
  language: 'en' | 'hi' | 'hinglish'
}

const languageOptions = [
  { value: 'en', label: 'English', flag: '🇺🇸' },
  { value: 'hi', label: 'हिंदी', flag: '🇮🇳' },
  { value: 'hinglish', label: 'Hinglish', flag: '🇮🇳' }
]

const messageTemplates = {
  en: {
    welcome: "Welcome to E-Rehdiwala! How can I help you today?",
    orderReceived: "We've received your order and will process it shortly.",
    orderReady: "Your order is ready for pickup!",
    orderDelivered: "Thank you for your order! Hope to see you again soon."
  },
  hi: {
    welcome: "ई-रेहड़ीवाला में आपका स्वागत है! मैं आपकी कैसे मदद कर सकता हूँ?",
    orderReceived: "हमने आपका ऑर्डर प्राप्त कर लिया है और जल्द ही प्रोसेस करेंगे।",
    orderReady: "आपका ऑर्डर पिकअप के लिए तैयार है!",
    orderDelivered: "आपके ऑर्डर के लिए धन्यवाद! उम्मीद है कि जल्दी फिर देखें।"
  },
  hinglish: {
    welcome: "E-Rehdiwala mein aapka swagat hai! Main aapki kya madad kar sakta hoon?",
    orderReceived: "Humne aapka order receive kar liya hai aur jaldi hi process karenge.",
    orderReady: "Aapka order pickup ke liye taiyar hai!",
    orderDelivered: "Aapke order ke liye dhanyawad! Ummid hai ki jaldi fir dekhein."
  }
}

export default function WhatsAppIntegration() {
  const [config, setConfig] = useState<WhatsAppConfig>({
    isEnabled: true,
    businessNumber: '+919876543210',
    autoReply: true,
    orderUpdates: true,
    language: 'en'
  })
  
  const [orders, setOrders] = useState<WhatsAppOrder[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    // Mock WhatsApp orders
    const mockOrders: WhatsAppOrder[] = [
      {
        id: '1',
        customerName: 'Rahul Sharma',
        customerPhone: '+919876543210',
        vendorName: 'Rajesh Fresh Vegetables',
        items: [
          { name: 'Tomatoes', quantity: 2, price: 20 },
          { name: 'Potatoes', quantity: 1, price: 15 }
        ],
        totalAmount: 55,
        status: 'confirmed',
        orderNumber: 'WH123456',
        createdAt: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: '2',
        customerName: 'Priya Patel',
        customerPhone: '+919876543211',
        vendorName: 'Amina Fruits',
        items: [
          { name: 'Apples', quantity: 1, price: 120 },
          { name: 'Bananas', quantity: 2, price: 40 }
        ],
        totalAmount: 200,
        status: 'ready',
        orderNumber: 'WH123457',
        createdAt: new Date(Date.now() - 7200000).toISOString()
      }
    ]
    setOrders(mockOrders)
  }, [])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !customerPhone.trim()) return
    
    setIsLoading(true)
    
    try {
      // Send message via WhatsApp API
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: customerPhone,
          message: newMessage,
          language: config.language
        })
      })
      
      if (response.ok) {
        setNewMessage('')
        // Show success message
      }
    } catch (error) {
      console.error('Error sending WhatsApp message:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendOrderUpdate = async (orderId: string, status: string) => {
    const order = orders.find(o => o.id === orderId)
    if (!order) return
    
    try {
      await fetch('/api/whatsapp/order-update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId: order.orderNumber,
          customerPhone: order.customerPhone,
          status,
          message: messageTemplates[config.language][status] || `Order status updated to ${status}`
        })
      })
      
      // Update local state
      setOrders(prev => prev.map(o => 
        o.id === orderId ? { ...o, status: status as any } : o
      ))
    } catch (error) {
      console.error('Error sending order update:', error)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'preparing': return 'bg-purple-100 text-purple-800'
      case 'ready': return 'bg-green-100 text-green-800'
      case 'delivered': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />
      case 'confirmed': return <CheckCircle className="w-4 h-4" />
      case 'preparing': return <Clock className="w-4 h-4" />
      case 'ready': return <CheckCircle className="w-4 h-4" />
      case 'delivered': return <CheckCircle className="w-4 h-4" />
      default: return <AlertCircle className="w-4 h-4" />
    }
  }

  const whatsappUrl = `https://wa.me/${config.businessNumber.replace('+', '')}`

  return (
    <div className="space-y-6">
      {/* Configuration Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageCircle className="w-5 h-5 text-green-600" />
            <span>WhatsApp Integration</span>
          </CardTitle>
          <CardDescription>
            Configure WhatsApp business settings and manage customer communications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="businessNumber">Business Number</Label>
              <Input
                id="businessNumber"
                value={config.businessNumber}
                onChange={(e) => setConfig(prev => ({ ...prev, businessNumber: e.target.value }))}
                placeholder="+919876543210"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="language">Default Language</Label>
              <select
                id="language"
                value={config.language}
                onChange={(e) => setConfig(prev => ({ ...prev, language: e.target.value as any }))}
                className="w-full p-2 border rounded-md"
              >
                {languageOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.flag} {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="autoReply"
                checked={config.autoReply}
                onChange={(e) => setConfig(prev => ({ ...prev, autoReply: e.target.checked }))}
                className="rounded"
              />
              <Label htmlFor="autoReply">Auto-reply enabled</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="orderUpdates"
                checked={config.orderUpdates}
                onChange={(e) => setConfig(prev => ({ ...prev, orderUpdates: e.target.checked }))}
                className="rounded"
              />
              <Label htmlFor="orderUpdates">Send order updates</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Send Message */}
        <Card>
          <CardHeader>
            <CardTitle>Send Message</CardTitle>
            <CardDescription>
              Send a custom message to any customer
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="customerPhone">Customer Phone</Label>
              <Input
                id="customerPhone"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+919876543210"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <textarea
                id="message"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message here..."
                className="w-full p-2 border rounded-md"
                rows={3}
              />
            </div>
            
            <Button 
              onClick={handleSendMessage}
              disabled={isLoading || !newMessage.trim() || !customerPhone.trim()}
              className="w-full"
            >
              <Send className="w-4 h-4 mr-2" />
              {isLoading ? 'Sending...' : 'Send Message'}
            </Button>
          </CardContent>
        </Card>

        {/* WhatsApp QR Code */}
        <Card>
          <CardHeader>
            <CardTitle>WhatsApp Business</CardTitle>
            <CardDescription>
              Share your WhatsApp business number with customers
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <QrCode className="w-16 h-16 mx-auto mb-4 text-green-600" />
              <p className="font-semibold mb-2">Scan to Chat on WhatsApp</p>
              <p className="text-sm text-gray-600 mb-4">{config.businessNumber}</p>
              <Button
                variant="outline"
                onClick={() => window.open(whatsappUrl, '_blank')}
                className="w-full"
              >
                <Smartphone className="w-4 h-4 mr-2" />
                Open WhatsApp
              </Button>
            </div>
            
            <div className="flex items-center space-x-2">
              <Input
                value={whatsappUrl}
                readOnly
                className="flex-1"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(whatsappUrl)}
              >
                {copied ? 'Copied!' : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* WhatsApp Orders */}
      <Card>
        <CardHeader>
          <CardTitle>WhatsApp Orders</CardTitle>
          <CardDescription>
            Manage orders received through WhatsApp
          </CardDescription>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No WhatsApp orders yet</h3>
              <p className="text-gray-600">Orders placed via WhatsApp will appear here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold">Order #{order.orderNumber}</h4>
                      <p className="text-sm text-gray-600">{order.customerName}</p>
                      <p className="text-sm text-gray-600">{order.customerPhone}</p>
                    </div>
                    <Badge className={getStatusColor(order.status)}>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(order.status)}
                        <span className="capitalize">{order.status}</span>
                      </div>
                    </Badge>
                  </div>
                  
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">Vendor: {order.vendorName}</p>
                    <div className="space-y-1">
                      {order.items.map((item, index) => (
                        <div key={index} className="text-sm text-gray-600">
                          {item.name} x{item.quantity} = ₹{item.price * item.quantity}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">Total: ₹{order.totalAmount}</p>
                    <div className="flex space-x-2">
                      {order.status === 'confirmed' && (
                        <Button
                          size="sm"
                          onClick={() => handleSendOrderUpdate(order.id, 'preparing')}
                        >
                          Start Preparing
                        </Button>
                      )}
                      {order.status === 'preparing' && (
                        <Button
                          size="sm"
                          onClick={() => handleSendOrderUpdate(order.id, 'ready')}
                        >
                          Mark Ready
                        </Button>
                      )}
                      {order.status === 'ready' && (
                        <Button
                          size="sm"
                          onClick={() => handleSendOrderUpdate(order.id, 'delivered')}
                        >
                          Mark Delivered
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>WhatsApp Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">247</div>
              <p className="text-sm text-gray-600">Total Messages</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{orders.length}</div>
              <p className="text-sm text-gray-600">WhatsApp Orders</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">89%</div>
              <p className="text-sm text-gray-600">Response Rate</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">4.8</div>
              <p className="text-sm text-gray-600">Customer Rating</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}