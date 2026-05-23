# Hotel Booking Management System

A full-stack Hotel Booking Management System with a Node.js/Express/MongoDB backend and a Vue 3 + PrimeVue frontend.

---

## Prerequisites

| Tool    | Minimum Version                                |
| ------- | ---------------------------------------------- |
| Node.js | 18.x                                           |
| npm     | 9.x                                            |
| MongoDB | 6.x (local) or MongoDB Atlas connection string |

---

## Project Structure

```
hotel-booking-system/
├── backend/          # Node.js + Express REST API
│   ├── seed/         # Database seed script
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/         # Vue 3 + PrimeVue SPA
    ├── src/
    │   ├── api/      # Axios API layer
    │   ├── components/ # ReusableTable, ReusableFilter
    │   ├── router/
    │   └── views/    # UsersView, HotelsView, BookingsView
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Setup & Running

### 1. Backend

```bash
cd backend

# Install dependencies
npm install

# Copy environment file and configure
cp .env.example .env
# Edit .env and set MONGODB_URI if using Atlas or a non-default local port

# Seed the database (states, cities, hotels, users, bookings)
npm run seed

# Start dev server with hot reload
npm run dev
# → API available at http://localhost:4000
```

### 2. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (Vite proxies /api/* to localhost:4000 automatically)
npm run dev
# → App available at http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## Environment Variables

Create `backend/.env` from the example:

```env
PORT=5000                                      # Port the API listens on
MONGODB_URI=mongodb://localhost:27017/hotel_booking  # MongoDB connection string
NODE_ENV=development                           # development | production
```

---

## API Documentation

Base URL: `http://localhost:4000/api`

### Users

#### `GET /api/users/getUserList`

Fetch paginated and searchable users.

| Query Param | Type      | Default   | Description                 |
| ----------- | --------- | --------- | --------------------------- |
| `page`      | number    | 1         | Page number                 |
| `limit`     | number    | 10        | Records per page (max 100)  |
| `search`    | string    | —         | Searches name, email, phone |
| `sortBy`    | string    | createdAt | Field to sort by            |
| `sortOrder` | asc\|desc | desc      | Sort direction              |

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "name": "Arjun Sharma",
      "email": "...",
      "phone": "...",
      "createdAt": "..."
    }
  ],
  "pagination": { "total": 10, "page": 1, "limit": 10, "totalPages": 1 }
}
```

---

### Hotels

#### `GET /api/hotels/getHotelList`

Fetch paginated and filtered hotels.

| Query Param | Type        | Default   | Description                 |
| ----------- | ----------- | --------- | --------------------------- |
| `page`      | number      | 1         | Page number                 |
| `limit`     | number      | 10        | Records per page            |
| `search`    | string      | —         | Hotel name search           |
| `state`     | string      | —         | Filter by state             |
| `city`      | string      | —         | Filter by city              |
| `rating`    | number      | —         | Filter by star rating (1–5) |
| `isActive`  | true\|false | —         | Filter by active status     |
| `sortBy`    | string      | createdAt | Sort field                  |
| `sortOrder` | asc\|desc   | desc      | Sort direction              |

---

### Bookings

#### `GET /api/bookings/getBookings`

Fetch paginated bookings with populated user and hotel data. Pass `download=true` to receive an Excel file.

| Query Param   | Type      | Description                           |
| ------------- | --------- | ------------------------------------- |
| `page`        | number    | Page number                           |
| `limit`       | number    | Records per page                      |
| `userId`      | string    | Filter by user ID                     |
| `hotelId`     | string    | Filter by hotel ID                    |
| `status`      | 0\|1\|2   | 0=Confirmed, 1=Cancelled, 2=Completed |
| `checkInFrom` | ISO date  | Date range start                      |
| `checkInTo`   | ISO date  | Date range end                        |
| `sortBy`      | string    | Sort field                            |
| `sortOrder`   | asc\|desc | Sort direction                        |
| `download`    | true      | Returns Excel binary stream           |

#### `POST /api/bookings/createBooking`

Create a new booking.

**Request Body:**

```json
{
  "userId": "<ObjectId>",
  "hotelId": "<ObjectId>",
  "checkinDate": "2026-06-15",
  "guestCount": 2,
  "requirements": "Sea view room"
}
```

**Business Rules Enforced:**

- `checkinDate` cannot be in the past.
- If current server time is **after 9 PM**, bookings for **tomorrow** are rejected.
- A user cannot have two active bookings at the same hotel on the same check-in date.
- New bookings are always created with status **CONFIRMED (0)**.

**Status codes:**
| Value | Meaning |
|-------|---------|
| 0 | CONFIRMED |
| 1 | CANCELLED |
| 2 | COMPLETED |

#### `POST /api/bookings/:bookingId/cancel`

Cancel an existing confirmed booking.

#### `GET /api/bookings/getBookedUsers`

Returns only users who have at least one booking (used by filter dropdowns).

---

### Reference Data

#### `GET /api/state`

Returns all states sorted alphabetically.

#### `GET /api/city?state=Maharashtra`

Returns cities, optionally filtered by state name (used for cascading city dropdown).

---

## Frontend Features

### Reusable Components

**`ReusableFilter.vue`** — JSON-config-driven filter bar. Each view declares a `filterConfig` array describing its filters (type: `text`, `dropdown`, or `daterange`). No filter UI code is repeated across modules.

**`ReusableTable.vue`** — PrimeVue DataTable wrapper with:

- Loading overlay while data is fetching
- Empty-state illustration when no records found
- Integrated paginator (with rows-per-page selector)
- Sort events forwarded to parent
- Named template slots for custom cell rendering
- Actions slot for per-row buttons

### Module Screens

| Screen       | Filters                                      | Notable Features                                     |
| ------------ | -------------------------------------------- | ---------------------------------------------------- |
| **Users**    | Search (name/email/phone)                    | Sortable name, email, created date                   |
| **Hotels**   | Name, State, City (cascades), Rating, Status | Star rating icons, Active/Inactive badge             |
| **Bookings** | Guest, Hotel, Status, Date range             | Create booking dialog, Cancel action, Excel download |

---

## Database Seed

The seed script populates:

- 8 Indian states
- 16 cities
- 10 sample users
- 12 hotels (mix of 3–5 star, one inactive)
- 12 bookings (mix of confirmed, cancelled, completed across past and future dates)

```bash
cd backend && npm run seed
```

> Re-running the seed script clears all existing data before inserting fresh records.
