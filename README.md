# Event Ticket Booking System

## Project Overview

This project is a local full-stack Event Ticket Booking System built for the Incubyte TDD Kata assessment. It provides user authentication, event administration, ticket booking, booking cancellation, seat management, and real-time seat availability updates.

The backend is the authoritative source of truth for authentication, permissions, prices, and seat availability. The frontend uses JWT-protected REST calls and Socket.IO notifications.

## Features

- Public user registration and login
- JWT authentication and role-based authorization
- Administrator creation through MongoDB role assignment
- Event create, read, update and delete operations
- Event search by name, venue, category, date range and price range
- Ticket booking with server-calculated total price
- Booking history isolated by authenticated user
- Transactional booking cancellation with seat restoration
- Atomic seat addition for administrators
- Protection against duplicate cancellation and overbooking
- Real-time `event:seats-updated` Socket.IO notifications
- Responsive React event and administration interfaces

## Technology Stack

### Backend

- Node.js
- Express.js
- CommonJS
- MongoDB
- Mongoose
- bcrypt
- JSON Web Tokens
- Socket.IO

### Frontend

- React
- Vite
- JavaScript
- Tailwind CSS
- Socket.IO Client
- Native `fetch`

### Testing

- Jest
- Supertest
- MongoDB Memory Server
- Vitest
- React Testing Library

## Project Folder Structure

```text
.
├── AGENTS.md
├── plan.md
├── backend/
│   ├── src/
│   │   ├── app.js
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── sockets/
│   │   └── utils/
│   ├── tests/
│   │   ├── integration/
│   │   ├── unit/
│   │   └── setup/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   ├── tests/
│   ├── .env.example
│   └── package.json
└── prompts/
    ├── chatgpt/
    └── github-copilot/
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB Community Server
- MongoDB Compass
- Windows PowerShell or another compatible shell

For MongoDB, use `mongod.exe` and `mongosh.exe` from the MongoDB installation. The exact executable location varies by machine, so locate them using PowerShell:

```powershell
Get-Command mongod
Get-Command mongosh
```

Alternatively, search under `C:\Program Files\MongoDB\Server\`.

## Installation

From the repository root:

```powershell
cd backend
npm install
copy .env.example .env
cd ..\frontend
npm install
copy .env.example .env
cd ..
```

Do not commit the generated `.env` files.

## Environment Variables

Backend `.env`:

```text
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27018/event-ticket-booking-dev?replicaSet=rs0&directConnection=true
JWT_SECRET=generate-a-long-random-local-secret
CLIENT_ORIGIN=http://localhost:5173
```

Generate a suitable JWT secret locally with PowerShell:

```powershell
$bytes = New-Object byte[] 48
$rng = New-Object Security.Cryptography.RNGCryptoServiceProvider
$rng.GetBytes($bytes)
$rng.Dispose()
$jwt = ($bytes | ForEach-Object { $_.ToString("x2") }) -join ""
Write-Output $jwt
```

Frontend `.env`:

```text
VITE_API_URL=http://localhost:3000
```

Frontend environment variables are not secrets. Do not place credentials or JWT secrets in the frontend environment file.

## Local MongoDB Replica-Set Setup

MongoDB transactions require replica-set configuration. This project uses a dedicated development replica set on port `27018`; it does not replace or modify the existing MongoDB service on port `27017`.

Create separate development data and log directories:

```powershell
New-Item -ItemType Directory -Force backend\data\mongodb
New-Item -ItemType Directory -Force backend\data\mongodb-log
```

Start the development replica set:

```powershell
& "path\to\mongod.exe" --port 27018 --dbpath "backend\data\mongodb" --logpath "backend\data\mongodb-log\mongod.log" --replSet rs0 --bind_ip 127.0.0.1
```

Use generic paths and replace `path\to\mongod.exe` and `backend` with locations that exist on your machine.

Initialize the replica set once:

```powershell
& "path\to\mongosh.exe" "mongodb://127.0.0.1:27018/?directConnection=true"
```

Inside `mongosh`:

```javascript
rs.initiate({
  _id: "rs0",
  members: [{ _id: 0, host: "127.0.0.1:27018" }]
})
rs.status()
```

Wait until `rs.status()` reports the member as `PRIMARY`.

The development database URI is:

```text
mongodb://127.0.0.1:27018/event-ticket-booking-dev?replicaSet=rs0&directConnection=true
```

The `backend/data/` and `backend/tests/.mongo-rs/` directories should remain ignored by Git.

## Backend and Frontend Startup

Start the MongoDB replica set first.

Backend:

```powershell
cd backend
npm start
```

Backend health check:

```text
http://localhost:3000/api/health
```

Frontend:

```powershell
cd frontend
npm run dev
```

Default frontend URL:

```text
http://localhost:5173
```

## Creating an Administrator

Public registration always creates a `user`. An administrator must be assigned manually.

1. Register a normal account through the application.
2. Open MongoDB Compass.
3. Connect with `mongodb://127.0.0.1:27018/?replicaSet=rs0&directConnection=true`.
4. Open database `event-ticket-booking-dev`.
5. Open collection `users`.
6. Find the registered account and change `role` from `user` to `admin`.
7. Log out and log back in to refresh the frontend session.

The following `mongosh` example changes a user by email:

```javascript
use event-ticket-booking-dev
db.users.updateOne(
  { email: "registered-user@example.com" },
  { $set: { role: "admin" } }
)
```

