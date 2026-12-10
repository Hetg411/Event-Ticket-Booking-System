# Event Ticket Booking System — Backend Plan

## Scope

Implement the backend and database only. Frontend and deployment are outside this plan. Use Node.js, Express.js, CommonJS, local MongoDB, Mongoose, JWT, bcrypt and Socket.IO.

## Development workflow

- Follow `AGENTS.md` and the assignment requirements.
- For each feature, write tests first, verify they fail, implement the feature, verify they pass, and refactor (Red–Green–Refactor).
- Explain the implementation and suggest meaningful Git commits. The developer executes commits.
- Stop after each RED, GREEN and REFACTOR stage and wait for approval and confirmation of the relevant manual commit. Update checkboxes only after verification and approval. Do not create artificial refactoring commits. Include truthful AI contribution descriptions and co-author trailers in suggested commits; preserve conversations in `prompts/`.

## Phase 1 — Project setup

- [ ] Initialize the backend project and install only the dependencies needed for basic setup.
- [ ] Use a simple CommonJS `app.js` for Express initialization and HTTP server startup.
- [ ] Configure environment variables and `.env.example`.
- [ ] Connect to local MongoDB before starting the HTTP server.
- [ ] Verify the health endpoint and database connection.
- [ ] Do not start the server or connect to MongoDB when `app.js` is imported for testing.

Automated testing setup is deferred until immediately before database schemas or functional application code. Before that work begins, configure Jest, Supertest and MongoDB Memory Server separately. Never run automated tests against the development database.

Additional dependencies should be introduced only when their related feature is implemented:

- JWT and bcrypt for authentication.
- Socket.IO and Socket.IO Client for real-time communication.

Existing scaffolding may remain, but it is not required to be used during basic setup.

## Phase 2 — Database schemas

- [ ] Define User: name, email (unique), password hash, role (user/admin).
- [ ] Define Event: MongoDB ID, unique event code, name, venue, category, date/time, ticket price and available seats.
- [ ] Define Booking: user reference, event reference, ticket count, total price at booking time, booking timestamp and status (confirmed/cancelled).
- [ ] Add required-field validation, appropriate defaults, indexes and numeric constraints.
- [ ] Test schema validation and uniqueness constraints.

## Phase 3 — Authentication and authorization

- [ ] Implement `POST /api/auth/register` and `POST /api/auth/login`.
- [ ] Hash passwords and generate JWTs.
- [ ] Implement authentication and admin authorization middleware.
- [ ] Ensure public registration cannot create an admin.
- [ ] Document manual admin creation: register a normal user, then change their role to `admin` in MongoDB Compass.
- [ ] Test successful and invalid authentication, duplicate emails and role restrictions.

## Phase 4 — Event management

- [ ] Implement `POST /api/events` (admin).
- [ ] Implement `GET /api/events` (authenticated users).
- [ ] Implement `GET /api/events/search` with combinable name, venue, category, date range and price range filters.
- [ ] Implement `PUT /api/events/:id` (admin).
- [ ] Implement `DELETE /api/events/:id` (admin).
- [ ] Reject duplicate event codes on creation and update. Reject deletion of events with confirmed bookings and preserve historical booking information. Discuss historical data preservation and concurrent deletion/booking safety before implementation.
- [ ] Test CRUD, search, validation, permissions and missing events.

## Phase 5 — Ticket booking

- [ ] Implement `POST /api/events/:id/book` with a positive integer ticket count.
- [ ] Reject past events and insufficient seats.
- [ ] Calculate total price on the server and store it in the booking.
- [ ] Create the confirmed booking and deduct available seats consistently.
- [ ] Discuss and obtain approval for the consistency mechanism before implementation; proposed approach: conditional updates and MongoDB transactions to prevent overselling and partial writes.
- [ ] Allow both users and admins to book tickets.
- [ ] Test successful bookings, invalid quantities, insufficient seats, past events and concurrent requests.

## Phase 6 — Booking history and cancellation

- [ ] Implement `GET /api/bookings/me`.
- [ ] Implement `POST /api/bookings/:id/cancel`.
- [ ] Allow only the booking owner to cancel before the event starts.
- [ ] Mark the booking cancelled and restore seats consistently using the approved consistency mechanism.
- [ ] Prevent repeated cancellation and duplicate seat restoration.
- [ ] Test history isolation, cancellation rules and seat restoration.

## Phase 7 — Seat management

- [ ] Implement `POST /api/events/:id/add-seats` (admin).
- [ ] Validate that added seats are a positive integer.
- [ ] Update available seats atomically.
- [ ] Test valid requests, invalid quantities and unauthorized access.

## Phase 8 — Real-time seat updates

- [ ] Integrate Socket.IO with the existing HTTP server.
- [ ] Authenticate socket connections using JWT and broadcast updates to authenticated connected clients.
- [ ] Emit `event:seats-updated` with `eventId` and `seatsAvailable` after successful booking, cancellation, seat addition or other permitted seat changes.
- [ ] Emit only after database operations succeed; do not emit for failed requests.
- [ ] Test booking, cancellation and seat addition broadcasts, multiple clients, unauthorized connections, correct payloads, no broadcasts on failure and reconnect synchronization through REST. Close sockets and servers after tests.

## Phase 9 — Final backend verification

- [ ] Verify all assignment endpoints and business rules.
- [ ] Verify consistent HTTP status codes and error responses.
- [ ] Run all tests and generate a coverage report.
- [ ] Verify concurrent booking/cancellation and event deletion safety.
- [ ] Review code, remove unused code and check that secrets are not committed.
- [ ] Document setup, environment variables, admin creation, API usage, tests and AI usage in the README or appropriate documentation.

## Database implementation note

Proposed, pending approval: use a local single-node MongoDB replica set and MongoDB Memory Server replica-set configuration to support transactions spanning bookings and events. Discuss this approach before implementation. Keep the REST API and database as the source of truth; WebSockets only notify clients of committed changes. Do not introduce Redis or other unapproved dependencies.

## Proposed backend structure

```text
backend/
  src/
    app.js
    config/
    models/
    routes/
    controllers/
    services/
    middleware/
    utils/
    sockets/
  tests/
    unit/
    integration/
  .env.example
  package.json
AGENTS.md
plan.md
prompts/
  chatgpt/
  github-copilot/
```

Create files only when needed by the approved task. Keep frontend implementation outside this plan.
