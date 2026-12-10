# Event Ticket Booking System — Full-Stack Plan

## Scope

Complete the local full-stack application. The backend uses Node.js, Express.js, CommonJS, local MongoDB, Mongoose, JWT, bcrypt and Socket.IO. The frontend uses React, Vite, JavaScript, HTML5, CSS3, Tailwind CSS and Socket.IO Client. Deployment is outside the current scope.

## Development workflow

- Follow `AGENTS.md` and the assignment requirements.
- For backend functionality and important frontend behavior, write meaningful tests first, verify they fail, implement the feature, verify they pass, and refactor where useful (Red–Green–Refactor).
- Explain the implementation and suggest meaningful Git commits. The developer executes commits.
- Stop after each RED, GREEN and REFACTOR stage and wait for approval and confirmation of the relevant manual commit. Update checkboxes only after verification and approval. Do not create artificial refactoring commits. Include truthful AI contribution descriptions and co-author trailers in suggested commits; preserve conversations in `prompts/`.
- Keep closely related functionality within a single TDD cycle where practical. Do not split basic configuration or small implementation choices into artificial approval or refactoring cycles.

## Phase 1 — Project setup

- [x] Initialize the backend project and install only the dependencies needed for basic setup.
- [x] Use a simple CommonJS `app.js` for Express initialization and HTTP server startup.
- [x] Configure environment variables and `.env.example`.
- [x] Connect to local MongoDB before starting the HTTP server.
- [x] Verify the health endpoint and database connection.
- [x] Do not start the server or connect to MongoDB when `app.js` is imported for testing.

Automated testing setup is deferred until immediately before database schemas or functional application code. Before that work begins, configure Jest, Supertest and MongoDB Memory Server separately. Never run automated tests against the development database.

Additional dependencies should be introduced only when their related feature is implemented:

- JWT and bcrypt for authentication.
- Socket.IO and Socket.IO Client for real-time communication.

Existing scaffolding may remain, but it is not required to be used during basic setup.

## Test and development database

The development MongoDB database is separate from the isolated test replica set.

Start the existing development service normally:

```powershell
Start-Service MongoDB
```

Existing development data remains in `C:\Program Files\MongoDB\Server\8.0\data`.
Existing configuration remains in `C:\Program Files\MongoDB\Server\8.0\bin\mongod.cfg`.
Do not delete or clear that dbPath.

For transaction-enabled development, the MongoDB service must be restarted as a replica set without deleting existing data:

```powershell
Stop-Service MongoDB
mongod --config "C:\Program Files\MongoDB\Server\8.0\bin\mongod.cfg" --replSet rs0
```

The working standalone development URI is:

```text
mongodb://127.0.0.1:27017/event-ticket-booking
```

The isolated test replica set does not modify development data:

```powershell
mongod --port 27018 --dbpath "D:\AI ENGINEER\Projects\Incubyte\backend\tests\.mongo-rs" --replSet rs0 --bind_ip 127.0.0.1
```

Initialize the replica set once and use:

```text
mongodb://127.0.0.1:27018/event-ticket-booking-test?replicaSet=rs0&directConnection=true
```

## Phase 2 — Database schemas

- [x] Define User: name, email (unique), password hash, role (user/admin).
- [x] Define Event: MongoDB ID, unique event code, name, venue, category, date/time, ticket price and available seats.
- [x] Define Booking: user reference, event reference, ticket count, total price at booking time, booking timestamp and status (confirmed/cancelled).
- [x] Add required-field validation, appropriate defaults, indexes and numeric constraints.
- [x] Test schema validation and uniqueness constraints.

## Phase 3 — Authentication and authorization

- [x] Implement `POST /api/auth/register` and `POST /api/auth/login`.
- [x] Hash passwords and generate JWTs.
- [x] Implement authentication and admin authorization middleware.
- [x] Ensure public registration cannot create an admin.
- [x] Document manual admin creation: register a normal user, then change their role to `admin` in MongoDB Compass.
- [x] Test successful and invalid authentication, duplicate emails and role restrictions.

## Phase 4 — Event management

- [x] Implement `POST /api/events` (admin).
- [x] Implement `GET /api/events` (authenticated users).
- [x] Implement `GET /api/events/search` with combinable name, venue, category, date range and price range filters.
- [x] Implement `PUT /api/events/:id` (admin).
- [x] Implement `DELETE /api/events/:id` (admin).
- [x] Reject duplicate event codes on creation and update. Reject deletion of events with confirmed bookings and preserve historical booking information. Discuss historical data preservation and concurrent deletion/booking safety before implementation.
- [x] Test CRUD, search, validation, permissions and missing events.

## Phase 5 — Ticket booking

