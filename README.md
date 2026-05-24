# Hotel Booking System

A hotel booking admin panel built with Node.js, Express, MongoDB, React, and PrimeReact. Supports viewing users and hotels, creating and cancelling bookings, cascading filters, and exporting data to Excel.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Seed Data](#seed-data)
- [API Documentation](#api-documentation)
- [Frontend Pages](#frontend-pages)
- [Troubleshooting](#troubleshooting)

---

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Backend   | Node.js 18+, Express 4, Mongoose 8, MongoDB    |
| Frontend  | React 18, Vite 5, React Router 6, Axios        |
| UI        | PrimeReact 10, PrimeIcons                      |
| Export    | xlsx (server-side Excel generation)            |
| Dev tools | Nodemon (backend), Vite HMR (frontend)         |

---

## Features

- **Users** — paginated list with search by name, email, or phone
- **Hotels** — filter by name, state, city (cascading dropdown), star rating, and active status
- **Bookings** — create, cancel, and view bookings; filter by guest, hotel, status, and check-in date range; export to Excel
- **Business rules** — no past-date bookings, 9 PM cut-off for next-day bookings, duplicate booking prevention, hotel active-status check
- **Config-driven components** — `ReusableTable` and `ReusableFilter` shared across all pages
- **Responsive** — works on desktop, tablet, and mobile

---

## Project Structure

```
hotel-booking-system/
├── backend/
│   ├── seed/
│   │   └── seed.js                 # Database seeder
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── bookingController.js
│   │   │   ├── hotelController.js
│   │   │   ├── userController.js
│   │   │   ├── stateController.js
│   │   │   └── cityController.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js     # Global error handler
│   │   ├── models/
│   │   │   ├── Booking.js
│   │   │   ├── Hotel.js
│   │   │   ├── User.js
│   │   │   ├── State.js
│   │   │   └── City.js
│   │   └── routes/
│   │       ├── bookings.js
│   │       ├── hotels.js
│   │       ├── users.js
│   │       ├── states.js
│   │       └── cities.js
│   ├── .env.example
│   ├── package.json
│   └── server.js                   # Express entry point
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── index.js            # Axios client + all API functions
    │   ├── components/
    │   │   ├── ReusableTable.jsx   # Config-driven DataTable wrapper
    │   │   └── ReusableFilter.jsx  # Config-driven filter bar
    │   ├── pages/
    │   │   ├── UsersPage.jsx
    │   │   ├── HotelsPage.jsx
    │   │   └── BookingsPage.jsx
    │   ├── App.jsx                 # Router + navigation
    │   ├── main.jsx                # React entry point
    │   └── index.css               # Global styles + PrimeReact overrides
    ├── vite.config.js              # Vite config (proxies /api → localhost:4000)
    └── package.json
```

---

## Prerequisites

Make sure the following are installed before starting:

| Tool       | Minimum Version | Notes                                      |
|------------|-----------------|--------------------------------------------|
| Node.js    | 18.x            | Download from [nodejs.org](https://nodejs.org) |
| npm        | 9.x             | Comes with Node.js                         |
| MongoDB    | 6.x             | Local install **or** a free MongoDB Atlas cluster |

To verify your versions:

```bash
node --version   # should be v18+
npm --version    # should be 9+
mongod --version # if using local MongoDB
```

---

## Setup & Installation

### 1. Clone the repository

```bash
git clone <repo-url>
cd hotel-booking-system
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Open `backend/.env` and set your MongoDB connection string (see [Environment Variables](#environment-variables) below).

### 4. Install frontend dependencies

```bash
cd ../frontend
npm install
```

---

## Environment Variables

Create `backend/.env` from `backend/.env.example`. All variables are required.

```
# ── Server ──────────────────────────────────────────────
PORT=4000

# ── Database ────────────────────────────────────────────
# Option A: local MongoDB
MONGODB_URI=mongodb://localhost:27017/hotel_booking

# Option B: MongoDB Atlas
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/hotel_booking?retryWrites=true&w=majority

# ── App ─────────────────────────────────────────────────
# development | production
NODE_ENV=development
```

**Getting a MongoDB Atlas URI:**
1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster → Connect → Drivers → copy the connection string
3. Replace `<username>`, `<password>`, and the cluster subdomain in the URI

---

## Running the Project

Both the backend and frontend must run simultaneously. Open two terminal windows.

### Terminal 1 — Backend

```bash
cd backend

# Seed the database first (creates states, cities, users, hotels, bookings)
npm run seed

# Start the development server with hot-reload
npm run dev
```

The API will be available at `http://localhost:4000`.

### Terminal 2 — Frontend

```bash
cd frontend
npm run dev
```

The app will open at `http://localhost:3000`.  
Vite automatically proxies all `/api/*` requests to `http://localhost:4000`, so no CORS configuration is needed during development.

### Production build

```bash
# Backend
cd backend
npm start

# Frontend — build static assets
cd frontend
npm run build     # outputs to frontend/dist/
npm run preview   # preview the production build locally
```

---

## Seed Data

Running `npm run seed` from the `backend/` directory **clears all existing data** and inserts:

| Collection | Count | Details                                                       |
|------------|-------|---------------------------------------------------------------|
| States     | 8     | Maharashtra, Delhi, Karnataka, Tamil Nadu, Rajasthan, Goa, Gujarat, Kerala |
| Cities     | 16    | 2 per state                                                   |
| Users      | 10    | Indian names, emails, phone numbers                           |
| Hotels     | 12    | Mix of 3–5 star ratings; 11 active, 1 inactive               |
| Bookings   | 12    | Mix of Confirmed (future dates), Completed (past), Cancelled  |

```bash
cd backend
npm run seed
```

> **Warning:** The seed script is destructive — it drops all documents from the five collections before inserting fresh data.

---

## API Documentation

**Base URL:** `http://localhost:4000/api`

All successful responses follow this envelope:

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```

Error responses:

```json
{
  "success": false,
  "message": "Human-readable error message"
}
```

---

### Users

#### `GET /api/users/getUserList`

Returns a paginated list of users with optional search and sorting.

**Query Parameters**

| Parameter  | Type   | Default    | Description                              |
|------------|--------|------------|------------------------------------------|
| page       | number | 1          | Page number                              |
| limit      | number | 10         | Records per page                         |
| search     | string | —          | Case-insensitive match on name, email, or phone |
| sortBy     | string | createdAt  | Field to sort by                         |
| sortOrder  | string | desc       | `asc` or `desc`                          |

**Example Request**

```
GET /api/users/getUserList?page=1&limit=10&search=john&sortBy=name&sortOrder=asc
```

**Example Response**

```json
{
  "success": true,
  "data": [
    {
      "_id": "64a1b2c3d4e5f6a7b8c9d0e1",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "phone": "9876543210",
      "address": "123 Main St, Mumbai",
      "createdAt": "2024-01-15T08:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

---

### Hotels

#### `GET /api/hotels/getHotelList`

Returns a paginated list of hotels with optional filters.

**Query Parameters**

| Parameter | Type    | Default   | Description                                    |
|-----------|---------|-----------|------------------------------------------------|
| page      | number  | 1         | Page number                                    |
| limit     | number  | 10        | Records per page                               |
| search    | string  | —         | Case-insensitive match on hotel name           |
| state     | string  | —         | Filter by state name (e.g. `Maharashtra`)      |
| city      | string  | —         | Filter by city name (e.g. `Mumbai`)            |
| rating    | number  | —         | Filter by exact star rating (1–5)              |
| isActive  | boolean | —         | `true` for active hotels, `false` for inactive |
| sortBy    | string  | createdAt | Field to sort by                               |
| sortOrder | string  | desc      | `asc` or `desc`                                |

**Example Request**

```
GET /api/hotels/getHotelList?state=Maharashtra&city=Mumbai&rating=5&isActive=true
```

**Example Response**

```json
{
  "success": true,
  "data": [
    {
      "_id": "64a1b2c3d4e5f6a7b8c9d0e2",
      "name": "The Grand Mumbai",
      "location": "Marine Lines",
      "city": "Mumbai",
      "state": "Maharashtra",
      "country": "India",
      "rating": 5,
      "amenities": ["WiFi", "Pool", "Gym", "Spa"],
      "pricePerNight": 8500,
      "description": "Luxury hotel in the heart of Mumbai",
      "isActive": true,
      "createdAt": "2024-01-10T10:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

---

### Bookings

#### `GET /api/bookings/getBookings`

Returns a paginated list of bookings with guest and hotel details populated.  
Pass `download=true` to export the entire filtered result set as an Excel file.

**Query Parameters**

| Parameter   | Type   | Default   | Description                                               |
|-------------|--------|-----------|-----------------------------------------------------------|
| page        | number | 1         | Page number (ignored when `download=true`)                |
| limit       | number | 10        | Records per page (ignored when `download=true`)           |
| userId      | string | —         | Filter by user `_id`                                      |
| hotelId     | string | —         | Filter by hotel `_id`                                     |
| status      | number | —         | `0` = Confirmed, `1` = Cancelled, `2` = Completed         |
| checkInFrom | string | —         | ISO date string — start of check-in date range            |
| checkInTo   | string | —         | ISO date string — end of check-in date range              |
| sortBy      | string | createdAt | Field to sort by                                          |
| sortOrder   | string | desc      | `asc` or `desc`                                           |
| download    | boolean| false     | When `true`, returns an `.xlsx` file instead of JSON      |

**Booking Status Values**

| Value | Meaning   |
|-------|-----------|
| 0     | Confirmed |
| 1     | Cancelled |
| 2     | Completed |

**Example Request (JSON)**

```
GET /api/bookings/getBookings?status=0&checkInFrom=2025-06-01&checkInTo=2025-06-30
```

**Example Response**

```json
{
  "success": true,
  "data": [
    {
      "_id": "64a1b2c3d4e5f6a7b8c9d0e3",
      "userId": {
        "_id": "64a1b2c3d4e5f6a7b8c9d0e1",
        "name": "John Doe",
        "email": "john.doe@example.com",
        "phone": "9876543210"
      },
      "hotelId": {
        "_id": "64a1b2c3d4e5f6a7b8c9d0e2",
        "name": "The Grand Mumbai",
        "location": "Marine Lines",
        "city": "Mumbai",
        "state": "Maharashtra"
      },
      "checkInDate": "2025-06-15T00:00:00.000Z",
      "numberOfGuests": 2,
      "status": 0,
      "specialRequests": "Late check-in",
      "bookingDate": "2025-05-20T14:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

**Example Request (Excel Export)**

```
GET /api/bookings/getBookings?status=0&download=true
```

Returns an `.xlsx` file with columns: Guest Name, Email, Phone, Hotel Name, Location, City, State, Check-in Date, Guests, Status, Special Requests, Booking Date.

---

#### `POST /api/bookings/createBooking`

Creates a new booking with status `Confirmed`.

**Request Body**

```json
{
  "userId": "64a1b2c3d4e5f6a7b8c9d0e1",
  "hotelId": "64a1b2c3d4e5f6a7b8c9d0e2",
  "checkinDate": "2025-06-15",
  "guestCount": 2,
  "requirements": "High floor room preferred"
}
```

| Field        | Type   | Required | Description                        |
|--------------|--------|----------|------------------------------------|
| userId       | string | Yes      | Valid user `_id`                   |
| hotelId      | string | Yes      | Valid hotel `_id`                  |
| checkinDate  | string | Yes      | ISO date string (YYYY-MM-DD)       |
| guestCount   | number | Yes      | Number of guests (≥ 1)             |
| requirements | string | No       | Special requests                   |

**Business Rules**

- Check-in date cannot be in the past
- If current time is after 9 PM, bookings for the next day are not allowed
- Duplicate active booking (same user + hotel + date) is rejected
- Hotel must be active (`isActive: true`)

**Success Response (201)**

```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0e3",
    "userId": { "name": "John Doe", "email": "john.doe@example.com", "phone": "9876543210" },
    "hotelId": { "name": "The Grand Mumbai", "location": "Marine Lines", "city": "Mumbai", "state": "Maharashtra" },
    "checkInDate": "2025-06-15T00:00:00.000Z",
    "numberOfGuests": 2,
    "status": 0,
    "specialRequests": "High floor room preferred",
    "bookingDate": "2025-05-24T10:00:00.000Z"
  }
}
```

**Error Responses**

| HTTP Status | Condition                                         |
|-------------|---------------------------------------------------|
| 400         | Missing required fields                           |
| 400         | Check-in date is in the past                      |
| 400         | Past 9 PM — cannot book for tomorrow              |
| 400         | Duplicate active booking exists                   |
| 404         | User not found                                    |
| 404         | Hotel not found or inactive                       |

---

#### `POST /api/bookings/:bookingId/cancel`

Cancels a confirmed booking. Only bookings with status `0` (Confirmed) can be cancelled.

**URL Parameter**

| Parameter | Type   | Description        |
|-----------|--------|--------------------|
| bookingId | string | Booking `_id`      |

**Success Response (200)**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0e3",
    "status": 1,
    ...
  }
}
```

**Error Responses**

| HTTP Status | Condition                                      |
|-------------|------------------------------------------------|
| 400         | Booking is already cancelled or completed      |
| 404         | Booking not found                              |

---

#### `GET /api/bookings/getBookedUsers`

Returns a list of users who have at least one booking. Used to populate the Guest filter dropdown on the Bookings page.

**Example Response**

```json
{
  "success": true,
  "data": [
    { "_id": "64a1b2c3d4e5f6a7b8c9d0e1", "name": "John Doe" },
    { "_id": "64a1b2c3d4e5f6a7b8c9d0e4", "name": "Priya Sharma" }
  ]
}
```

---

### Reference Data

#### `GET /api/state`

Returns all states sorted by name.

**Example Response**

```json
{
  "success": true,
  "data": [
    { "_id": "...", "name": "Delhi", "code": "DL" },
    { "_id": "...", "name": "Goa", "code": "GA" },
    { "_id": "...", "name": "Gujarat", "code": "GJ" }
  ]
}
```

#### `GET /api/city`

Returns all cities, optionally filtered by state. Used for the cascading city dropdown on the Hotels page.

**Query Parameters**

| Parameter | Type   | Description                                    |
|-----------|--------|------------------------------------------------|
| state     | string | Filter cities by state name (e.g. `Karnataka`) |

**Example Request**

```
GET /api/city?state=Karnataka
```

**Example Response**

```json
{
  "success": true,
  "data": [
    { "_id": "...", "name": "Bengaluru", "state": "Karnataka" },
    { "_id": "...", "name": "Mysuru", "state": "Karnataka" }
  ]
}
```

---

## Frontend Pages

### Users (`/users`)

- Paginated table of all registered users
- Search by name, email, or phone (press Enter or click Apply)
- Sortable columns: Name, Email, Created Date

### Hotels (`/hotels`)

- Paginated table of hotels with location and rating
- Filters: name search, state dropdown, city dropdown (reloads on state change), star rating (1–5), status (Active / Inactive)
- Sortable columns: Hotel Name, City, Rating
- Star rating rendered visually; status shown as colored badge

### Bookings (`/bookings`)

- Paginated table of all bookings with guest and hotel info
- Filters: Guest dropdown, Hotel dropdown, Status, Check-in date range
- **View** — opens a detail dialog with full booking info
- **Cancel** — available only for Confirmed bookings; asks for confirmation before cancelling
- **New Booking** — opens a create dialog; enforces the 9 PM cut-off rule on the date picker
- **Export** — downloads current filtered results as an Excel file

---

## Troubleshooting

### MongoDB connection refused

Make sure MongoDB is running locally:

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux (systemd)
sudo systemctl start mongod
```

Or switch to MongoDB Atlas and update `MONGODB_URI` in your `.env`.

### Port already in use

Change the port in `backend/.env` (`PORT=4001`) and update the Vite proxy in `frontend/vite.config.js`:

```js
proxy: {
  '/api': 'http://localhost:4001'
}
```

### Seed script fails

Ensure the `MONGODB_URI` in your `.env` is correct and MongoDB is reachable before running `npm run seed`.

### Frontend shows no data

1. Confirm the backend is running on the correct port (`npm run dev` in `backend/`)
2. Check the browser console for network errors
3. Verify the Vite proxy in `frontend/vite.config.js` targets the right port
