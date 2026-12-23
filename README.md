# FacultyPulse — Anonymous Faculty Feedback System

**Aim:** Improve teaching quality through structured, anonymous-by-design faculty feedback and actionable analytics.

**Developer:** Akshay Gupta

A React dashboard with course selection, six rating dimensions, feedback submission, faculty rankings and charts. This edition preserves the original interface and calculation logic and adds an Express REST API and MongoDB persistence.

## Tech stack
React · Vite · Tailwind CSS · Recharts · Node.js · Express.js · MongoDB · REST API

## Run locally (Windows, macOS or Linux)
Install Node.js 24 and MongoDB Community Server, or obtain a MongoDB Atlas connection URI.

1. Clone this repository and open its folder in a terminal.
2. Run `npm ci`.
3. Copy `.env.example` to `.env`, set MONGO_URI and generate separate random SESSION_SECRET and ADMIN_TOKEN values (use `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` twice). Do not commit .env.
4. Start MongoDB if using a local database.
5. Run `npm run build` then `npm start`.
6. Open http://localhost:8000. No EXE is required: this is a browser-based application.

For development, run `npm run server` and `npm run dev` in separate terminals. Open the Vite URL. To preview without a database, set VITE_STORAGE_MODE=local in .env and run `npm run dev`; that mode uses only browser storage, not the REST API.

## REST API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Service health |
| GET | /api/departments, /api/faculty, /api/subjects, /api/classes | Demo catalog |
| GET | /api/feedback | Demo feedback and analytics inputs |
| POST | /api/feedback | Validate and submit ratings |
| GET | /api/settings | Demo configuration |
| PATCH | /api/settings | Update configuration (admin token) |
| POST | /api/reset | Reset demo data (admin token) |

## Tests and deployment
Run `npm test`, `npm run build` and `npm run lint`. API tests use an isolated in-memory store, not a real MongoDB instance. The MongoDB adapter needs a configured database for integration verification. A Render blueprint is included; supply your own MongoDB URI to deploy. The new deployment is not yet verified.

## Limitations
This is a demonstration, seeded with sample data. Do not enter personal information or real confidential feedback: demo feedback and comments are visible through the public API. No student identity is requested, but browser tokens and network infrastructure can still permit linkage; duplicate checks are per browser, not per person. The admin token protects updates and resets; this is not full login or role-based authentication. Rankings are illustrative, not institutional performance decisions.

Original frontend source reference: https://github.com/lalit-1608/FacultyPulse  
Original version demo: https://faculty-pulse-two.vercel.app/ (not the new API-backed deployment).
