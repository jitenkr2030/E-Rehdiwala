import express from 'express'
import cors from 'cors'
import { Twilio } from 'twilio'
import axios from 'axios'
import dotenv from 'dotenv'
import qrcode from 'qrcode-terminal'

dotenv.config()

const app = express()
const PORT = 3005
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN
const WHATSAPP_NUMBER = process.env.WHATSAPP_NUMBER

app.use(cors())
app.use(express.json())

const twilio = new Twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

// Store active conversations
const conversations = new Map<string, {
  vendorId: string
  customerId: string
  stage: 'welcome' | 'browsing' | 'ordering' | 'confirmation' | 'completed'
  currentVendor?: string
  cart: Array<{ productId: string; quantity: number; price: number }>
  lastMessage: string
  lastActivity: Date
}>()

// Language support for WhatsApp
const languageTemplates = {
  hi: {
    welcome: "🙏 ई-रेहड़ीवाला में आपका स्वागत है! मैं आपकी कैसे मदद कर सकता हूँ?",
    options: "1. नजदी वेंडर खोजें\n2. ऑर्डर करें\n3. मेरे ऑर्डर देखें\n4. मदद",
    vendor_list: "📍 आपके पास ये वेंडर हैं:",
    select_vendor: "कृपया वेंडर नंबर चुनें (1-5):",
    product_list: "🛒 उपलब्ध उत्पाद:",
    order_confirmation: "✅ आपका ऑर्डर कन्फर्म हो गया है!",
    order_details: "📋 ऑर्डर विवरण:",
    thank_you: "🙏 धन्यवाद! ई-रेहड़ीवाला का उपयोग करने के लिए।"
  },
  en: {
    welcome: "👋 Welcome to E-Rehdiwala! How can I help you today?",
    options: "1. Find nearby vendors\n2. Place an order\n3. View my orders\n4. Help",
    vendor_list: "📍 Vendors near you:",
    select_vendor: "Please select vendor number (1-5):",
    product_list: "🛒 Available products:",
    order_confirmation: "✅ Your order has been confirmed!",
    order_details: "📋 Order details:",
    thank_you: "🙏 Thank you for using E-Rehdiwala!"
  },
  hinglish: {
    welcome: "👋 E-Rehdiwala mein aapka swagat hai! Main aapki kya madad kar sakta hoon?",
    options: "1. Nearby vendors dhunde\n2. Order karein\n3. Mere orders dekhein\n4. Help",
    vendor_list: "📍 Aapke paas ye vendors hain:",
    select_vendor: "Kripya vendor number chuniye (1-5):",
    product_list: "🛒 Available products:",
    order_confirmation: "✅ Aapka order confirm ho gaya hai!",
    order_details: "📋 Order details:",
    thank_you: "🙏 Dhanyawad! E-Rehdiwala ka use karne ke liye."
  }
}

// Detect language from message
function detectLanguage(message: string): 'hi' | 'en' | 'hinglish' {
  const hindiChars = /[\u0900-\u097F]/
  const hinglishWords = /aap|main|hai|hai|kya|kar|sakta|hun|mein|mera/t
  
  if (hindiChars.test(message)) return 'hi'
  if (hinglishWords.test(message.toLowerCase())) return 'hinglish'
  return 'en'
}

// Get response template based on language
function getTemplate(language: 'hi' | 'en' | 'hinglish', key: string) {
  return languageTemplates[language][key] || languageTemplates.en[key]
}

// Mock vendor data
const mockVendors = [
  { id: '1', name: 'राजेश फ्रेश वेजिटेबल्स', category: 'सब्जी', phone: '+919876543210' },
  { id: '2', name: 'अमीना फ्रूट्स', category: 'फल', phone: '+919876543211' },
  { id: '3', name: 'रमेश चाय वाला', category: 'चाय', phone: '+919876543212' },
  { id: '4', name: 'गुलाब फूल वाला', category: 'फूल', phone: '+919876543213' },
  { id: '5', name: 'प्रेम स्नैक्स वाला', category: 'नाश्ता', phone: '+919876543214' }
]

// Mock product data
const mockProducts = {
  '1': [
    { id: 'p1', name: 'टमाटर (Tomatoes)', price: 20, unit: 'kg' },
    { id: 'p2', name: 'आलू (Potatoes)', price: 15, unit: 'kg' },
    { id: 'p3', name: 'प्याज (Onions)', price: 25, unit: 'kg' }
  ],
  '2': [
    { id: 'p4', name: 'सेब (Apples)', price: 120, unit: 'kg' },
    { id: 'p5', name: 'केला (Bananas)', price: 40, unit: 'dozen' },
    { id: 'p6', name: 'संतरा (Oranges)', price: 80, unit: 'kg' }
  ]
}

