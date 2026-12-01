# Amardeep Dupatta House – Full Stack Website

A React + Vite storefront and Express + MongoDB backend.

## Requirements
- Node.js 18+
- MongoDB local service or MongoDB Atlas connection

## Backend
```bash
cd backend
copy .env.example .env
npm install
```
Edit `backend/.env` and set `MONGO_URI`, a strong `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
Then run:
```bash
npm run seed:admin
npm run dev
```
Backend: http://localhost:5000
Health check: http://localhost:5000/api/health

## Frontend
Open a second terminal:
```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```
Frontend: http://localhost:5173
Admin: http://localhost:5173/admin

## React JSX runtime repair
All frontend `.jsx` files explicitly import React, and Vite is configured with the automatic JSX runtime to prevent `React is not defined` errors. If you previously ran the app, stop Vite with Ctrl+C and restart it after installing dependencies.

## Notes
- Checkout currently supports Cash on Delivery/manual confirmation; no online payment gateway is configured.
- Product image uploads use local `backend/uploads` storage.
- Run and test the app locally before deployment. Configure HTTPS, strong secrets, backups, rate limiting and production image storage before going live.
