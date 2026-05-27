# DJI Dronic World

Modern full-stack drone service center website built with React, Tailwind CSS, Express, SQLite, JWT auth, bcrypt, and multer image uploads.

## Features

- Premium responsive landing page with dark/light theme, sticky nav, animations, chatbot, WhatsApp button, testimonials, SEO metadata, and toast notifications.
- Supported drone model and parts catalog with search, category filtering, sorting, lazy loading, service estimate ranges, parts status, and booking modal.
- Service center cards for repair, batteries, calibration, firmware, cleaning, parts, flight testing, and training.
- Delivery tracking page with animated progress stages.
- Secure admin dashboard with JWT login, service item creation/deletion, image upload, analytics, bookings, parts status, and inventory overview.
- REST API with SQLite tables for users, products, services, enquiries, tracking, and categories.
- Production backend setup with env validation, CORS allow-listing, Helmet, compression, rate limiting, HPP protection, request IDs, centralized errors, readiness checks, Dockerfile, Procfile, and Render config.

## Folder Structure

```text
frontend/   React + Vite + Tailwind application
backend/    Node.js + Express + SQLite API
```

## Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create environment files:

```bash
copy backend\.env.example backend\.env
copy frontend\.env.example frontend\.env
```

3. Seed demo data into SQLite:

```bash
npm run seed
```

Default admin:

```text
Email: ashwinsathishkumar846@gmail.com
Password: Admin@12345
```

4. Run the backend:

```bash
npm run dev:backend
```

5. In another terminal, run the frontend:

```bash
npm run dev:frontend
```

Frontend: http://localhost:5173  
Backend API: http://localhost:5000/api

## Environment Variables

Backend:

```text
PORT=5000
NODE_ENV=development
SQLITE_PATH=data/dji-dronic-world.sqlite
JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173,https://your-production-frontend.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=300
UPLOAD_MAX_BYTES=5242880
ADMIN_NAME=Admin
ADMIN_EMAIL=ashwinsathishkumar846@gmail.com
ADMIN_PASSWORD=Admin@12345
```

Frontend:

```text
VITE_API_URL=http://localhost:5000/api
VITE_WHATSAPP_NUMBER=6383366458
VITE_CONTACT_EMAIL=ashwinsathishkumar846@gmail.com
```

## Production Notes

- Set `NODE_ENV=production`.
- Use a strong `JWT_SECRET`.
- Set `SQLITE_PATH` to the SQLite database file path.
- Set `CLIENT_URL` and `CORS_ORIGINS` to your real frontend domain.
- Start the API with `npm start --prefix backend`.
- Health check: `GET /api/health`.
- Readiness check: `GET /api/ready`.
- Docker deployment is supported with [backend/Dockerfile](backend/Dockerfile).
- Render deployment config is available at [backend/render.yaml](backend/render.yaml).
- For hosted production, attach persistent storage for the SQLite database and uploads, or migrate back to a managed database when traffic grows.
- Serve uploaded files from durable object storage for serious production traffic.
- Put the API behind HTTPS and set the frontend build output from `frontend/dist` on your hosting provider.
