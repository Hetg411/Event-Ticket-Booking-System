## 1. Project Overview

**Project Name:** Event Ticket Booking System

**Assessment:** Incubyte TDD Kata

The objective is to design, develop and test a full-stack Event Ticket Booking System that allows users to discover events, book tickets and manage their bookings. Administrators can manage events and seat availability.

The application must provide real-time seat availability updates using WebSocket-based communication.

The project must demonstrate:

- Test-Driven Development (TDD).
- Clean coding practices.
- RESTful API development.
- Database management.
- Frontend development.
- Real-time communication.
- Meaningful test coverage.
- Clear Git commit history.
- Transparent and responsible AI usage.

Prioritize correctness, simplicity, readability and maintainability.

The assignment requirements are the primary source of truth. Follow the implementation sequence defined in `plan.md`.

## 2. Technology Stack

### Backend

- Node.js
- Express.js
- JavaScript
- CommonJS (`require` and `module.exports`)
- JWT for token-based authentication
- bcrypt for password hashing
- Socket.IO for real-time communication

### Database

- Local MongoDB
- Mongoose ODM
- MongoDB Compass for manual database management

The application must use a persistent MongoDB database.

### Frontend

- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Tailwind CSS
- Socket.IO Client

### Backend Testing

- Jest
- Supertest
- MongoDB Memory Server for isolated database integration testing
- Socket.IO Client for real-time communication testing

### Frontend Testing

- Vitest
- React Testing Library

### Development Tools

- Git
- GitHub
- Visual Studio Code
- GitHub Copilot
- ChatGPT

Do not introduce additional libraries, frameworks or technologies without approval.

## 3. Functional Requirements

### 3.1 Authentication

- User registration.
- User login.
- JWT-based authentication.
- Role-based authorization.
- Password hashing.
- Protected API endpoints.

Support two user roles:

- `user`
- `admin`

All publicly registered users must receive the `user` role.

Administrators will be created manually by registering a normal user and updating their role in MongoDB Compass.

Never allow users to assign themselves the admin role through registration or other public APIs.

Administrators can also perform normal user operations, including booking and cancelling their own tickets.

### 3.2 Event Management

Each event must contain:

- Unique ID.
- Unique event code.
- Name.
- Venue.
- Category.
- Date and time.
- Ticket price.
- Number of available seats.

Administrators must be able to:

- Create events.
- Update events.
- Delete events.
- Add seats to events.

Authenticated users must be able to:

- View upcoming events.
- Search and filter events.
- View real-time seat availability.

### 3.3 Event Search

Support searching and filtering by:

- Event name.
- Venue.
- Category.
- Date range.
- Price range.

Support combining applicable search filters.

### 3.4 Ticket Booking

Authenticated users must be able to:

- Book tickets for an event.
- Select the number of tickets.
- View their own bookings.
- Cancel eligible bookings.

Each successful booking must store:

- User reference.
- Event reference.
- Number of tickets.
- Total price at the time of booking.
- Booking date and time.
- Booking status (`confirmed` or `cancelled`).

### 3.5 Real-Time Seat Availability

Use Socket.IO to synchronize seat availability across connected clients.

Real-time updates must occur when:

- A user successfully books tickets.
- A user successfully cancels a booking.
- An administrator successfully adds seats.
- An administrator updates seat availability, if supported by the event update operation.

Connected clients must receive the latest available seat count without manually refreshing the page.