- [x] Implement `POST /api/events/:id/book` with a positive integer ticket count.
- [x] Reject past events and insufficient seats.
- [x] Calculate total price on the server and store it in the booking.
- [x] Create the confirmed booking and deduct available seats consistently.
- [x] Discuss and obtain approval for the consistency mechanism before implementation; proposed approach: conditional updates and MongoDB transactions to prevent overselling and partial writes.
- [x] Allow both users and admins to book tickets.
- [x] Test successful bookings, invalid quantities, insufficient seats, past events and concurrent requests.

## Phase 6 — Booking history and cancellation

- [x] Implement `GET /api/bookings/me`.
- [x] Implement `POST /api/bookings/:id/cancel`.
- [x] Allow only the booking owner to cancel before the event starts.
- [x] Mark the booking cancelled and restore seats consistently using the approved consistency mechanism.
- [x] Prevent repeated cancellation and duplicate seat restoration.
- [x] Test history isolation, cancellation rules and seat restoration.

## Phase 7 — Seat management

- [x] Implement `POST /api/events/:id/add-seats` (admin).
- [x] Validate that added seats are a positive integer.
- [x] Update available seats atomically.
- [x] Test valid requests, invalid quantities and unauthorized access.

## Phase 8 — Real-time seat updates

- [x] Integrate Socket.IO with the existing HTTP server.
- [x] Authenticate socket connections using JWT and broadcast updates to authenticated connected clients.
- [x] Emit `event:seats-updated` with `eventId` and `seatsAvailable` after successful booking, cancellation, seat addition or other permitted seat changes.
- [x] Emit only after database operations succeed; do not emit for failed requests.
- [x] Test booking, cancellation and seat addition broadcasts, multiple clients, unauthorized connections, correct payloads, no broadcasts on failure and reconnect synchronization through REST. Close sockets and servers after tests.

## Phase 9 — Final backend verification

- [x] Verify all assignment endpoints and business rules.
- [x] Verify consistent HTTP status codes and error responses.
- [x] Run all tests and generate a coverage report.
- [x] Verify concurrent booking/cancellation and event deletion safety.
- [x] Review code, remove unused code and check that secrets are not committed.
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

Create files only when needed by the approved task. Frontend phases follow below.


## Frontend implementation guidelines

- Build a basic, clean, responsive SPA, not a fancy website. Use simple forms, buttons, cards or tables, and a small navigation bar.
- Use functional components, props, `useState` and `useEffect`. Use native `fetch` for API calls and simple shared authentication state. Add other hooks or libraries only when justified and approved.
- Avoid Redux, complex custom hooks, UI libraries, animations, elaborate layouts and unnecessary abstractions. Use Tailwind for straightforward spacing, colors and responsive layouts.
- Inspect existing backend routes, request fields, response shapes and socket authentication before integration. Do not change API contracts to suit the frontend. The backend remains authoritative for permissions, prices and availability.
- Use Vitest and React Testing Library for a small set of meaningful behavior tests. Write these before the corresponding functionality, with separate RED and GREEN commits. No automated tests for starter setup, styling or static markup. Verify other UI flows manually; add tests if a critical gap is discovered. Do not weaken existing tests.
- Keep API errors visible, show loading and empty states, and disable pending submit buttons to prevent duplicate requests. Keep code straightforward and accessible with labelled inputs and keyboard-operable controls.

## Phase 10 — Frontend setup

- [x] Initialize `frontend/` using React + Vite (JavaScript) and configure Tailwind CSS.
- [x] Remove starter content and create a minimal application shell.
- [x] Configure the API base URL with a Vite environment variable and provide `.env.example`; never put secrets in frontend environment variables.
- [x] Configure Vitest and React Testing Library before the first functional RED phase.
- [x] Verify the frontend starts and builds. No automated tests for setup alone.
- [ ] Verify the development MongoDB replica set is initialized and writable and the backend supports transactions before full-stack booking tests. Preserve existing data; confirm REST and socket CORS for the frontend origin.

## Phase 11 — Authentication and navigation

- [ ] RED: test successful login enabling protected content and rejected login displaying an error (two focused tests).
- [ ] Implement registration (name, email, password) and login forms using the existing auth endpoints.
- [ ] Store the JWT and necessary user/role information for the local session, attach Bearer tokens to protected requests, and clear session data on logout or expired/invalid authentication.
- [ ] Provide simple SPA navigation for Events, My Bookings and Logout; show Admin only to administrators. Prevent unauthenticated access to protected views.
- [ ] Do not offer role selection during registration. Admins retain normal user functionality.
- [ ] GREEN: run the tests; manually verify registration, logout, refresh and protected/admin navigation.

