# Real-Time Order Update System

This project demonstrates a real-time database update flow for an interview assignment using:
- Node.js + Express
- Socket.io for WebSocket broadcasting
- Prisma ORM with PostgreSQL
- A simple HTML/JavaScript frontend

## How it works

The backend uses a Prisma Client Extension (`$extends`) and hooks into the `order` model mutation query pipeline. When a `create`, `update`, `delete`, or `upsert` succeeds, the extension emits a `db_change` event through Socket.io to every connected client.

This avoids polling entirely. Instead of repeatedly asking the database for changes, the application listens at the ORM layer and pushes updates as soon as they happen.

## Installation

```bash
npm install
```

## Generate Prisma Client

```bash
npx prisma generate
```

## Apply schema to the database

```bash
npx prisma db push
```

## Start the server

```bash
node server.js
```

Then open:

```text
http://localhost:3000
```

## Test the real-time flow

Use the REST endpoints:

- `POST /orders`
- `PUT /orders/:id`
- `DELETE /orders/:id`

When any of these requests succeeds, the connected browser page will show a real-time `db_change` notification immediately.

## Why this fulfills the assignment

- No polling is used.
- Prisma intercepts mutations at the ORM level.
- Socket.io pushes updates instantly to the UI.
- The approach is efficient, low-latency, and scalable for real-time dashboards.
