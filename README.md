# Manufac Backend - Assignment (NodeJS)

## What this is
Express API to manage Products, using Postgres + Prisma. Uses Zod for validation and p-retry + randomnumberapi.com to simulate a flaky pricing service. Docker Compose brings up DB + API.

## Quick start (local with Docker Compose)
1. Copy `.env` (see example in repo).
2. Start services:
   ```bash
   docker-compose up --build
