# Installation and Configuration Guide

This guide explains how to install and run the Project Management System on a new computer.

## 1. Prerequisites

Install these before starting:

- Node.js 20 or later
- npm, included with Node.js
- MongoDB Community Server, or a MongoDB Atlas connection string
- Git, optional but recommended

Check Node and npm:

```bash
node --version
npm --version
```

## 2. Project Location

Place or clone the project anywhere on your computer. The project has this structure:

```text
project-management-system/
  client/
  server/
  package.json
  README.md
```

Open a terminal in the root project folder, the folder that contains the root `package.json`.

## 3. Environment Files

Create the backend environment file:

```bash
cp server/.env.example server/.env
```

Create the frontend environment file:

```bash
cp client/.env.example client/.env
```

On Windows PowerShell, use:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

## 4. Backend Configuration

Open `server/.env` and configure:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/projectmanager
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Recommended changes:

- Replace `JWT_SECRET` with a long random secret.
- Keep `PORT=5000` unless another app already uses that port.
- Keep `CLIENT_URL=http://localhost:5173` for local Vite development.

## 5. MongoDB Setup

### Option A: Local MongoDB

Install MongoDB Community Server and start the MongoDB service.

Use this value in `server/.env`:

```env
MONGODB_URI=mongodb://localhost:27017/projectmanager
```

The database name is `projectmanager`.

### Option B: MongoDB Atlas

Create a MongoDB Atlas cluster, then replace `MONGODB_URI` with your Atlas connection string:

```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster-url/projectmanager
```

Make sure your Atlas network access allows your current IP address.

## 6. Frontend Configuration

Open `client/.env`:

```env
VITE_API_URL=http://localhost:5000
```

This should match the backend server URL.

## 7. Install Dependencies

From the root project folder, run:

```bash
npm run install:all
```

This installs dependencies for:

- root scripts
- `server`
- `client`

## 8. Seed Sample Data

If you want sample users, projects, and tasks, run:

```bash
npm run seed
```

Warning: the seed script clears existing users, projects, and tasks in the configured database before adding sample data.

Demo accounts after seeding:

```text
Admin:  admin@example.com / password123
Member: maya@example.com  / password123
Member: liam@example.com  / password123
```

## 9. Run the App

Start both backend and frontend:

```bash
npm run dev
```

Open the app:

```text
http://localhost:5173
```

API health check:

```text
http://localhost:5000/api/health
```

## 10. Build the Frontend

To create a production frontend build:

```bash
npm run build
```

The built files are created inside:

```text
client/dist
```

## 11. Common Issues

### MongoDB connection failed

Check that MongoDB is running and that `MONGODB_URI` is correct.

For local MongoDB, confirm this value:

```env
MONGODB_URI=mongodb://localhost:27017/projectmanager
```

### Login or auth cookie not working

Check that:

- backend is running on `http://localhost:5000`
- frontend is running on `http://localhost:5173`
- `CLIENT_URL` in `server/.env` matches the frontend URL
- `VITE_API_URL` in `client/.env` matches the backend URL

### Port already in use

If port `5000` is busy, change `PORT` in `server/.env`.

If port `5173` is busy, Vite may choose another port. Update `CLIENT_URL` in `server/.env` to match the new frontend URL.

### Dependencies fail to install

Try deleting dependency folders and reinstalling:

```bash
npm run install:all
```

If the problem continues, confirm your Node.js version is 20 or later.

## 12. Useful Commands

```bash
npm run dev          # run frontend and backend together
npm run build        # build React frontend
npm run seed         # seed database with sample data
npm run install:all  # install all dependencies
```

