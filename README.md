# Manufac Analytics – SDE Backend Assignment (Node.js)

This repository contains my solution for the **Manufac Analytics Backend Assignment**.  
The project implements a product catalog management service with flaky pricing service integration, built with **Node.js, Express, Prisma, and PostgreSQL**, containerized using **Docker Compose**.

---

## Features

- Product CRUD APIs:
  - Create, List, Get, Update, Delete products
- Product validation with **Zod**
- Database: **PostgreSQL** with Prisma ORM
- Flaky external pricing service with retry logic
- Error handling with appropriate HTTP status codes
- Containerized stack with **Docker Compose**

---

## Tech Stack

- **Node.js** (Express)
- **Prisma** ORM
- **PostgreSQL**
- **Zod** for validation
- **p-retry** for flaky service handling
- **Docker & Docker Compose**


### 1. Clone repository
```bash
git clone https://github.com/hariom916507/hariom-patidar-manufac-nodejs.git
cd hariom-patidar-manufac-nodejs

## Setup & Run
- docker compose up --build

## Health checkup
- curl http://localhost:4000/health
  output: { "status": "ok" }


## Create product
curl -X POST http://localhost:4000/products \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "SKU_001",
    "name": "Sample Product",
    "baseCost": 100.00,
    "currency": "INR",
    "tags": ["tag1","tag2"]
  }'


## List Products
- curl http://localhost:4000/products?limit=10&offset=0

## Get Product by ID
- curl http://localhost:4000/products/<id>

## Update Product
- curl -X PATCH http://localhost:4000/products/<id> \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Product"}'

## Delete Product
- curl -X DELETE http://localhost:4000/products/<id>


## Error Handling
400 – Validation error (invalid request body)

404 – Product not found

409 – Duplicate SKU

502 – Pricing service failed after retries

500 – Internal server error


