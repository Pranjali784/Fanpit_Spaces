<<<<<<< HEAD
# Fanpit Spaces - Space Booking Platform

A production-ready space booking platform built with Next.js 15, featuring role-based access control, Razorpay payments, and real-time booking management.

## 🚀 Features

### Core Functionality
- **Multi-role Authentication**: Consumer, Brand Owner, and Staff roles with JWT-based auth
- **Space Management**: CRUD operations for spaces with image uploads and pricing configuration
- **Booking System**: Real-time availability, dynamic pricing, and booking management
- **Payment Integration**: Secure Razorpay integration with webhooks and refund support
- **Check-in/Check-out**: Staff dashboard for managing daily operations

### User Roles

#### Consumer
- Browse spaces with real-time availability
- Make reservations with dynamic pricing
- Secure payment processing via Razorpay
- View and manage bookings
- Cancel bookings with automatic refunds

#### Brand Owner
- Create and manage spaces
- Configure complex pricing models (hourly, daily, peak/off-peak)
- View booking analytics and revenue
- Manage reservations and mark no-shows
- Handle refunds and cancellations

#### Staff
- Daily check-in/check-out dashboard
- Scan booking codes or manual entry
- Mark guests as checked-in, checked-out, or no-show
- Real-time booking status updates

## 🛠 Tech Stack

- **Frontend**: Next.js 15 App Router, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes with MongoDB
- **Database**: MongoDB Atlas with Mongoose ODM
- **Authentication**: JWT with access/refresh tokens
- **Payments**: Razorpay integration with webhooks
- **UI Components**: Radix UI with shadcn/ui
- **Deployment**: Vercel

## 📋 Environment Variables

Create a `.env.local` file with the following variables:

\`\`\`env
# Database
MONGODB_URI=your_mongodb_connection_string

# JWT Secrets
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_jwt_refresh_secret

# Razorpay
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
\`\`\`

## 🚀 Getting Started

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd fanpit-spaces
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Set up environment variables**
   - Copy `.env.example` to `.env.local`
   - Fill in your MongoDB URI and Razorpay credentials

4. **Seed demo data** (optional)
   \`\`\`bash
   node scripts/seed-demo-data.js
   \`\`\`

5. **Run the development server**
   \`\`\`bash
   npm run dev
   \`\`\`

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

\`\`\`
fanpit-spaces/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── spaces/        # Space management
│   │   ├── bookings/      # Booking operations
│   │   ├── payments/      # Razorpay integration
│   │   └── checkin/       # Check-in/out operations
│   ├── spaces/            # Space browsing and details
│   ├── booking/           # Booking flow
│   ├── dashboard/         # Brand owner dashboard
│   ├── checkin/           # Staff check-in dashboard
│   └── bookings/          # User booking management
├── components/            # Reusable UI components
├── lib/                   # Utility functions
├── models/                # MongoDB schemas
├── public/                # Static assets
└── scripts/               # Database seeding scripts
\`\`\`

## 🔐 Authentication Flow

1. **Registration/Login**: Email/password with role selection
2. **JWT Tokens**: Access token (15min) + Refresh token (7 days)
3. **Role-based Access**: Route protection based on user roles
4. **Token Refresh**: Automatic token renewal

## 💳 Payment Flow

1. **Booking Creation**: User selects space and time slot
2. **Price Calculation**: Dynamic pricing with peak/off-peak rates
3. **Razorpay Order**: Secure payment order creation
4. **Payment Processing**: Razorpay checkout integration
5. **Webhook Verification**: Payment status updates via webhooks
6. **Booking Confirmation**: Automatic status updates

## 🏗 Database Schema

### Users
- Authentication and profile information
- Role-based permissions (consumer, brand_owner, staff)

### Spaces
- Space details, pricing, and availability
- Owner relationship and amenities

### Bookings
- Reservation details and status tracking
- Payment information and check-in/out logs

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Token refresh

### Spaces
- `GET /api/spaces` - List all spaces
- `POST /api/spaces` - Create space (Brand Owner)
- `GET /api/spaces/[id]` - Get space details
- `PUT /api/spaces/[id]` - Update space (Brand Owner)

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/user-bookings` - User's bookings
- `PUT /api/bookings/[id]/cancel` - Cancel booking

### Payments
- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/payments/verify` - Verify payment
- `POST /api/payments/webhook` - Razorpay webhooks
- `POST /api/payments/refund` - Process refunds

## 🎨 Design System

- **Primary Color**: #8C52FF (Fanpit Purple)
- **Typography**: Blinker font family
- **Components**: shadcn/ui with Radix primitives
- **Responsive**: Mobile-first design approach

## 🚀 Deployment

The application is optimized for Vercel deployment:

1. **Connect to Vercel**
2. **Set environment variables** in Vercel dashboard
3. **Deploy** - Automatic builds on push

## 📊 Features Roadmap

### Completed ✅
- Multi-role authentication system
- Space management with pricing
- Booking flow with Razorpay payments
- Check-in/check-out dashboard
- Role-based access control

### Future Enhancements 🔮
- iCal/Google Calendar integration
- Advanced analytics dashboard
- Mobile app with QR code scanning
- Multi-language support
- Advanced reporting and insights

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is private and confidential. © 2025 Fanpit Technologies Private Limited.

## 📞 Support

For technical support or questions:
- Email: tech@fanpit.live
- Website: www.fanpit.live
=======
# Fanpit
>>>>>>> 799afec5a872a24897e9765a15541a1b81bb5acd
