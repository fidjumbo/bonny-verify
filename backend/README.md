# Bonny Verify Backend

A JavaScript-only Node.js/Express/MongoDB modular backend foundation for Bonny Verify.

## Included in this delivery

- Express application with versioned API (`/api/v1`)
- MongoDB/Mongoose connection configuration
- User registration, login, JWT authentication and current-user endpoint
- Role and ownership middleware
- Jobs and job applications
- Events/opportunities and applications
- Books for Ibani language/history
- Workplace complaints
- Notifications
- Basic cross-module search
- Health/readiness endpoints
- Validation, centralized errors, security headers, rate limiting, structured logs
- Seed script for skills, departments and Bonny compounds
- Initial automated API tests and a k6 load-test example

## Important status note

This is an initial implementation, not a claim of production certification or verified capacity for 100,000–200,000 concurrent users. Payment-provider integration, email/OTP delivery, production object storage, comprehensive admin workflows, and extensive load/security testing require further configuration and work. Never accept a client-supplied payment status as proof of payment.

## Requirements

- Node.js 20+
- MongoDB 7+ recommended
- npm

## Setup

1. Extract the ZIP.
2. Open a terminal in this folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env`.
5. Replace both JWT secrets with long, random values. Set `MONGODB_URI` and `CLIENT_ORIGINS`.
6. Start MongoDB.
7. Run the seed script:

   ```bash
   npm run seed:lookups
   ```

8. Start the development server:

   ```bash
   npm run dev
   ```

Health check: `GET http://localhost:5000/api/v1/health`

## Authentication

Register at `POST /api/v1/auth/register` and log in at `POST /api/v1/auth/login`. Send the returned access token as:

`Authorization: Bearer <accessToken>`

For local development, users can register as ordinary users only. Privileged roles must be provisioned through a controlled administrative process; do not add public role selection.

To provision an authorized manager after registering their account, run `node scripts/provisionAdmin.js person@example.com job_manager` (or the required privileged role). Keep this operation restricted to trusted operators; do not expose it as a public API.

## Initial routes

- `GET /api/v1/health`
- `GET /api/v1/ready`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `PATCH /api/v1/users/me`
- `GET /api/v1/users/lookups`
- `GET|POST /api/v1/jobs`
- `GET /api/v1/jobs/:id`
- `POST /api/v1/jobs/:id/applications`
- `GET /api/v1/jobs/:id/applications` (authorized job-office roles)
- `GET|POST /api/v1/opportunities`
- `POST /api/v1/opportunities/:id/applications`
- `GET|POST /api/v1/books`
- `GET /api/v1/books/:id`
- `POST /api/v1/complaints`
- `GET /api/v1/complaints/mine`
- `GET /api/v1/notifications`
- `PATCH /api/v1/notifications/:id/read`
- `GET /api/v1/search?q=...`

Most list endpoints support `page` and `limit`. The server caps page size.

## Security and deployment checklist

Before production:
- Use a managed MongoDB deployment with authentication, network restrictions, backups and tested restore procedures.
- Use a secret manager for credentials; never commit `.env`.
- Configure HTTPS, trusted proxy settings and strict CORS for the actual deployment.
- Add email verification/OTP and password-reset delivery.
- Add provider-verified payment webhooks and idempotency.
- Add object storage and malware/content checks for uploaded media; this delivery intentionally does not accept arbitrary file uploads.
- Review privacy, retention, consent and Nigeria's applicable data-protection requirements.
- Add full admin workflows, audit trails and abuse monitoring.
- Run unit/integration tests, dependency/security scanning and realistic load tests.
- Configure monitoring, alerting, backups, recovery objectives and graceful deployment.
- Do not claim a concurrent-user capacity until tests against production-like infrastructure demonstrate it.

## Performance principles

The code uses bounded pagination, indexes on common access patterns, lean list queries where applicable, bounded request bodies, rate limiting and structured logs. These are starting points, not substitutes for measuring query plans, workload mix, database sizing, connection pools and deployment topology.

## Tests

Run `npm test`. A k6 sample is provided at `load-tests/api-smoke.js`; install k6 separately and run it only against an environment you own.
