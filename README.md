# Dual N-Back

A full-stack Dual N-Back brain training app built with React, TypeScript, Vite, Tailwind CSS, Node/Express, and MongoDB.

## Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router v6
- **Backend**: Node.js, Express, TypeScript, MongoDB, Mongoose
- **Auth**: JWT (stored in localStorage)

## Project Structure

```
dual-nback/
├── client/                  # React frontend
│   └── src/
│       ├── api/             # Axios instance + API calls
│       ├── components/      # Grid, LetterDisplay, ResponseButtons, etc.
│       ├── context/         # AuthContext (JWT auth state)
│       ├── hooks/           # useGame (core game logic)
│       ├── pages/           # LoginPage, RegisterPage, GamePage, StatsPage
│       └── types/           # Shared TypeScript interfaces
└── server/                  # Express backend
    └── src/
        ├── controllers/     # authController, sessionController, statsController
        ├── middleware/       # JWT auth middleware
        ├── models/          # User, Session (Mongoose schemas)
        └── routes/          # /api/auth, /api/sessions, /api/stats
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running locally (`mongod`) or a MongoDB Atlas connection string

### 1. Clone & install

```bash
git clone <your-repo>
cd dual-nback
npm run install:all
```

### 2. Configure the server

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/dual-nback
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Run in development

```bash
npm run dev
```

This starts both the Express server (port 5000) and the Vite dev server (port 5173) concurrently.

Open [http://localhost:5173](http://localhost:5173).

### 4. Build for production

```bash
# Build client
cd client && npm run build

# Build server
cd ../server && npm run build

# Start server (serves API; deploy client/dist separately or via Express static)
cd server && npm start
```

## API Reference

### Auth

| Method | Endpoint | Body | Auth |
|--------|----------|------|------|
| POST | `/api/auth/register` | `{ username, email, password }` | — |
| POST | `/api/auth/login` | `{ email, password }` | — |
| GET | `/api/auth/me` | — | Bearer token |

### Sessions

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/sessions` | Save a completed game session | Required |
| GET | `/api/sessions?page=1&limit=20` | Paginated session history | Required |

### Stats

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/stats` | Aggregated stats (avg score, best, highest N, trend) | Required |

## Gameplay

- A position lights up on the 3×3 grid and a letter is spoken each trial
- Press **[A]** or the Position button if the grid position matches N trials ago
- Press **[L]** or the Audio button if the spoken letter matches N trials ago
- Do nothing if neither matches
- Adjust N level and trial count before starting
- Sessions are saved automatically after each game

## Scoring

- **Hit** — correctly identified a match
- **Miss** — failed to respond to a match
- **False alarm** — responded when there was no match
- Score = `hits / (hits + false alarms)` per modality, averaged for overall

## Suggested N Progression

| Score | Action |
|-------|--------|
| ≥ 80% | Increase N |
| 55–79% | Stay at current N |
| < 55% | Consider decreasing N |