// Handle incoming WhatsApp messages
async function handleWhatsAppMessage(from: string, message: string) {
  const language = detectLanguage(message)
  const conversation = conversations.get(from) || {
    vendorId: '',
    customerId: from,
    stage: 'welcome',
    cart: [],
    lastMessage: '',
    lastActivity: new Date()
  }
  
  conversation.lastMessage = message
  conversation.lastActivity = new Date()
  
  let response = ''
  
  switch (conversation.stage) {
    case 'welcome':
      if (message.includes('1') || message.toLowerCase().includes('find') || message.includes('ढूंढे')) {
        // Show nearby vendors
        const vendors = mockVendors.slice(0, 5)
        response = getTemplate(language, 'vendor_list') + '\n'
        vendors.forEach((vendor, index) => {
          response += `${index + 1}. ${vendor.name} (${vendor.category})\n`
        })
        response += '\n' + getTemplate(language, 'select_vendor')
        conversation.stage = 'browsing'
      } else if (message.includes('2') || message.toLowerCase().includes('order') || message.includes('करें')) {
        response = getTemplate(language, 'vendor_list') + '\n'
        const vendors = mockVendors.slice(0, 5)
        vendors.forEach((vendor, index) => {
          response += `${index + 1}. ${vendor.name} (${vendor.category})\n`
        })
        response += '\n' + getTemplate(language, 'select_vendor')
        conversation.stage = 'browsing'
      } else {
        response = getTemplate(language, 'welcome') + '\n\n' + getTemplate(language, 'options')
      }
      break
      
    case 'browsing':
      const vendorIndex = parseInt(message) - 1
      if (vendorIndex >= 0 && vendorIndex < mockVendors.length) {
        const vendor = mockVendors[vendorIndex]
        conversation.currentVendor = vendor.id
        
        response = `🏪 ${vendor.name}\n`
        response += `📱 ${vendor.phone}\n`
        
        const products = mockProducts[vendor.id] || []
        if (products.length > 0) {
          response += '\n' + getTemplate(language, 'product_list') + '\n'
          products.forEach((product, index) => {
            response += `${index + 1}. ${product.name} - ₹${product.price}/${product.unit}\n`
          })
          response += '\nType product number to add to cart, or "checkout" to place order.'
          conversation.stage = 'ordering'
        } else {
          response += '\nNo products available right now. Please try again later.'
        }
      } else {
        response = 'Invalid selection. Please choose a number from the list.'
      }
      break
      
    case 'ordering':
      if (message.toLowerCase().includes('checkout') || message.includes('चेकआउट')) {
        // Place order
        if (conversation.cart.length > 0) {
          const totalAmount = conversation.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
          const orderNumber = `WH${Date.now()}`
          
          response = getTemplate(language, 'order_confirmation') + '\n\n'
          response += getTemplate(language, 'order_details') + '\n'
          response += `Order Number: ${orderNumber}\n`
          response += `Vendor: ${mockVendors.find(v => v.id === conversation.currentVendor)?.name}\n`
          response += `Items:\n`
          conversation.cart.forEach(item => {
            response += `- ${item.name} x${item.quantity} = ₹${item.price * item.quantity}\n`
          })
          response += `Total: ₹${totalAmount}\n\n`
          response += 'Payment will be collected on delivery. Thank you for your order!'
          
          // Here you would integrate with your order system
          console.log('WhatsApp Order:', {
            customerId: from,
            vendorId: conversation.currentVendor,
            cart: conversation.cart,
            totalAmount,
            orderNumber
          })
          
          conversation.stage = 'completed'
          conversation.cart = []
        } else {
          response = 'Your cart is empty. Please add items first.'
        }
      } else {
        const productIndex = parseInt(message) - 1
        const products = mockProducts[conversation.currentVendor || ''] || []
        
        if (productIndex >= 0 && productIndex < products.length) {
          const product = products[productIndex]
          const existingItem = conversation.cart.find(item => item.id === product.id)
          
          if (existingItem) {
            existingItem.quantity += 1
          } else {
            conversation.cart.push({
              ...product,
              quantity: 1
            })
          }
          
          response = `✅ Added ${product.name} to cart.\n`
          response += `Cart total: ₹${conversation.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)}\n`
          response += 'Type "checkout" to place order or add more items.'
        } else {
          response = 'Invalid product selection. Please choose from the list.'
        }
      }
      break
      
    case 'completed':
      response = getTemplate(language, 'thank_you') + '\n\n' + getTemplate(language, 'options')
      conversation.stage = 'welcome'
      break
  }
  
  conversations.set(from, conversation)
  return response
}

// WhatsApp webhook endpoint
app.post('/webhook', async (req, res) => {
  try {
    const incomingMsg = req.body.Body
    const from = req.body.From
    const messageSid = req.body.MessageSid
    
    console.log(`WhatsApp message from ${from}: ${incomingMsg}`)
    
    const response = await handleWhatsAppMessage(from, incomingMsg)
    
    // Send response via WhatsApp
    if (response && WHATSAPP_NUMBER) {
      await twilio.messages.create({
        body: response,
        from: `whatsapp:${WHATSAPP_NUMBER}`,
        to: from
      })
    }
    
    res.status(200).send('<Response/>')
  } catch (error) {
    console.error('WhatsApp webhook error:', error)
    res.status(500).send('<Response/>')
  }
})

// Send order updates via WhatsApp
app.post('/send-order-update', async (req, res) => {
  try {
    const { customerPhone, orderId, status, message } = req.body
    
    const updateMessage = `📋 Order Update #${orderId}\n\nStatus: ${status}\n${message}\n\nThank you for choosing E-Rehdiwala! 🇮🇳`
    
    await twilio.messages.create({
      body: updateMessage,
      from: `whatsapp:${WHATSAPP_NUMBER}`,
      to: `whatsapp:${customerPhone}`
    })
    
    res.json({ success: true, message: 'Update sent successfully' })
  } catch (error) {
    console.error('Error sending WhatsApp update:', error)
    res.status(500).json({ success: false, error: 'Failed to send update' })
  }
})

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'WhatsApp Integration',
    activeConversations: conversations.size,
    timestamp: new Date().toISOString()
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 WhatsApp Service running on port ${PORT}`)
  console.log(`📱 WhatsApp integration ready`)
  console.log(`🔗 Webhook endpoint: /webhook`)
  
  if (WHATSAPP_NUMBER) {
    console.log(`📞 WhatsApp Number: ${WHATSAPP_NUMBER}`)
    qrcode.generate(`https://wa.me/${WHATSAPP_NUMBER.replace('+', '')}`, { small: true })
    console.log('📲 Scan this QR code to start chatting:')
  }
})

export default app