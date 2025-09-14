# Fanpit Spaces

Fanpit Spaces is a space booking platform built with Next.js 15. It lets users browse and book spaces in real time, while brand owners and staff can manage operations easily.

## Features

- Role-based access: Consumers, Brand Owners, Staff
- Space management with pricing and availability
- Real-time bookings and payments (Razorpay)
- Check-in / Check-out dashboard for staff
- Refunds and cancellations

## Tech Stack

- Next.js 15 (App Router), TypeScript, Tailwind CSS
- MongoDB Atlas with Mongoose
- JWT authentication (access + refresh tokens)
- Razorpay integration (payments + webhooks)
- UI with Radix + shadcn/ui
- Deployment on Vercel

## Getting Started

```bash
git clone <repo-url>
cd fanpit-spaces
npm install
