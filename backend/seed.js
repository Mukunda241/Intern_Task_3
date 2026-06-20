const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected for seeding');
};

const seedData = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany();
  await Product.deleteMany();
  await Order.deleteMany();
  console.log('Cleared existing data');

  // Create admin user (password is hashed automatically by the User model's pre-save hook)
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@shopwave.com',
    password: 'admin123',
    role: 'admin'
  });

  // Create regular user
  const user = await User.create({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'user123',
    role: 'user'
  });

  console.log('Users created');

  // Create products
  const products = [
    {
      name: 'Wireless Noise-Cancelling Headphones',
      description: 'Premium over-ear headphones with active noise cancellation, 30-hour battery life, and studio-quality sound. Perfect for music lovers and professionals.',
      price: 299.99,
      originalPrice: 399.99,
      category: 'Electronics',
      brand: 'SoundElite',
      images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'],
      stock: 45,
      ratings: 4.5,
      numReviews: 128,
      featured: true,
      seller: admin._id,
      tags: ['headphones', 'wireless', 'noise-cancelling']
    },
    {
      name: 'Smart Watch Pro X',
      description: 'Advanced smartwatch with health monitoring, GPS, AMOLED display, and 7-day battery. Tracks your fitness goals and keeps you connected.',
      price: 449.99,
      originalPrice: 549.99,
      category: 'Electronics',
      brand: 'TechWear',
      images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'],
      stock: 30,
      ratings: 4.7,
      numReviews: 95,
      featured: true,
      seller: admin._id,
      tags: ['smartwatch', 'fitness', 'wearable']
    },
    {
      name: 'Ultra HD 4K Camera',
      description: 'Professional mirrorless camera with 45MP sensor, 4K video recording, weather sealing, and advanced autofocus system for stunning photography.',
      price: 1299.99,
      originalPrice: 1599.99,
      category: 'Electronics',
      brand: 'PhotoPro',
      images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500'],
      stock: 15,
      ratings: 4.8,
      numReviews: 67,
      featured: true,
      seller: admin._id,
      tags: ['camera', '4k', 'photography']
    },
    {
      name: 'Premium Running Shoes',
      description: 'Lightweight and responsive running shoes with advanced cushioning technology, breathable mesh upper, and durable rubber outsole for all terrains.',
      price: 129.99,
      originalPrice: 159.99,
      category: 'Sports',
      brand: 'SpeedStep',
      images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'],
      stock: 80,
      ratings: 4.4,
      numReviews: 203,
      featured: true,
      seller: admin._id,
      tags: ['shoes', 'running', 'sports']
    },
    {
      name: 'Organic Cotton Hoodie',
      description: 'Sustainably made from 100% organic cotton. Ultra-soft, comfortable hoodie perfect for everyday wear. Available in multiple colors.',
      price: 79.99,
      originalPrice: 99.99,
      category: 'Clothing',
      brand: 'EcoWear',
      images: ['https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=500'],
      stock: 120,
      ratings: 4.3,
      numReviews: 156,
      featured: false,
      seller: admin._id,
      tags: ['hoodie', 'organic', 'clothing']
    },
    {
      name: 'Mechanical Gaming Keyboard',
      description: 'Professional RGB mechanical keyboard with Cherry MX switches, per-key lighting, N-key rollover, and aluminum frame for competitive gaming.',
      price: 159.99,
      originalPrice: 199.99,
      category: 'Electronics',
      brand: 'GameForce',
      images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500'],
      stock: 55,
      ratings: 4.6,
      numReviews: 89,
      featured: false,
      seller: admin._id,
      tags: ['keyboard', 'gaming', 'mechanical']
    },
    {
      name: 'Yoga Mat Premium',
      description: 'Non-slip, eco-friendly yoga mat with alignment lines, 6mm thickness for joint support, and carrying strap. Perfect for yoga, pilates, and floor exercises.',
      price: 49.99,
      originalPrice: 69.99,
      category: 'Sports',
      brand: 'ZenFit',
      images: ['https://images.unsplash.com/photo-1601925228074-d8d99e2b8fc0?w=500'],
      stock: 200,
      ratings: 4.5,
      numReviews: 312,
      featured: false,
      seller: admin._id,
      tags: ['yoga', 'fitness', 'mat']
    },
    {
      name: 'Stainless Steel Water Bottle',
      description: 'Double-wall vacuum insulated bottle keeps drinks cold 24hrs or hot 12hrs. BPA-free, leak-proof lid, and elegant matte finish. 32oz capacity.',
      price: 34.99,
      originalPrice: 44.99,
      category: 'Sports',
      brand: 'HydraFlow',
      images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500'],
      stock: 150,
      ratings: 4.4,
      numReviews: 445,
      featured: false,
      seller: admin._id,
      tags: ['bottle', 'hydration', 'eco']
    },
    {
      name: 'JavaScript: The Good Parts',
      description: 'Discover the beautiful, elegant, lightweight and highly expressive language that is JavaScript. Essential reading for every web developer.',
      price: 29.99,
      originalPrice: 39.99,
      category: 'Books',
      brand: "O'Reilly",
      images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500'],
      stock: 75,
      ratings: 4.6,
      numReviews: 521,
      featured: false,
      seller: admin._id,
      tags: ['javascript', 'programming', 'books']
    },
    {
      name: 'Scented Soy Candle Set',
      description: 'Set of 3 handcrafted soy wax candles with essential oils. Long burn time of 45+ hours each. Perfect for relaxation and home decor.',
      price: 44.99,
      originalPrice: 59.99,
      category: 'Home & Garden',
      brand: 'ScentHaven',
      images: ['https://images.unsplash.com/photo-1602928321679-560bb453f190?w=500'],
      stock: 90,
      ratings: 4.7,
      numReviews: 178,
      featured: false,
      seller: admin._id,
      tags: ['candles', 'home', 'aromatherapy']
    },
    {
      name: 'Portable Bluetooth Speaker',
      description: '360° sound, 20W output, IPX7 waterproof, 15-hour battery. Connects to two devices simultaneously. Perfect for outdoor adventures.',
      price: 89.99,
      originalPrice: 119.99,
      category: 'Electronics',
      brand: 'SoundWave',
      images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500'],
      stock: 60,
      ratings: 4.5,
      numReviews: 267,
      featured: true,
      seller: admin._id,
      tags: ['speaker', 'bluetooth', 'portable']
    },
    {
      name: 'Ceramic Coffee Mug Set',
      description: 'Set of 4 handmade ceramic mugs, 14oz each. Microwave and dishwasher safe. Minimalist design with a comfortable handle.',
      price: 39.99,
      originalPrice: 54.99,
      category: 'Home & Garden',
      brand: 'CeramiCraft',
      images: ['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500'],
      stock: 110,
      ratings: 4.3,
      numReviews: 89,
      featured: false,
      seller: admin._id,
      tags: ['mugs', 'coffee', 'ceramic']
    }
  ];

  const createdProducts = await Product.insertMany(products);
  console.log(`${createdProducts.length} products created`);

  console.log('\n=== Seed Data Complete ===');
  console.log('Admin: admin@shopwave.com / admin123');
  console.log('User:  john@example.com / user123');
  console.log('=========================\n');

  process.exit(0);
};

seedData().catch(err => {
  console.error(err);
  process.exit(1);
});
