# Hotel Booking Management System

A full-stack hotel booking admin panel built with **Node.js + Express + MongoDB** on the backend and **React + PrimeReact** on the frontend.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Database Seed](#database-seed)
- [API Documentation](#api-documentation)
- [Frontend Overview](#frontend-overview)

---

## Prerequisites

| Tool    | Minimum Version                                      |
| ------- | ---------------------------------------------------- |
| Node.js | 18.x                                                 |
| npm     | 9.x                                                  |
| MongoDB | 6.x local **or** a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string |

---

## Project Structure

```
hotel-booking-system/
├── backend/
│   ├── seed/
│   │   └── seed.js               # Database seed script
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── bookingController.js
│   │   │   ├── hotelController.js
│   │   │   ├── userController.js
│   │   │   ├── stateController.js
│   │   │   └── cityController.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js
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
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/                  # Centralised Axios API layer
    │   ├── components/
    │   │   ├── ReusableTable.jsx
    │   │   └── ReusableFilter.jsx
    │   ├── pages/
    │   │   ├── UsersPage.jsx
    │   │   ├── HotelsPage.jsx
    │   │   └── BookingsPage.jsx
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js            # Proxies /api → http://localhost:4000
```

---

## Quick Start

### 1. Clone the repository

```bash
git clone <repo-url>
cd hotel-booking-system
```

### 2. Backend setup

```bash
cd backend

# Install dependencies
npm install

# Create your local environment file
cp .env.example .env
# Edit .env if you need a different port or a MongoDB Atlas URI

# Seed the database (states, cities, hotels, users, bookings)
npm run seed

# Start the development server (nodemon, auto-restart on changes)
npm run dev
# API is now available at http://localhost:4000
```

### 3. Frontend setup

Open a **new terminal tab**:

```bash
cd frontend

# Install dependencies
npm install

# Start the Vite dev server
# Vite automatically proxies /api/* requests to http://localhost:4000
npm run dev
# App is now available at http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and adjust as needed.

| Variable      | Default                                        | Description                          |
| ------------- | ---------------------------------------------- | ------------------------------------ |
| `PORT`        | `4000`                                         | Port the Express API listens on      |
| `MONGODB_URI` | `mongodb://localhost:27017/hotel_booking`       | MongoDB connection string            |
| `NODE_ENV`    | `development`                                  | `development` or `production`        |

> **Atlas example:** `MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/hotel_booking?retryWrites=true&w=majority`

---

## Database Seed

The seed script wipes all existing data and inserts fresh sample records.

```bash
cd backend
npm run seed
```

Inserted data:

| Collection | Count | Notes                                     |
| ---------- | ----- | ----------------------------------------- |
| States     | 8     | MH, DL, KA, TN, RJ, GA, GJ, KL           |
| Cities     | 16    | 2 cities per state                        |
| Users      | 10    | Sample guests with Indian names & numbers |
| Hotels     | 12    | 3–5 star; one inactive (to test filter)   |
| Bookings   | 12    | Mix of Confirmed, Cancelled, Completed    |

> Re-running the seed script **clears all existing data** before inserting new records.

---

## API Documentation

**Base URL:** `http://localhost:4000/api`

All successful responses follow this envelope:

```json
{
  "success": true,
  "data": [...],
  "pagination": { "total": 50, "page": 1, "limit": 10, "totalPages": 5 }
}
```

Error responses:

```json
{ "success": false, "message": "Human-readable error description" }
```

---

### Users

#### `GET /api/users/getUserList`

Returns a paginated, searchable list of users.

| Query Param | Type        | Default     | Description                          |
| ----------- | ----------- | ----------- | ------------------------------------ |
| `page`      | `number`    | `1`         | Page number                          |
| `limit`     | `number`    | `10`        | Records per page (max 100)           |
| `search`    | `string`    | —           | Case-insensitive search across `name`, `email`, `phone` |
| `sortBy`    | `string`    | `createdAt` | Field to sort by                     |
| `sortOrder` | `asc\|desc` | `desc`      | Sort direction                       |

**Sample response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "665f1a2b3c4d5e6f7a8b9c0d",
      "name": "Arjun Sharma",
      "email": "arjun.sharma@example.com",
      "phone": "+91-9876543210",
      "address": "12 MG Road, Mumbai",
      "createdAt": "2024-06-01T08:30:00.000Z"
    }
  ],
  "pagination": { "total": 10, "page": 1, "limit": 10, "totalPages": 1 }
}
```

---

### Hotels

#### `GET /api/hotels/getHotelList`

Returns a paginated, filterable list of hotels.

| Query Param | Type        | Default     | Description                          |
| ----------- | ----------- | ----------- | ------------------------------------ |
| `page`      | `number`    | `1`         | Page number                          |
| `limit`     | `number`    | `10`        | Records per page (max 100)           |
| `search`    | `string`    | —           | Hotel name search (partial match)    |
| `state`     | `string`    | —           | Filter by state name                 |
| `city`      | `string`    | —           | Filter by city name                  |
| `rating`    | `number`    | —           | Exact star rating (1–5)              |
| `isActive`  | `true\|false` | —         | Filter by active/inactive status     |
| `sortBy`    | `string`    | `createdAt` | Sort field                           |
| `sortOrder` | `asc\|desc` | `desc`      | Sort direction                       |

**Sample response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "665f1a2b3c4d5e6f7a8b9c01",
      "name": "The Taj Mahal Palace",
      "location": "Apollo Bunder, Colaba",
      "city": "Mumbai",
      "state": "Maharashtra",
      "country": "India",
      "rating": 5,
      "amenities": ["WiFi", "Pool", "Spa", "Gym", "Restaurant"],
      "pricePerNight": 25000,
      "isActive": true
    }
  ],
  "pagination": { "total": 12, "page": 1, "limit": 10, "totalPages": 2 }
}
```

