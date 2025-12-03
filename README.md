
# SlideGen — Full Repo Scaffold (Backend + Frontend)

This repository is a scaffold for the single-tenant Slide Generation SaaS described previously.
It includes a backend (NestJS-style structure) and a frontend (Vite + React + Tailwind) plus
`docker-compose.yml` for local dev using MongoDB, Redis, and MinIO (S3-compatible).

> NOTE: This scaffold provides working boilerplate to run locally and to extend. It is not the full production-ready implementation but includes the full structure and working examples for auth, generation outline, OpenAI integration stub, PPTX export stub, and file upload using MinIO.

## How to run (development)
1. Copy `.env.example` -> `.env` and update variables as needed.
2. Ensure Docker is running.
3. From this folder run:
   ```bash
   docker-compose up --build
   ```
4. Backend API will be available at `http://localhost:4000/api/v1`
   Frontend at `http://localhost:5173`

## What is included
- backend/: NestJS-like TypeScript backend (simplified) with endpoints for auth, templates, presentations (generate outline), export queue (worker stub).
- frontend/: Vite + React + Tailwind minimal app with Landing page and Outline flow.
- docker-compose.yml: Mongo, Redis, MinIO, backend, frontend.
- scripts/seed-admin.ts: seed admin user (run inside backend container).
- .env.example: environment variables for local dev.

## Next steps
- Replace OpenAI stubs with real OpenAI key and API calls.
- Harden auth, implement refresh tokens securely (HTTP-only cookies).
- Add real billing integration (Stripe) and persistence of token usage.