## Phase 12 — Event dashboard and search

- [x] Fetch upcoming events from `GET /api/events` and display event code, name, venue, category, date/time, price and available seats.
- [x] Add simple search/filter inputs for name, venue, category, date range and price range. Submit combined filters to `GET /api/events/search`; provide a reset button.
- [x] Show loading, empty results and API errors. Use simple responsive cards or a table.
- [ ] Manually verify listing, individual and combined filters, reset and empty results. Reuse backend search tests rather than duplicating all filter combinations in frontend tests.

## Phase 13 — Ticket booking

- [x] RED: test disabled booking for sold-out or started events (one parameterized behavior test), and rejection of invalid quantities without sending a request (one parameterized behavior test).
- [x] Add a ticket quantity input and Book button to each event; accept only positive whole numbers within the available seat count.
- [x] Disable booking when sold out, started or submitting; send the quantity to `POST /api/events/:id/book` using the existing API contract.
- [x] Show success or backend error and refresh authoritative availability after the operation. Any displayed price estimate is informational; the server determines the final price.
- [x] GREEN: run tests and manually verify successful booking, insufficient seats and updated availability.

## Phase 14 — My Bookings and cancellation

- [x] RED: test that cancellation is unavailable for cancelled bookings or started events (one parameterized behavior test).
- [x] Fetch the current user's bookings using `GET /api/bookings/me`; display event details, quantity, stored total price, booking date and status. Handle missing event details gracefully.
- [x] Show Cancel only for eligible confirmed bookings; use `POST /api/bookings/:id/cancel` and refresh bookings and availability after success.
- [x] Display loading, empty, success and error states.
- [x] GREEN: run tests and manually verify successful cancellation, restored seats and ineligible bookings.

## Phase 15 — Admin event and seat management

- [ ] RED: test that normal users cannot access admin controls while administrators can (one focused behavior test).
- [ ] Create a simple admin page with a reusable event form for creation and editing, containing all required event fields.
- [ ] Use `POST /api/events`, `PUT /api/events/:id` and `DELETE /api/events/:id`; confirm deletion and display backend errors, including confirmed-booking restrictions and duplicate codes.
- [ ] Add a positive whole-number seat input using `POST /api/events/:id/add-seats`.
- [ ] Refresh the event list after successful changes. Keep backend authorization independent of UI visibility.
- [ ] GREEN: run tests and manually verify create, edit, delete, add seats and rejected operations.

## Phase 16 — Real-time seat availability

- [ ] RED: test that a received seat update changes the displayed availability and disables booking when seats reach zero (one focused behavior test).
- [ ] Connect Socket.IO Client after login using the existing JWT handshake contract.
- [ ] Listen for `event:seats-updated` and update the matching event using `eventId` and `seatsAvailable`.
- [ ] Refresh authoritative event data through REST on reconnect, preserving active filters. Keep REST operations usable when the socket is disconnected.
- [ ] Remove listeners on unmount and disconnect on logout; avoid duplicate connections.
- [ ] GREEN: run tests and manually verify updates in two authenticated browser sessions after booking, cancellation and admin seat addition, plus reconnect synchronization.

## Phase 17 — Final full-stack verification

- [ ] Run all frontend and backend tests using isolated test data; record actual results and coverage reports.
- [ ] Verify the production frontend build and local startup instructions.
- [ ] Manually verify the complete user and admin flows, including error handling and real-time seat updates.
- [ ] Check desktop and mobile layouts, form labels, keyboard access and basic readability. Fix only meaningful issues.
- [ ] Review code and Git status; ensure secrets, database files and generated dependencies are excluded.

## Phase 18 — Documentation and submission

- [ ] Complete the README with project overview, backend/frontend setup, replica-set initialization, environment variables, manual admin creation, API usage and test commands.
- [ ] Include screenshots of the actual application and the test execution and coverage reports.
- [ ] Add the exact `My AI Usage` section with truthful tool usage, examples, review and reflection.
- [ ] Preserve every original AI conversation in `prompts/` according to the assignment; include appropriate AI co-author trailers in commits.
- [ ] Complete the remaining Phase 9 documentation item after verification.
- [ ] Verify all mandatory requirements, commit remaining work manually and prepare the public GitHub repository link or Git bundle. No deployment required.

## Proposed minimal frontend structure

```text
frontend/
  src/
    main.jsx
    App.jsx
    index.css
    pages/
    components/
    services/
  tests/
  .env.example
  package.json
```

Create only files needed for the current phase. The proposed automated frontend test scope is seven focused behavior tests (some parameterized), not a hard limit; add coverage only for meaningful gaps. Keep all frontend phases unchecked until implemented, verified and approved.
