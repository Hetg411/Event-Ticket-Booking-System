# Event Ticket Booking System

## Backend Setup

The backend uses Node.js, Express, CommonJS, Mongoose and MongoDB.

```powershell
cd backend
npm install
copy .env.example .env
npm run dev
```

Set `MONGODB_URI` to the local development database. Do not use this URI for automated tests.

## MongoDB Memory Server

Automated testing is configured before functional implementation. Tests will use a separate MongoDB Memory Server instance and must never modify the development database.

When testing is activated, set `MONGOMS_SYSTEM_BINARY` to the local `mongod.exe` executable and disable post-install downloads:

```powershell
$env:MONGOMS_SYSTEM_BINARY="C:\absolute\path\to\mongod.exe"
$env:MONGOMS_DISABLE_POSTINSTALL="1"
npm test
```

Do not commit an actual `.env` file or machine-specific executable path. The test setup requires `MONGOMS_SYSTEM_BINARY`; it will fail clearly instead of downloading a MongoDB binary.