Use the actual registered email. Do not commit credentials or personal email addresses.

## API Endpoints

Protected endpoints require:

```text
Authorization: Bearer <JWT>
```

### Authentication

| Method | Endpoint | Access | Body |
|---|---|---|---|
| POST | `/api/auth/register` | Public | `{ "name": "...", "email": "...", "password": "..." }` |
| POST | `/api/auth/login` | Public | `{ "email": "...", "password": "..." }` |

Registration returns `{ message, user }`. Login returns `{ message, token, user }`.

### Events

| Method | Endpoint | Access | Main fields |
|---|---|---|---|
| POST | `/api/events` | Admin | `eventCode`, `name`, `venue`, `category`, `dateTime`, `ticketPrice`, `availableSeats` |
| GET | `/api/events` | Authenticated | None |
| GET | `/api/events/search` | Authenticated | `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| PUT | `/api/events/:id` | Admin | Any permitted event fields |
| DELETE | `/api/events/:id` | Admin | None |

The list and search endpoints return `{ events }`.

Event search query example:

```text
GET /api/events/search?name=music&venue=hall&category=concert&startDate=2030-01-01&endDate=2030-12-31&minPrice=100&maxPrice=1000
```

Search text is case-insensitive. Date and price ranges support `startDate`/`endDate` and `minPrice`/`maxPrice`.

### Bookings and Seats

| Method | Endpoint | Access | Body |
|---|---|---|---|
| POST | `/api/events/:id/book` | Authenticated | `{ "ticketQuantity": 2 }` |
| POST | `/api/events/:id/add-seats` | Admin | `{ "seatsToAdd": 5 }` |
| GET | `/api/bookings/me` | Authenticated | None |
| POST | `/api/bookings/:id/cancel` | Booking owner | None |

A successful booking returns the booking and updated seat count. A successful cancellation returns the cancelled booking. A successful seat addition returns `eventId` and `seatsAvailable`.

## Real-Time Seat Availability

The backend attaches Socket.IO to the same HTTP server used by Express.

Socket connections require a JWT in the Socket.IO auth payload:

```javascript
io(apiUrl, {
  auth: {
    token: jwt,
  },
})
```

Successful booking, cancellation and seat addition operations emit:

```text
event:seats-updated
```

Payload:

```json
{
  "eventId": "event-id",
  "seatsAvailable": 7
}
```

REST operations remain authoritative. Failed operations do not broadcast updates.

## Transactions and Concurrency

Ticket booking and cancellation use MongoDB sessions and transactions.

- Booking conditionally decrements seats while seats are still available.
- Booking creation occurs in the same transaction.
- The transaction rolls back both operations if any step fails.
- Cancellation changes the confirmed booking to cancelled and restores seats in the same transaction.
- A conditional confirmed-to-cancelled update prevents repeated cancellation from restoring seats twice.
- Server-side validation prevents fractional quantities, negative quantities, past-event booking and insufficient-seat booking.

A replica set is required because MongoDB transactions are not supported for this application in a non-replicated standalone configuration.

## Running Tests

Backend:

```powershell
cd backend
$env:MONGOMS_SYSTEM_BINARY="C:\absolute\path\to\mongod.exe"
$env:MONGOMS_DISABLE_POSTINSTALL="1"
npm test
```

Backend coverage:

```powershell
npm run test:coverage
```

Some integration tests use an isolated MongoDB replica set on port `27018`. They must not be pointed at the development database.

Frontend:

```powershell
cd frontend
npm test
npm run build
```

## TDD Development Approach

Backend and frontend functionality uses focused RED-GREEN development cycles:

1. Add meaningful behavior tests.
2. Run them and confirm the expected failure.
3. Implement the minimum functionality.
4. Run the focused tests and the complete suite.
5. Commit RED and GREEN work separately where the workflow is followed.

Existing project setup and static UI scaffolding did not use artificial RED-GREEN cycles.

## Actual Test Results

The latest recorded verification runs were:

- Backend: 10 test suites passed, 53 tests passed, 0 failed.
- Frontend: 1 test suite passed, 8 tests passed, 0 failed.
- Frontend production build: passed.
- REST and Socket.IO smoke verification passed for authentication, authorization, event operations, booking, cancellation, seat addition and unauthorized socket rejection.

Run the commands above to verify the current workspace. Coverage percentages are not claimed because a final coverage report was not generated.

## Application Screenshots

Place verified screenshots in a `screenshots/` directory when they are available.

The evaluator must provide or capture these manually; no screenshots are currently included. Suggested views:

- Login and registration
- Event list and search
- Ticket booking
- My Bookings
- Admin event management
- Real-time seat update in two browser sessions

## My AI Usage

### GitHub Copilot

GitHub Copilot was used as an AI coding assistant throughout the project for:

- Backend and frontend setup
- Reading and modifying project instructions
- Writing and reviewing RED-GREEN test cases
- Implementing Express routes and controllers
- Implementing Mongoose schemas
- Implementing JWT, bcrypt and role authorization
- Implementing MongoDB transactions
- Implementing Socket.IO integration
- Writing this project documentation

Generated code and test assertions were reviewed and executed through local commands. The available test suites and build were used to verify behavior. Database setup and destructive or shared-environment operations were handled separately and were not allowed to affect development data.

### ChatGPT

ChatGPT was not used to implement or review this project.
