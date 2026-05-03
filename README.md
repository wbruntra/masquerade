# Masquerade

A multiplayer online tabletop card game built with [boardgame.io](https://boardgame.io/) and React.

## Tech Stack

### Backend
- **Node.js / Bun** – Runtime environment
- **Express** – Web framework for the REST API
- **boardgame.io** – Framework for multiplayer game state management
- **Knex.js** – SQL query builder and migrations
- **SQLite3** – Lightweight relational database for persisting game data

### Frontend
- **React 17** – UI library
- **React Router** – Client-side routing
- **Bootstrap 5** + **Sass** – Styling
- **Axios** – HTTP client
- **boardgame.io React Client** – Game state synchronization

### Build & Dev Tools
- **Vite** – Frontend build tool and dev server
- **Bun** – Package manager and runtime

## Project Structure

```
├── frontend/               # React frontend (Vite)
│   ├── public/             # Static assets
│   ├── src/                # React components & game logic
│   │   ├── Game.js         # boardgame.io game definition
│   │   ├── Board.jsx       # Game board UI
│   │   ├── App.jsx         # Main app component
│   │   └── main.jsx        # Entry point
│   └── package.json        # Frontend dependencies
├── migrations/             # Knex database migrations
├── app.js                  # Express DB API server entry point
├── db.js                   # Express app with DB routes
├── server.js               # boardgame.io game server entry point
├── knexfile.js             # Database configuration
├── package.json            # Root dependencies & scripts
└── README.md
```

## Prerequisites

- [Bun](https://bun.sh/) (v1.0 or higher)
- [Node.js](https://nodejs.org/) (v14 or higher, for Knex CLI)

## Environment Setup

Create a `.env` file in the project root with the following variables:

```env
NODE_ENV=development
DB_PORT=3002
REACT_APP_SERVER_PORT=8000
VITE_SOCKET_SERVER=https://your-production-server.com
```

> **Note:** In Vite, environment variables exposed to the frontend must be prefixed with `VITE_`. The backend server variables (`DB_PORT`, `REACT_APP_SERVER_PORT`) do not need this prefix.

Create a `keys.js` file in the project root with the workspace configuration:

```js
module.exports = {
  development: {
    WORK_DIR: __dirname,
  },
  production: {
    WORK_DIR: __dirname,
    origins: [], // Add allowed origins for production
  },
}
```

## Installation

1. Install root dependencies:
   ```bash
   bun install
   ```

2. Install frontend dependencies:
   ```bash
   cd frontend && bun install
   ```

3. Run database migrations:
   ```bash
   npx knex migrate:latest
   ```

## Running the Application

### Quick Start – All Servers at Once
```bash
bun run start
```
Runs the boardgame.io server, the DB API server, and the Vite frontend dev server all in parallel.

### Run Services Individually
If you prefer to start them in separate terminals:

#### 1. boardgame.io Game Server
```bash
bun run serve
```
Runs the multiplayer game server on the port defined by `REACT_APP_SERVER_PORT`.

#### 2. Database / REST API Server
```bash
bun run db
```
Runs the Express API server on the port defined by `DB_PORT`.

#### 3. React Frontend
```bash
cd frontend
bun run dev
```
Runs the Vite development server (usually on port 5173).

#### Running Backend Services Together
```bash
bun run dev
```
Runs both backend servers (`serve` + `db`) concurrently.

## Available Scripts

### Root
| Script | Description |
|--------|-------------|
| `bun run start` | Run all three servers (game, DB, and frontend) in parallel |
| `bun run serve` | Start the boardgame.io server with Bun watch mode |
| `bun run db` | Start the Express DB API server with Bun watch mode |
| `bun run dev` | Run `serve` and `db` concurrently |
| `bun run dev:frontend` | Start the Vite frontend dev server |
| `bun run deploy` | Build the frontend and deploy to GitHub Pages |

### Frontend
| Script | Description |
|--------|-------------|
| `bun run dev` | Start the Vite development server |
| `bun run build` | Create a production build |
| `bun run preview` | Preview the production build locally |

## Database

The project uses **SQLite3** via **Knex.js**. The database file is created automatically in the `dbs/` directory (e.g., `dbs/dev.sqlite3` for development).

### Migrations

- **Create a migration:**
  ```bash
  npx knex migrate:make migration_name
  ```
- **Run pending migrations:**
  ```bash
  npx knex migrate:latest
  ```
- **Rollback the last migration:**
  ```bash
  npx knex migrate:rollback
  ```

## Game Overview

Masquerade is a multiplayer card game where players take on hidden roles (Judge, Bishop, King, Queen, Cheat, Witch, Thief, etc.) and perform actions based on their assigned identities. The game logic is defined in `frontend/src/Game.js` and the UI is rendered in `frontend/src/Board.jsx`.

## License

ISC
