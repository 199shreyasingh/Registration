# Setup Instructions

## Prerequisites

- Node.js 18+ and npm

## 1) Clone the project

```bash
git clone <your-repo-url> assignment-full-stack
cd assignment-full-stack
npm install
```

## 2) Start the backend API

```bash
cd backend
npm install
# Create .env (example values below)
# JWT_SECRET=change_me
# PORT=4000
# DATABASE_URL=./data/app.db
# RESET_TOKEN_TTL_MINUTES=30
# FRONTEND_BASE_URL=http://localhost:5173
npm run dev
```

The API listens on http://localhost:4000

## 3) Start the frontend app

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173)

## Notes

- If the frontend runs on a different port (e.g. 5174), set `FRONTEND_BASE_URL` in backend `.env` accordingly and restart the backend.
