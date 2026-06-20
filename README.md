# ShopWave — E-Commerce Web Application

A full-stack online store with product catalog, shopping cart, checkout, order tracking,
and a role-based admin dashboard. Built with the MERN stack (MongoDB, Express, React, Node.js).

![Tech](https://img.shields.io/badge/stack-MERN-6366f1)

## ✨ Features

### Customer-facing
- Browse products with search, category filters, price range, and sorting
- Product detail pages with image gallery, ratings, and customer reviews
- Shopping cart (persisted in localStorage) with quantity controls
- 2-step checkout flow with shipping address and payment method selection
- Order history with expandable order details and live status tracking
- User profile management (name, shipping address)

### Admin
- Dashboard with revenue, order, and user stats
- Full product CRUD (create, edit, delete, feature/unfeature)
- Order management — view all orders and update status (pending → processing → shipped → delivered)
- User management — view all users, delete non-admin accounts

### Platform
- JWT authentication with role-based access control (`user` / `admin`)
- Passwords hashed with bcrypt
- RESTful API (Node/Express) backed by MongoDB (Mongoose)
- Responsive UI (mobile, tablet, desktop) with no external CSS framework

---

## 📁 Project Structure

```
ecommerce/
├── backend/                 # Node.js + Express + MongoDB API
│   ├── config/db.js         # MongoDB connection
│   ├── models/               # Mongoose schemas: User, Product, Order
│   ├── controllers/          # Route handler logic
│   ├── routes/                # Express routers
│   ├── middleware/auth.js     # JWT auth + role authorization
│   ├── seed.js                 # Seeds demo users + 12 sample products
│   ├── server.js               # App entry point
│   └── .env                    # Environment variables (already filled for local dev)
│
└── frontend/                # React (Create React App)
    ├── src/
    │   ├── components/        # Navbar, Footer, ProductCard
    │   ├── context/            # AuthContext, CartContext
    │   ├── pages/               # Home, Products, ProductDetail, Cart, Checkout,
    │   │                          Login, Register, Orders, Profile, Admin
    │   └── utils/api.js          # Axios instance with JWT interceptor
    └── public/index.html
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or later
- A MongoDB database — either:
  - **Local**: [Install MongoDB Community Edition](https://www.mongodb.com/docs/manual/installation/) and run `mongod`, or
  - **Cloud (recommended, free)**: Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)

### 1. Backend Setup

```bash
cd backend
npm install
```

Open `.env` and set `MONGODB_URI`:

```env
# Local MongoDB
MONGODB_URI=mongodb://localhost:27017/ecommerce

# OR MongoDB Atlas (replace with your connection string)
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/ecommerce
```

Seed the database with demo data (2 users + 12 products):

```bash
npm run seed
```

> If `npm run seed` isn't recognized, run `node seed.js` directly.

This prints demo login credentials:
```
Admin: admin@shopwave.com / admin123
User:  john@example.com / user123
```

Start the API server:

```bash
npm start          # production
npm run dev         # development (auto-restart with nodemon, requires npm install -D nodemon)
```

The API runs at **http://localhost:5000**. Verify it's up:
```bash
curl http://localhost:5000/api/health
```

### 2. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
npm start
```

The app opens at **http://localhost:3000** and proxies API calls to the backend automatically.

---

## 🔑 Demo Accounts

| Role  | Email                 | Password   |
|-------|------------------------|------------|
| Admin | admin@shopwave.com    | admin123   |
| User  | john@example.com       | user123    |

You can also click **"Try as User"** / **"Try as Admin"** on the login page to autofill these.

---

## 🛠️ API Overview

All endpoints are prefixed with `/api`.

### Auth (`/api/auth`)
| Method | Endpoint        | Access  | Description              |
|--------|------------------|---------|---------------------------|
| POST   | `/register`       | Public  | Create a new account      |
| POST   | `/login`           | Public  | Log in, returns JWT       |
| GET    | `/me`               | Private | Get current user          |
| PUT    | `/profile`          | Private | Update name/address       |
| GET    | `/users`             | Admin   | List all users            |
| DELETE | `/users/:id`          | Admin   | Delete a user              |

### Products (`/api/products`)
| Method | Endpoint            | Access  | Description                          |
|--------|-----------------------|---------|----------------------------------------|
| GET    | `/`                     | Public  | List products (filter/sort/paginate)  |
| GET    | `/categories`            | Public  | List distinct categories               |
| GET    | `/:id`                    | Public  | Get one product                        |
| POST   | `/`                         | Admin   | Create product                          |
| PUT    | `/:id`                       | Admin   | Update product                          |
| DELETE | `/:id`                        | Admin   | Delete product                          |
| POST   | `/:id/reviews`                  | Private | Add/update a review                     |

### Orders (`/api/orders`)
| Method | Endpoint            | Access  | Description                  |
|--------|-----------------------|---------|--------------------------------|
| POST   | `/`                     | Private | Place an order                |
| GET    | `/myorders`              | Private | Current user's orders         |
| GET    | `/stats`                  | Admin   | Dashboard stats                |
| GET    | `/`                          | Admin   | List all orders                |
| GET    | `/:id`                        | Private | Get one order (owner/admin)    |
| PUT    | `/:id/status`                   | Admin   | Update order status            |

---

## 🧰 Tech Stack

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs
**Frontend:** React 18, React Router v6, Axios, react-hot-toast, lucide-react icons

---

## 📝 Notes

- The cart is stored in `localStorage`, so it persists across page reloads but is per-browser.
- Free shipping is automatically applied to orders over $100; otherwise a flat $9.99 fee applies (10% tax is calculated on the items subtotal).
- Product stock is decremented at order time and is not currently restored on cancellation — update `orderController.js` if you need that behavior.
- For production, replace the `JWT_SECRET` in `.env` with a long, random value and set `NODE_ENV=production`.