---

### Bookings

#### `GET /api/bookings/getBookings`

Returns a paginated list of bookings with populated user and hotel details.
Pass `download=true` to receive the entire filtered result set as an Excel (`.xlsx`) file.

| Query Param   | Type        | Default     | Description                                      |
| ------------- | ----------- | ----------- | ------------------------------------------------ |
| `page`        | `number`    | `1`         | Page number                                      |
| `limit`       | `number`    | `10`        | Records per page (max 100)                       |
| `userId`      | `string`    | —           | Filter by user `_id`                             |
| `hotelId`     | `string`    | —           | Filter by hotel `_id`                            |
| `status`      | `0\|1\|2`   | —           | `0` = Confirmed, `1` = Cancelled, `2` = Completed |
| `checkInFrom` | ISO 8601    | —           | Check-in date range start (inclusive)            |
| `checkInTo`   | ISO 8601    | —           | Check-in date range end (inclusive)              |
| `sortBy`      | `string`    | `createdAt` | Sort field                                       |
| `sortOrder`   | `asc\|desc` | `desc`      | Sort direction                                   |
| `download`    | `true`      | —           | Streams an Excel file instead of JSON            |

**Sample response (JSON):**

```json
{
  "success": true,
  "data": [
    {
      "_id": "665f1a2b3c4d5e6f7a8b9c10",
      "userId": {
        "_id": "665f1a2b3c4d5e6f7a8b9c0d",
        "name": "Arjun Sharma",
        "email": "arjun.sharma@example.com",
        "phone": "+91-9876543210"
      },
      "hotelId": {
        "_id": "665f1a2b3c4d5e6f7a8b9c01",
        "name": "The Taj Mahal Palace",
        "city": "Mumbai",
        "state": "Maharashtra"
      },
      "checkInDate": "2026-06-15T00:00:00.000Z",
      "numberOfGuests": 2,
      "status": 0,
      "specialRequests": "Sea view room please",
      "bookingDate": "2026-05-20T10:00:00.000Z"
    }
  ],
  "pagination": { "total": 12, "page": 1, "limit": 10, "totalPages": 2 }
}
```

---

#### `POST /api/bookings/createBooking`

Creates a new booking.

**Request body:**

```json
{
  "userId": "665f1a2b3c4d5e6f7a8b9c0d",
  "hotelId": "665f1a2b3c4d5e6f7a8b9c01",
  "checkinDate": "2026-06-20",
  "guestCount": 2,
  "requirements": "Late check-in please"
}
```

