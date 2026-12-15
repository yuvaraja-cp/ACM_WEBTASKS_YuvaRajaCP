# Stock Room Manager Backend (Task 3)

Node.js, Express, and PostgreSQL REST API for the Stock Room Manager application.

## Setup & Running Locally
1. Create a PostgreSQL database named `stock_room_db` and run `db/schema.sql`.
2. Navigate to `task3`:
   cd task3
3. Install dependencies:
   npm install
4. Copy `.env.example` to `.env` and set `DATABASE_URL`.
5. Start the server:
   npm start

## REST API Endpoints
- `GET /health` — Health and database check.
- `GET /api/items` — List all inventory items.
- `POST /api/items` — Create a new inventory item.
- `PUT /api/items/:id` — Update an existing item or stock quantity.
- `DELETE /api/items/:id` — Delete an item by ID.

## Deployment
- Backend URL: `https://acm-webtasks-yuvarajacp.onrender.com`