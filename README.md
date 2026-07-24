# Dual / Triple / Quad N-Back

A full-stack brain training app built with React, TypeScript, Vite, Tailwind CSS, Node/Express, and MongoDB. Features JWT authentication, session history, multiple game modes with audio, color, and shape stimuli, dual voice packs, and a responsive dark/light UI.

## Preview

![Desktop](./docs/nbacking-game.png)

## Stack

- **Frontend** — React 18, TypeScript, Vite, Tailwind CSS, React Router v6
- **Backend** — Node.js, Express, TypeScript, MongoDB, Mongoose
- **Auth** — JWT stored in localStorage
- **Security** — bcrypt password hashing, Helmet headers, rate-limited auth endpoints, server-side input validation

## Project Structure

```
dual-nback/
├── client/                  # React frontend
│   ├── public/audio/        # Voice packs (corsica/, regular/)
│   └── src/
│       ├── api/             # Axios instance + API calls
│       ├── components/      # Grid, LetterDisplay, ResponseButtons, etc.
│       ├── context/         # AuthContext, ThemeContext
│       ├── hooks/           # useGame, useAudio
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

Create `server/.env` based on `server/.env.example`:

```bash
cp server/.env.example server/.env
```

| Variable | Description |
|----------|-------------|
| `PORT` | Port the Express server listens on (default `5000`) |
| `MONGODB_URI` | MongoDB connection string — local or Atlas |
| `JWT_SECRET` | Long random string used to sign tokens — **required**; the server refuses to start without it |
| `JWT_EXPIRES_IN` | Token expiry duration, e.g. `7d` |
| `CLIENT_URL` | Frontend URL for CORS, e.g. `http://localhost:5173` |

### 3. Run in development

```bash
npm run dev
```

Starts both the Express server (port 5000) and the Vite dev server (port 5173) concurrently.
Open [http://localhost:5173](http://localhost:5173).

## Game Modes

| Mode | Modalities | Keys |
|------|-----------|------|
| **Dual N-Back** | Position + Audio | A, L |
| **Triple N-Back** | Position + Audio + Color | A, L, D |
| **Quad N-Back** | Position + Audio + Color + Shape | A, L, D, F |

Press **S** to start or stop a session. N level and trial count are adjustable before each session. Sessions are saved automatically when logged in.

## Scoring

- **Hit** — correctly identified a match
- **Miss** — failed to respond to a match
- **False alarm** — responded when there was no match
- Score = `hits / (hits + misses + false alarms)` per modality, averaged across the active modalities for overall
- A modality with no matches and no false alarms counts as 100% (perfect abstention)
- Scores are recomputed and validated on the server from the raw hit/miss/false-alarm counters — the client cannot submit an inflated result

| Score | Recommendation |
|-------|----------------|
| ≥ 80% | Increase N |
| 55–79% | Stay at current N |
| < 55% | Consider decreasing N |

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
| POST | `/api/sessions` | Save a completed session | Required |
| GET | `/api/sessions?page=1&limit=20` | Paginated session history | Required |

### Stats
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/stats` | Aggregated stats (avg score, best, highest N) | Required |
