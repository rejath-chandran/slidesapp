
# Backend (SlideGen)

This is a simplified NestJS-style (Express + TypeScript) backend scaffold for SlideGen.
It exposes REST endpoints under `/api/v1/...`.

## Available scripts
- `npm run dev` – start dev server with ts-node-dev
- `npm run start` – start with ts-node
- `npm run seed` – run seed script to create admin user (reads .env)

## Important notes
- OpenAI integration is stubbed if `OPENAI_API_KEY` is not provided.
- File exports are stubbed to a fake S3 URL for demo purposes.
