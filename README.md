# Project Management System

A full-stack project management app with React, Express, MongoDB, JWT cookie auth, project membership, Kanban boards, task comments, and dashboard analytics.

## Tech Stack

- Frontend: React 18, Vite, React Router v6, Tailwind CSS, Axios, TanStack Query, react-hot-toast, @hello-pangea/dnd
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, express-validator, dotenv, cors, helmet

## Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

3. Start MongoDB locally, or update `server/.env` with your MongoDB connection string.

4. Seed sample data:

```bash
npm run seed
```

5. Run the full stack:

```bash
npm run dev
```

The client runs at `http://localhost:5173` and the API runs at `http://localhost:5000`.

## Demo Accounts

After seeding:

- Admin: `admin@example.com` / `password123`
- Member: `maya@example.com` / `password123`
- Member: `liam@example.com` / `password123`

## Scripts

- `npm run dev` - run client and server together
- `npm run build` - build the React app
- `npm run seed` - seed the database
- `npm run install:all` - install root, server, and client dependencies

## API Response Shape

All API responses follow:

```json
{
  "success": true,
  "data": {},
  "message": "Message"
}
```
