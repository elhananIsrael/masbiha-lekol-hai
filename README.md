# Masbiha Lekol Hai (משביע לכל חי)

Full-stack e-commerce catalog and shopping cart built with **React**, **Material UI**, **Express**, and **MongoDB**.

## Features

- Product catalog with keyword search, category filtering, price-range slider, and sorting.
- Per-browser persistent shopping cart stored in `localStorage` with live summary and drawer view.
- Product details page (`/products/:_id`) with direct API fallback and not-found handling.
- Admin DataGrid (`/admin`) wired to `POST`, `PUT`, and `DELETE` endpoints on `/api/products`.
- Express API with input validation, safe regex escaping, ObjectId validation, rate limiting, and `/api/health`.

## Running with Docker

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- MongoDB: `localhost:27017`

## Running Locally

```bash
# Install root and client dependencies
npm install
cd client && npm install && cd ..

# Run both backend and frontend concurrently
npm run dev
```

## Tests

```bash
# Server validation tests
npm test

# Client tests
cd client && npm test -- --watchAll=false
```
