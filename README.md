# FlashFeast 🍔 — 3D Food Customization & Real-Time Ordering Platform

FlashFeast is a full-stack food-ordering application that transforms the traditional food-ordering experience through interactive 3D food customization, real-time order tracking, secure online payments, and intelligent inventory management.

Customers can explore a multi-cuisine menu, customize dishes ingredient by ingredient using an interactive 3D builder, place orders, make online payments, and track their orders in real time.

Built with React, TypeScript, Node.js, PostgreSQL, Redis, and Three.js, FlashFeast combines modern frontend experiences with robust backend engineering.

---

## ✨ Key Features

### 🍔 Customer Experience
- Explore 15 dishes across 8 different cuisines.
- Interactive 3D food customization.
- Add or remove eligible ingredients.
- Dynamic customization pricing.
- Nutrition and allergen information.
- Shopping cart and seamless checkout.
- Phone-number OTP authentication.
- Secure Razorpay payment integration.
- Real-time order tracking.
- Estimated preparation time.
- Responsive and animated user interface.

### ⚡ Advanced Backend Engineering
- Server-side price calculation and validation.
- Atomic inventory reservation using Redis Lua scripts.
- Idempotent checkout to prevent duplicate order creation.
- Razorpay payment signature verification.
- Webhook-based payment confirmation.
- PostgreSQL transactions and row-level locking.
- Controlled order state transitions.
- Order event history and transactional outbox pattern.
- Real-time event broadcasting using Socket.IO.
- Automatic expiration of unpaid orders.
- Automatic inventory release after expired reservations.
- Redis-backed API rate limiting.

### 📊 Admin Dashboard
- Revenue analytics.
- Order statistics.
- Cancellation rate monitoring.
- Popular dishes tracking.
- Live order management.
- Controlled order status updates.
- Admin-protected API access.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS |
| 3D Graphics | Three.js, React Three Fiber, Drei |
| Animations | Framer Motion, Lenis |
| State Management | Zustand |
| Routing | React Router |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL |
| Caching & Inventory | Redis, Lua Scripts, ioredis |
| Payments | Razorpay |
| Authentication | OTP Authentication, Twilio Verify |
| Real-Time Communication | Socket.IO |
| Validation | Zod |
| Security | Helmet, CORS, Authentication & Rate-Limiting Middleware |
| Containerization | Docker, Docker Compose |

---

## 🧠 System Architecture & Workflow

FlashFeast uses a structured order-processing workflow designed to maintain consistency across payments, inventory, and order management.

1. **Dish Selection:** Customers browse the menu and select their preferred dishes.
2. **3D Customization:** Customers customize supported dishes by adding or removing ingredients.
3. **Price Validation:** The backend independently calculates the final price using trusted catalog data.
4. **Inventory Reservation:** Redis Lua scripts atomically reserve the required inventory. If any item is unavailable, the entire reservation fails.
5. **Order Creation:** The backend creates the Razorpay order and persists the order and its items in a PostgreSQL transaction.
6. **Payment Verification:** Razorpay payment signatures and webhook signatures are verified on the server.
7. **Order Processing:** Valid payments move orders through controlled state transitions.
8. **Real-Time Updates:** Socket.IO broadcasts order updates through the transactional outbox relay.
9. **Inventory Recovery:** Unpaid orders expire automatically, and their reserved inventory is released.

### Order Lifecycle

`PENDING_PAYMENT` → `PAID` → `ACCEPTED` → `PREPARING` → `READY` → `PICKED_UP`

Orders may also transition to `CANCELLED` or `EXPIRED` according to the backend's permitted transition rules.

---

## 🔐 Security & Reliability

FlashFeast incorporates several backend mechanisms to improve transaction safety and application reliability.

- **Atomic Inventory Management:** Redis Lua scripts ensure all-or-nothing inventory reservation.
- **Idempotent Checkout:** Prevents duplicate order creation when checkout requests are retried.
- **Payment Verification:** Server-side verification of Razorpay checkout and webhook signatures.
- **Database Consistency:** PostgreSQL transactions and row-level locking protect concurrent order operations.
- **Controlled Order Transitions:** Prevents invalid order status changes.
- **Automatic Reservation Expiry:** Releases inventory when pending payments expire.
- **Rate Limiting:** Redis-backed request rate limiting.
- **Admin Protection:** Admin APIs require a configured admin key.

