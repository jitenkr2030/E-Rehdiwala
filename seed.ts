import { db } from './src/lib/db'

async function main() {
  console.log('Start seeding...')

  // Create sample users
  const user1 = await db.user.create({
    data: {
      email: 'rajesh@vegetables.com',
      name: 'Rajesh Kumar',
      phone: '+91 98765 43210',
      role: 'VENDOR',
      isVerified: true,
      latitude: 28.6139,
      longitude: 77.2090,
      address: 'Connaught Place, New Delhi'
    }
  })

  const user2 = await db.user.create({
    data: {
      email: 'amina@fruits.com',
      name: 'Amina Begum',
      phone: '+91 98765 43211',
      role: 'VENDOR',
      isVerified: true,
      latitude: 28.6150,
      longitude: 77.2100,
      address: 'Karol Bagh, New Delhi'
    }
  })

  const user3 = await db.user.create({
    data: {
      email: 'ramesh@tea.com',
      name: 'Ramesh Singh',
      phone: '+91 98765 43212',
      role: 'VENDOR',
      isVerified: true,
      latitude: 28.6140,
      longitude: 77.2080,
      address: 'Chandni Chowk, New Delhi'
    }
  })

  // Create vendors
  const vendor1 = await db.vendor.create({
    data: {
      userId: user1.id,
      businessName: 'Rajesh Fresh Vegetables',
      category: 'VEGETABLES',
      description: 'Fresh vegetables directly from the farm. Daily stock available!',
      isApproved: true,
      isOnline: true,
      latitude: 28.6139,
      longitude: 77.2090,
      address: 'Connaught Place, New Delhi',
      serviceRadius: 3.0,
      upiId: 'rajesh@upi'
    }
  })

  const vendor2 = await db.vendor.create({
    data: {
      userId: user2.id,
      businessName: 'Amina Fruit Cart',
      category: 'FRUITS',
      description: 'Seasonal fresh fruits at best prices',
      isApproved: true,
      isOnline: true,
      latitude: 28.6150,
      longitude: 77.2100,
      address: 'Karol Bagh, New Delhi',
      serviceRadius: 2.5,
      upiId: 'amina@upi'
    }
  })

  const vendor3 = await db.vendor.create({
    data: {
      userId: user3.id,
      businessName: 'Ramesh Tea Stall',
      category: 'TEA',
      description: 'Hot tea and snacks available all day',
      isApproved: true,
      isOnline: true,
      latitude: 28.6140,
      longitude: 77.2080,
      address: 'Chandni Chowk, New Delhi',
      serviceRadius: 1.5,
      upiId: 'ramesh@upi'
    }
  })

  // Create products for vendor 1 (vegetables)
  await db.product.createMany({
    data: [
      {
        vendorId: vendor1.id,
        name: 'Tomatoes',
        description: 'Fresh red tomatoes',
        price: 20,
        unit: 'kg',
        category: 'Vegetables',
        stock: 50
      },
      {
        vendorId: vendor1.id,
        name: 'Potatoes',
        description: 'Fresh potatoes',
        price: 15,
        unit: 'kg',
        category: 'Vegetables',
        stock: 100
      },
      {
        vendorId: vendor1.id,
        name: 'Onions',
        description: 'Fresh onions',
        price: 25,
        unit: 'kg',
        category: 'Vegetables',
        stock: 75
      },
      {
        vendorId: vendor1.id,
        name: 'Spinach',
        description: 'Fresh green spinach',
        price: 10,
        unit: 'bunch',
        category: 'Vegetables',
        stock: 30
      },
      {
        vendorId: vendor1.id,
        name: 'Carrots',
        description: 'Fresh carrots',
        price: 30,
        unit: 'kg',
        category: 'Vegetables',
        stock: 40
      }
    ]
  })

  // Create products for vendor 2 (fruits)
  await db.product.createMany({
    data: [
      {
        vendorId: vendor2.id,
        name: 'Apples',
        description: 'Fresh red apples',
        price: 120,
        unit: 'kg',
        category: 'Fruits',
        stock: 25
      },
      {
        vendorId: vendor2.id,
        name: 'Bananas',
        description: 'Fresh bananas',
        price: 40,
        unit: 'dozen',
        category: 'Fruits',
        stock: 50
      },
      {
        vendorId: vendor2.id,
        name: 'Oranges',
        description: 'Fresh juicy oranges',
        price: 80,
        unit: 'kg',
        category: 'Fruits',
        stock: 30
      },
      {
        vendorId: vendor2.id,
        name: 'Mangoes',
        description: 'Sweet seasonal mangoes',
        price: 150,
        unit: 'kg',
        category: 'Fruits',
        stock: 20
      }
    ]
  })

  // Create products for vendor 3 (tea and snacks)
  await db.product.createMany({
    data: [
      {
        vendorId: vendor3.id,
        name: 'Masala Tea',
        description: 'Hot masala tea',
        price: 10,
        unit: 'cup',
        category: 'Beverages',
        stock: 100
      },
      {
        vendorId: vendor3.id,
        name: 'Samosa',
        description: 'Fresh hot samosas',
        price: 15,
        unit: 'piece',
        category: 'Snacks',
        stock: 50
      },
      {
        vendorId: vendor3.id,
        name: 'Vada Pav',
        description: 'Mumbai style vada pav',
        price: 20,
        unit: 'piece',
        category: 'Snacks',
        stock: 30
      }
    ]
  })

  // Create announcements
  await db.announcement.createMany({
    data: [
      {
        vendorId: vendor1.id,
        title: 'Fresh Tomatoes Available!',
        content: 'Today we have fresh red tomatoes at just ₹20/kg. Limited stock available!'
      },
      {
        vendorId: vendor2.id,
        title: 'Seasonal Mangoes Are Here!',
        content: 'Get the sweetest mangoes of the season at ₹150/kg. Come early before they sell out!'
      },
      {
        vendorId: vendor3.id,
        title: 'Hot Tea Ready!',
        content: 'Start your day with our special masala tea. Open from 6 AM to 10 PM.'
      }
    ]
  })

  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await db.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await db.$disconnect()
    process.exit(1)
  })