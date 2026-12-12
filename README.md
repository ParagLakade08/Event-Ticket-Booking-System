# Event Ticket Booking System

A full-stack assessment project built with React, Vite, Tailwind CSS, Node.js, Express, and PostgreSQL.

## Features

- User registration and login with bcrypt password hashing and JWT authentication.
- User/Admin role-based authorization.
- Admin event creation, editing, deletion, and adding seats.
- Upcoming event listing and search by name, venue, or category.
- Ticket booking with PostgreSQL transactions and row locking to prevent overselling.
- Booking history and owner-only cancellation before the event starts.
- Booking price snapshot and seat restoration after cancellation.

## Requirements

- Node.js 20.19+ or 22.12+ recommended (use a current Node.js LTS release).
- PostgreSQL 15+.
- npm.

## Project structure

```text
event-ticket-booking-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── app.js
│   ├── sql/schema.sql
│   ├── scripts/create-admin.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── prompts/
```

## 1. Create the database

In `psql` or pgAdmin, run:

```sql
CREATE DATABASE event_ticket_booking;
```

Then connect to that database and execute `backend/sql/schema.sql`.

For psql:

```powershell
psql -U postgres -d event_ticket_booking -f backend/sql/schema.sql
```

## 2. Configure backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
```

Edit `backend/.env` and set your PostgreSQL connection details and a long random JWT secret.

Example:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/event_ticket_booking
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_ORIGIN=http://localhost:5173
```

Start the API:

```powershell
npm run dev
```

Health check: http://localhost:5000/api/health

## 3. Create an admin account

Register a normal account through the UI first, then run:

```powershell
cd backend
npm run make-admin -- user@example.com
```

This promotes that existing account to Admin. Do not expose this script as a public API.

## 4. Configure and start frontend

In a second terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally http://localhost:5173).

## 5. Run tests

Backend:

```powershell
cd backend
npm test
```

The API tests use a test database configured with `TEST_DATABASE_URL`. Set it in `backend/.env` before running tests. The test suite creates and clears its own test tables; never point it at production data.

Frontend:

```powershell
cd frontend
npm test
```

## API overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/events`
- `GET /api/events/search?q=music`
- `POST /api/events` (Admin)
- `PUT /api/events/:id` (Admin)
- `DELETE /api/events/:id` (Admin)
- `POST /api/events/:id/add-seats` (Admin; body `{ "seats": 50 }`)
- `POST /api/events/:id/book` (authenticated; body `{ "tickets": 2 }`)
- `GET /api/bookings/me` (authenticated)
- `POST /api/bookings/:id/cancel` (authenticated)

All protected endpoints use `Authorization: Bearer <token>`.

## Important notes

- The first registered user receives the `user` role. Use the local `make-admin` script to promote an account.
- Event date/time values are stored as PostgreSQL `timestamptz`.
- The backend validates inputs and uses parameterized SQL.
- Booking and cancellation use transactions and row-level locks.
- This is an assessment-ready starter implementation, not a security-audited production deployment. For production, add rate limiting, email verification, password reset, audit logging, stronger session management, deployment secrets management, and operational monitoring.

## My AI Usage

Complete this section honestly before submission. Record the AI tools you used, what you asked them to do, what code you reviewed or changed, and what you learned. Save the actual required conversation history in `prompts/` according to the assessment instructions. Do not fabricate conversation logs.