## 4. Mandatory API Endpoints

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`

### Events

- `POST /api/events` — Admin only.
- `GET /api/events` — Authenticated users.
- `GET /api/events/search` — Authenticated users.
- `PUT /api/events/:id` — Admin only.
- `DELETE /api/events/:id` — Admin only.

### Bookings and Seat Management

- `POST /api/events/:id/book` — Authenticated users.
- `POST /api/events/:id/add-seats` — Admin only.
- `GET /api/bookings/me` — Authenticated users.
- `POST /api/bookings/:id/cancel` — Booking owner only.

Do not change the mandatory endpoint paths without approval.

All booking, cancellation and seat management operations must be performed through REST APIs.

Socket.IO must be used for broadcasting real-time updates, not as a replacement for the REST API.

## 5. Business Rules

### 5.1 Event Code

- Every event must have a unique event code.
- Duplicate event codes must be rejected during event creation.
- Duplicate event codes must be rejected during event updates.
- Return clear error messages for duplicate event codes.

### 5.2 Ticket Booking

- Ticket quantity must be a positive whole number.
- Ticket quantity must be at least one.
- Users cannot book more tickets than the available seats.
- Users cannot book events that have already started.
- Invalid booking requests must not change seat availability.
- Successful bookings must decrease available seats by the booked quantity.
- Successful bookings must create a booking record.
- Total price must be calculated using the event's ticket price at the time of booking.
- Future changes to event ticket prices must not change existing booking totals.
- Prevent overbooking when concurrent booking requests occur.

### 5.3 Cancellation

- Only the booking owner can cancel a booking.
- A booking can only be cancelled before the event starts.
- A booking cannot be cancelled twice.
- Cancellation must update the booking status to `cancelled`.
- Cancellation must restore the booked tickets to the event's available seats.
- Invalid cancellation requests must not change booking status or seat availability.
- Administrators cannot cancel another user's booking merely because they are administrators.

### 5.4 Seat Management

- Only administrators can add seats.
- The number of seats being added must be a positive whole number.
- Invalid requests must not modify seat availability.

### 5.5 Event Deletion

- Only administrators can delete events.
- Reject deletion if the event has confirmed bookings.
- Return a clear error message explaining why deletion is not allowed.
- Preserve historical booking information.

### 5.6 Data Consistency

Booking creation, cancellation and seat availability updates must maintain consistent data.

Consider concurrent requests and partial database failures when implementing these operations.

MongoDB must remain the single source of truth for seat availability.

Never rely on frontend state or WebSocket messages to determine whether a booking is valid.

Discuss the proposed approach before implementing critical database consistency mechanisms.

## 6. Coding Standards

Follow clean coding practices and prioritize simplicity, clarity, maintainability and reliability.

Prefer explicit and straightforward implementations over unnecessarily clever or complicated solutions.

### Preferred Coding Practices

- Use meaningful variable, function and file names.
- Prefer straightforward loops and conditional statements when they improve readability.
- Use `if/else` statements where appropriate.
- Use `async/await` for asynchronous operations.
- Use `try/catch` for appropriate error handling.
- Use `const` and `let` appropriately.
- Keep functions small and focused.
- Follow the single responsibility principle.
- Apply SOLID principles where appropriate.
- Follow DRY and KISS principles.
- Use CommonJS for backend modules.
- Use ES modules for React frontend modules.
- Add meaningful comments for important or non-obvious logic.
- Follow consistent naming and formatting conventions.

### Avoid Unnecessary Complexity

Avoid the following unless they provide a clear and justified benefit:

- Nested ternary operators.
- Unnecessarily complex JavaScript syntax.
- Complicated destructuring.
- Excessive use of `reduce()`.
- Complicated method chaining.
- Difficult-to-read functional programming patterns.
- Advanced metaprogramming.
- Unnecessary design patterns.
- Excessive abstraction.
- Unnecessary architectural layers.
- Clever one-line solutions.
- Premature optimization.
- Overengineering.

Standard methods such as `map()`, `filter()` and `find()` may be used when they improve readability.

Do not sacrifice readability merely to reduce the number of lines of code.

Code should be easy for other developers to understand, review, test, debug and maintain.

When advanced language features or design patterns are necessary, explain their purpose and justification after implementation.

## 7. Project Architecture

Maintain a clear separation between the frontend and backend.

Organize backend code according to its responsibilities:

- Routes.
- Controllers.
- Services.
- Models.
- Middleware.
- Configuration.
- Utilities.
- Socket communication.
- Tests.

Keep business logic separate from HTTP request handling where appropriate.

Use a single `app.js` file for Express application initialization and HTTP server startup.

Export the Express application for Supertest testing. Use `require.main === module` so the server does not start when tests import `app.js`. Establish the MongoDB connection before calling `app.listen()`.

Attach Socket.IO to the HTTP server returned by `app.listen()` when real-time communication is implemented.

Keep Socket.IO communication separate from core business logic where practical.

Do not create unnecessary repository layers, base classes, factories or abstractions.

Follow the detailed project structure defined in `plan.md`.

## 8. Mandatory Test-Driven Development

Follow the Red-Green-Refactor development cycle.

TDD is mandatory for backend functionality and should also be applied to important frontend behavior.

Work on one logical feature or group of closely related behaviors at a time.

Multiple related test cases may be written together during a RED phase.

Do not combine unrelated features into a single TDD cycle.

### 8.1 RED Phase — Write Failing Tests

During this phase:

1. Understand the current feature requirements.
2. Identify expected behavior, invalid scenarios and edge cases.
3. Write meaningful tests before implementing functionality.
4. Run the tests.
5. Verify that the new tests fail for the expected reasons.
6. Verify that previously passing tests still pass.

Multiple related tests may be written together.

For example, a ticket booking RED phase may include tests for:

- Successful ticket booking.
- Insufficient available seats.
- Zero tickets.
- Negative ticket quantity.
- Fractional ticket quantity.
- Booking a past event.
- Unchanged seat availability after invalid requests.

Minimal test scaffolding or placeholder interfaces may be created when necessary.

Do not implement actual feature functionality during the RED phase.

Do not intentionally introduce incorrect functionality to create failing tests.

A dependency installation error, database connection error or unrelated configuration error must not be treated as a successful RED phase.

After completing the RED phase:

- Explain the written test cases.
- Show actual test execution results.
- Explain why the new tests failed.
- Suggest Git staging commands and a commit message with AI co-authorship.
- Stop and wait for confirmation.

Example commit message:

`test(booking): RED - add ticket booking and validation tests`

### 8.2 GREEN Phase — Implement Functionality

Begin only after confirmation that the RED commit has been created.

During this phase:

1. Implement the minimum correct functionality required to satisfy the tests.
2. Follow the coding standards.
3. Run the newly written tests.
4. Run the existing test suite.
5. Verify that all tests pass.

Do not implement unrelated functionality.

Do not remove, skip or weaken valid tests merely to make them pass.

If a test is genuinely incorrect, explain the issue and obtain approval before changing it.

After completing the GREEN phase:

- Explain the implemented functionality.
- Explain important code changes.
- Show actual test execution results.
- Suggest Git staging commands and a commit message with AI co-authorship.
- Stop and wait for confirmation.

Example commit message:

`feat(booking): GREEN - implement ticket booking functionality`

### 8.3 REFACTOR Phase — Improve Code Quality

Begin only after confirmation that the GREEN commit has been created.

During this phase:

- Review code readability.
- Improve variable and function names where necessary.
- Remove unnecessary complexity.
- Eliminate meaningful code duplication.
- Improve code organization.
- Preserve existing functionality.
- Run the complete test suite.

Do not introduce new functionality during refactoring.

If no meaningful refactoring is required, explain why and do not create artificial changes or unnecessary commits.

After completing the REFACTOR phase:

- Explain the improvements.
- Show actual test execution results.
- Suggest Git staging commands and a commit message with AI co-authorship if changes were made.
- Stop and wait for confirmation.

Example commit message:

`refactor(booking): simplify ticket validation and booking logic`

### 8.4 TDD Restrictions

Never:

- Implement functionality before writing its tests.
- Combine RED and GREEN into a single commit.
- Automatically proceed to the next phase.
- Hide failing tests.
- Fabricate test results.
- Skip tests to obtain passing results.
- Write tests that simply reproduce implementation details.
- Create meaningless refactoring commits.

## 9. Testing Guidelines

### 9.1 Unit Testing

Use Jest to test individual functions and business logic independently where practical.

Prioritize:

- Validation logic.
- Business rules.
- Price calculations.
- Date and time restrictions.
- Important utility functions.

### 9.2 Integration Testing

Use Jest and Supertest to test:

- Authentication endpoints.
- Protected endpoints.
- Role-based authorization.
- Event CRUD operations.
- Search and filtering.
- Ticket booking.
- Seat management.
- Booking cancellation.
- Database state changes.
- HTTP status codes and response bodies.
- Concurrent booking requests.

Verify both API responses and database state for important business operations.

### 9.3 Database Testing

- Use MongoDB Memory Server for isolated integration testing.
- Never run automated tests against the development database.
- Use a test database configuration that cannot accidentally target the development database.
- Clean test data between tests.
- Close database connections after test execution.
- Ensure tests do not depend on execution order.
- Use a replica-set test configuration if MongoDB transactions are required.

### 9.4 Frontend Testing

Use Vitest and React Testing Library for important frontend functionality.

Prioritize:

- Registration and login form behavior.
- Ticket quantity validation.
- Disabled booking buttons for sold-out or started events.
- Booking cancellation eligibility.
- Important conditional rendering.
- Loading and error states.
- Real-time seat availability updates.

Avoid spending excessive time testing purely visual details.

### 9.5 Socket.IO Testing

Follow TDD when implementing real-time functionality.

Test the following scenarios:

- Successful booking broadcasts updated seat availability.
- Successful cancellation broadcasts restored seat availability.
- Successful seat addition broadcasts updated seat availability.
- Multiple connected clients receive the updated seat count.
- Failed booking requests do not broadcast seat updates.
- Failed cancellation requests do not broadcast seat updates.
- Unauthorized socket connections are rejected.
- Updates contain the correct event ID and available seat count.
- Reconnected clients synchronize with the latest database state.

Close socket connections and HTTP servers after tests.

Avoid unnecessary timing-based delays in automated tests.

### 9.6 Test Quality and Coverage

- Use descriptive test names.
- Follow Arrange-Act-Assert where appropriate.
- Test actual behavior.
- Cover positive and negative scenarios.
- Cover important edge cases.
- Avoid unnecessary mocking.
- Keep tests independent and repeatable.
- Generate coverage reports.

Aim for high and meaningful test coverage without a fixed numerical target.

Prioritize critical business logic over artificial coverage improvements.

Never claim that tests passed without actually running them.

## 10. Real-Time Communication Guidelines

Use Socket.IO on the backend and Socket.IO Client on the frontend.

### 10.1 Socket Event

Use the following event name for seat availability updates:

`event:seats-updated`

The event payload should contain:

- `eventId`
- `seatsAvailable`

Example payload:

```json
{
    "eventId": "event-id",
    "seatsAvailable": 47
}
```

### 10.2 Backend Responsibilities

- Authenticate socket connections using JWT.
- Perform all business operations through the REST API.
- Validate requests and enforce business rules.
- Persist database changes before broadcasting socket events.
- Broadcast the latest available seat count to authenticated connected clients.
- Never broadcast seat updates for failed operations.
- Never expose private booking or user information through public seat update events.
- Do not duplicate business logic inside socket handlers.
- Do not allow clients to directly modify seat availability through socket events.

### 10.3 Frontend Responsibilities

- Establish a socket connection after authentication.
- Listen for `event:seats-updated` events.
- Update the corresponding event in the application state.
- Update seat availability without refreshing the page.
- Disable booking controls when an event becomes sold out.
- Fetch the latest event data through REST APIs when reconnecting.
- Remove socket listeners when components unmount.
- Disconnect the socket when the user logs out.
- Avoid duplicate socket connections and event listeners.

### 10.4 Reliability

Socket.IO is responsible for communicating updates, not guaranteeing database consistency.

MongoDB remains the authoritative source of seat availability.

Handle disconnected clients and stale or out-of-order updates appropriately. Refresh authoritative event data when necessary.

The REST API must continue to function correctly even if real-time communication is temporarily unavailable.

Do not introduce Redis, message brokers or distributed socket infrastructure for the current local application.

## 11. Frontend Requirements

Build a responsive single-page application using React, Vite and Tailwind CSS.

### Authentication Pages

- Registration form.
- Login form.
- Appropriate validation and error messages.

### Event Dashboard

- Display upcoming events.
- Display event information clearly.
- Support searching and filtering.
- Display real-time seat availability.
- Allow users to select ticket quantity.
- Provide a booking button.
- Disable booking for sold-out or already-started events.
- Update booking controls when seat availability changes.

### My Bookings Page

- Display the logged-in user's bookings.
- Display booking information and status.
- Provide a cancellation button for eligible bookings.
- Prevent cancellation of already-cancelled bookings or bookings for started events.

### Admin Interface

Provide functionality to:

- Create events.
- Update events.
- Delete events.
- Add seats.

Only administrators should see admin-specific controls.

Backend authorization must still be enforced independently of frontend visibility.

### UI Guidelines

- Use functional React components.
- Use standard React hooks.
- Keep state management simple.
- Use reusable components where appropriate.
- Provide loading, success and error states.
- Use a responsive layout.
- Maintain consistent styling.
- Keep API communication organized.
- Avoid unnecessary animations.
- Avoid complicated state management libraries.

The application should be visually appealing without sacrificing mandatory functionality or testing.

## 12. Git and Version Control

Use a fresh Git repository specifically created for this assessment.

The first commit must be dated after receiving the assessment.

Do not reuse repositories or code from previous Incubyte assessments or copy implementations from other developers.

### Commit Rules

- Commit changes frequently.
- Keep commits small and focused.
- Maintain a visible Red-Green-Refactor pattern.
- Use separate commits for each TDD phase.
- Suggest descriptive commit messages.
- Suggest specific files to stage.
- Do not blindly stage all files.
- Do not rewrite Git history.
- Do not automatically commit or push changes.

All Git commands will be executed manually.

Wait for confirmation before proceeding to the next TDD phase.

### Commit Conventions

- `chore:` — Project setup and configuration.
- `docs:` — Documentation.
- `test:` — Tests.
- `feat:` — New functionality.
- `fix:` — Bug fixes.
- `refactor:` — Code quality improvements.
- `style:` — Formatting or visual styling.

## 13. Mandatory AI Usage Policy

The Incubyte assessment encourages AI usage but requires complete transparency.

### 13.1 AI Co-authorship

Every commit involving AI assistance must include the appropriate AI co-author trailer.

This includes AI assistance with:

- Planning.
- Documentation.
- Boilerplate generation.
- Test creation.
- Implementation.
- Debugging.
- Refactoring.

When suggesting commit commands, include a short, truthful description of how AI contributed and the relevant co-author trailer.

Example commit message:

```text
test(booking): RED - add booking tests