| Field          | Type     | Required | Description                         |
| -------------- | -------- | -------- | ----------------------------------- |
| `userId`       | ObjectId | Yes      | Must reference an existing user     |
| `hotelId`      | ObjectId | Yes      | Must reference an active hotel      |
| `checkinDate`  | string   | Yes      | ISO date string (e.g. `2026-06-20`) |
| `guestCount`   | number   | Yes      | Minimum 1                           |
| `requirements` | string   | No       | Special requests / notes            |

**Business rules enforced:**

| Rule | HTTP Status | Error message |
| ---- | ----------- | ------------- |
| `checkinDate` is in the past | `400` | `Check-in date cannot be in the past` |
| Current server time > 9 PM and `checkinDate` is tomorrow | `400` | `Bookings for the next day are not allowed after 9 PM` |
| Same user + hotel + date already has an active booking | `409` | `You already have an active booking at this hotel for the selected date` |
| Hotel is inactive | `400` | `Hotel is not active` |

**Success response (`201`):**

```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": { ...populatedBookingObject }
}
```

---

#### `POST /api/bookings/:bookingId/cancel`

Cancels an existing confirmed booking. Only bookings with status `0` (Confirmed) can be cancelled.

| Scenario | HTTP Status | Message |
| -------- | ----------- | ------- |
| Booking not found | `404` | `Booking not found` |
| Already cancelled | `400` | `Booking is already cancelled` |
| Already completed | `400` | `Completed bookings cannot be cancelled` |
| Success | `200` | `Booking cancelled successfully` |

---

#### `GET /api/bookings/getBookedUsers`

Returns the list of users who have at least one booking. Used to populate the Guest filter dropdown on the Bookings screen.

**Sample response:**

```json
{
  "success": true,
  "data": [
    { "_id": "665f...", "name": "Arjun Sharma", "email": "arjun.sharma@example.com" }
  ]
}
```

---

### Reference Data

#### `GET /api/state`

Returns all states sorted alphabetically.

```json
{
  "success": true,
  "data": [
    { "_id": "...", "name": "Delhi", "code": "DL" },
    { "_id": "...", "name": "Goa",   "code": "GA" }
  ]
}
```

#### `GET /api/city?state=Maharashtra`

Returns cities. Pass `state` query param to filter by state (used for cascading city dropdown).

```json
{
  "success": true,
  "data": [
    { "_id": "...", "name": "Mumbai",  "state": "Maharashtra" },
    { "_id": "...", "name": "Pune",    "state": "Maharashtra" },
    { "_id": "...", "name": "Nagpur",  "state": "Maharashtra" }
  ]
}
```

---

### Booking Status Reference

| Value | Constant    | Meaning                              |
| ----- | ----------- | ------------------------------------ |
| `0`   | `CONFIRMED` | Booking is active and confirmed      |
| `1`   | `CANCELLED` | Booking was cancelled                |
| `2`   | `COMPLETED` | Stay is completed                    |

---

## Frontend Overview

### Tech Stack

| Library           | Purpose                        |
| ----------------- | ------------------------------ |
| React 18          | UI framework                   |
| PrimeReact 10     | Component library              |
| PrimeIcons 7      | Icon set                       |
| React Router 6    | Client-side routing            |
| Axios             | HTTP client                    |
| Vite 5            | Build tool & dev server        |

### Reusable Components

**`ReusableFilter`** — JSON-config-driven filter bar. Each page declares a `filterConfig` array; no filter UI is repeated across modules. Supports three field types:

| Type        | Renders as                          |
| ----------- | ----------------------------------- |
| `text`      | InputText (triggers on Enter key)   |
| `dropdown`  | PrimeReact Dropdown with clear icon |
| `daterange` | Two Calendar pickers (From / To)    |

**`ReusableTable`** — PrimeReact DataTable wrapper with lazy sort, lazy pagination, loading overlay, configurable empty-state message, and a per-row actions slot.

### Module Screens

| Screen       | Filters                                              | Special Features                                         |
| ------------ | ---------------------------------------------------- | -------------------------------------------------------- |
| **Users**    | Search (name / email / phone)                        | Sortable Name, Email, Created Date columns               |
| **Hotels**   | Name search, State, City (cascades on state), Rating, Status | Star-icon rating, Active/Inactive badge           |
| **Bookings** | Guest dropdown, Hotel dropdown, Status, Date range   | Create Booking dialog, Cancel action, Excel download     |