---

## 📂 Project Structure

```text
flashfeast/
│
├── server/
│   ├── src/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── config.ts
│   │   ├── db.ts
│   │   ├── schema.sql
│   │   ├── seed.ts
│   │   └── socket.ts
│   │
│   ├── .env.example
│   └── docker-compose.yml
│
├── web/
│   ├── src/
│   │   ├── components/
│   │   ├── data/
│   │   ├── lib/
│   │   ├── pages/
│   │   └── store/
│   │
│   └── .env.example
│
├── Dockerfile
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js 22 or a compatible recent version.
- npm.
- Docker Desktop.
- Razorpay test-mode account and API keys.
- Optional: Twilio Verify credentials for SMS-based OTP delivery.

### 1. Clone the Repository

```bash
git clone https://github.com/anjalikeshri26/FlashFeast.git
cd FlashFeast
```

### 2. Start PostgreSQL and Redis

```bash
cd server
docker compose up -d
```

### 3. Configure Backend Environment

Create your environment file:

```bash
cp .env.example .env
```

Configure the required database, Redis, Razorpay, webhook, and admin credentials.

Install dependencies and initialize the backend:

```bash
npm install
npm run db:init
npm run dev
```

Backend runs by default at:

`http://localhost:4000`

Health endpoint:

`http://localhost:4000/api/health`

### 4. Configure Frontend

Open a new terminal:

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

Configure the frontend API URL:

```env
VITE_API_URL=http://localhost:4000
```

Frontend runs by default at:

`http://localhost:5173`

### 5. Configure OTP Authentication

For local development, Twilio credentials can be left empty. The development OTP fallback prints the generated OTP in the backend terminal.

For SMS-based verification, configure:

```env
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_VERIFY_SID=
```

Production requires Twilio Verify configuration.

### 6. Configure Razorpay Payments

Configure the following environment variables.

Backend:

```env
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

Frontend:

```env
VITE_RAZORPAY_KEY_ID=
```

For local webhook testing, expose the backend through a secure tunnel and configure:

```text
https://YOUR_TUNNEL_HOST/api/payments/webhook
```

Subscribe to the `payment.captured` event and configure the matching webhook secret.

**Important:** Use Razorpay test credentials during development. Never expose secret keys in frontend code or commit them to GitHub.

---

## 🔌 API Overview

All API routes are prefixed with `/api`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/auth/otp` | Request phone OTP |
| POST | `/auth/verify` | Verify OTP and create session |
| GET | `/menu/availability` | Retrieve menu availability |
| POST | `/checkout` | Create order and reserve inventory |
| POST | `/payments/verify` | Verify payment signature |
| POST | `/payments/webhook` | Process Razorpay webhook |
| GET | `/orders/:id` | Retrieve order details and history |
| PATCH | `/orders/:id/status` | Update order status |
| GET | `/admin/stats` | Retrieve dashboard analytics |

Authentication uses bearer session tokens. Admin requests use the `x-admin-key` header.

---

## 🐳 Docker

Build the application image from the repository root:

```bash
docker build -t flashfeast .
```

The root Dockerfile builds the frontend and starts the backend. PostgreSQL and Redis are separate services and can be started using the provided Docker Compose configuration.

Ensure the required environment variables and service connections are configured before running the container.

---

## 📋 Available Scripts

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm start` | Start backend server |
| `npm run db:init` | Initialize database and seed catalog |
| `npm run typecheck` | Run TypeScript type checking |

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production frontend |
| `npm run preview` | Preview production build |

---

## 🧪 Testing & Validation

The application has been manually tested by the developer across its implemented features and workflows.

The repository does not currently include a dedicated automated unit or integration test suite. Automated testing and additional production-level reliability validation remain future improvements.

---

## 🔮 Future Improvements

- Automated unit and integration testing.
- CI/CD pipeline using GitHub Actions.
- Advanced analytics and reporting.
- Enhanced monitoring and structured logging.
- Further optimization of real-time order processing.
- Additional payment and refund workflow validation.

---

## 👨‍💻 Project Information

**Project:** FlashFeast V3  
**Category:** Full-Stack Web Development  
**Focus:** 3D Food Customization, E-Commerce, Backend Engineering, Real-Time Systems

---

## ⭐ Support

If you find this project interesting, consider giving the repository a star ⭐.

Built with passion, creativity, and modern web technologies. 🍔