Used GitHub Copilot to generate booking test cases and assertions.


Co-authored-by: GitHub Copilot <copilot@users.noreply.github.com>
```

For ChatGPT-assisted work, use:

`Co-authored-by: ChatGPT <chatgpt@users.noreply.github.com>`

For GitHub Copilot-assisted work, use:

`Co-authored-by: GitHub Copilot <copilot@users.noreply.github.com>`

Include both trailers when both tools contributed.

Follow the assignment's required spacing and trailer format when preparing the final commit message.

Never falsely claim that work was completed without AI assistance.

### 13.2 AI Conversation History

Maintain a `prompts/` directory at the root of the repository.

Preserve every AI conversation used for this assessment, including planning conversations.

Organize histories by tool where appropriate:

- `prompts/chatgpt/`
- `prompts/github-copilot/`

Requirements:

- Preserve original exported or saved conversation formats.
- Do not summarize conversation history.
- Do not edit or convert exported history.
- Do not fabricate conversation history.
- Public share links are acceptable.
- Credentials, personal information and local file paths may be redacted.
- If a tool cannot export or save its history, preserve a complete copy of the conversation and identify the tool.

Provide a reminder to preserve conversation history at the end of each development session.

### 13.3 README AI Documentation

The final `README.md` must contain a section titled exactly:

`My AI Usage`

This section must describe:

- Which AI tools were used.
- How each tool was used.
- Examples of AI assistance.
- How generated code was reviewed and verified.
- Reflection on how AI impacted the development workflow.

The documentation must accurately reflect actual AI usage.

## 14. Security and Configuration

- Never hardcode passwords, JWT secrets or database credentials.
- Use environment variables for sensitive configuration.
- Maintain a `.env.example` file.
- Exclude actual `.env` files from Git.
- Hash passwords before storing them.
- Never return password hashes in API responses.
- Validate incoming request data.
- Enforce backend authentication and authorization.
- Authenticate Socket.IO connections.
- Prevent unauthorized access to other users' bookings.
- Configure CORS appropriately for REST and socket communication.
- Use appropriate HTTP status codes.
- Return clear and consistent error messages.
- Do not expose sensitive information in logs or responses.

## 15. Development Workflow

Before working on any task:

1. Read `AGENTS.md`.
2. Read `plan.md`.
3. Identify the approved task and its current TDD phase.
4. Understand the relevant assignment requirements.
5. Inspect existing code and tests.

During development:

- Work only on the approved task.
- Complete one logical feature at a time.
- Do not implement the entire application at once.
- Do not modify unrelated files.
- Do not introduce unnecessary features.
- Do not install unapproved dependencies.
- Ask questions when requirements are unclear.
- Do not make major architectural decisions without approval.
- Reuse existing code where appropriate.
- Follow the established project structure.

Update progress in `plan.md` only after the relevant work has been verified and approved.

Do not automatically start the next task.

## 16. Explanation and Communication

Explain the implementation after completing the approved changes.

After every development step, provide:

1. Summary of completed work.
2. Files created or modified.
3. Explanation of important code and logic.
4. Explanation of significant technical decisions.
5. Actual test execution results.
6. Errors or unresolved issues.
7. Suggested Git staging commands.
8. Suggested commit message with AI co-authorship.
9. Next proposed step.

Keep explanations concise, practical and technically accurate.

Use appropriate software engineering terminology.

Do not provide lengthy theoretical explanations unless requested.

Stop and wait for approval after completing the current step.

## 17. Scope and Priorities

Prioritize:

1. Mandatory backend functionality.
2. Critical business rules and data consistency.
3. Test-Driven Development.
4. Real-time seat availability.
5. Mandatory frontend functionality.
6. Test reports and documentation.
7. Final verification.

Avoid unnecessary features such as:

- Payment gateway integration.
- Email notifications.
- Interactive seat selection maps.
- Microservices.
- Redis.
- Advanced analytics.
- Complex design patterns.
- Cloud deployment.

The application will run locally.

Deployment is optional according to the assessment and is outside the current project scope.

Real-time seat availability is an intentional enhancement. It must not compromise mandatory assignment functionality, test quality or data consistency.

## 18. Final Deliverables

Prepare the following deliverables:

- Complete backend application.
- Complete frontend application.
- Persistent MongoDB integration.
- Real-time seat availability using Socket.IO.
- Public GitHub repository link or Git bundle.
- Meaningful automated tests.
- Test execution report.
- Test coverage report.
- Comprehensive `README.md`.
- Backend and frontend setup instructions.
- Instructions for manually creating an administrator.
- Application screenshots.
- Mandatory `My AI Usage` section.
- Complete AI conversation history inside `prompts/`.
- Clear Red-Green-Refactor Git commit history.

## 19. Definition of Done

A feature is complete only when:

- Assignment requirements are satisfied.
- Relevant tests were written before implementation.
- The RED phase was verified.
- The GREEN phase was verified.
- Meaningful refactoring was performed where necessary.
- All existing and new tests pass.
- Important edge cases are covered.
- The implementation is readable and maintainable.
- No unrelated functionality was introduced.
- Appropriate Git commits were created.
- AI assistance was properly acknowledged.
- The work was reviewed and approved.

The entire project is complete only when all mandatory requirements and deliverables have been verified.

When uncertain, ask for clarification instead of making assumptions.