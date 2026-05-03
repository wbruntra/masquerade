# Masquerade

A multiplayer online tabletop card game built with [boardgame.io](https://boardgame.io/) and React.

## Tech Stack

### Backend
- **Node.js** – Runtime environment
- **Express** – Web framework for the REST API
- **boardgame.io** – Framework for multiplayer game state management
- **Knex.js** – SQL query builder and migrations
- **SQLite3** – Lightweight relational database for persisting game data
- **dotenv** – Environment variable management

### Frontend
- **React 17** – UI library
- **React Router** – Client-side routing
- **Bootstrap 5** + **Sass** – Styling
- **Axios** – HTTP client
- **boardgame.io React Client** – Game state synchronization

### Build & Dev Tools
- **Create React App** – Frontend toolchain
- **Webpack 4** + **Babel** – Bundling and transpilation
- **Nodemon** – Auto-restart during development
- **Concurrently** – Run multiple servers simultaneously

## Project Structure

```
├── client/                 # React frontend
│   ├── public/             # Static assets
│   ├── src/                # React components & game logic
│   │   ├── Game.js         # boardgame.io game definition
│   │   ├── Board.js        # Game board UI
│   │   ├── App.js          # Main app component
│   │   └── server.js       # Client-side server helper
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

- [Node.js](https://nodejs.org/) (v14 or higher recommended)
- [Yarn](https://yarnpkg.com/) or npm

## Environment Setup

Create a `.env` file in the project root with the following variables:

```env
NODE_ENV=development
DB_PORT=3002
REACT_APP_SERVER_PORT=8000
```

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
   yarn install
   # or
   npm install
   ```

2. Install frontend dependencies:
   ```bash
   cd client && yarn install
   # or
   cd client && npm install
   ```

3. Run database migrations:
   ```bash
   npx knex migrate:latest
   ```

## Running the Application

You need to start three services in separate terminals (or use the combined dev command for the backend):

### 1. boardgame.io Game Server
```bash
yarn serve
# or
npm run serve
```
Runs the multiplayer game server on the port defined by `REACT_APP_SERVER_PORT`.

### 2. Database / REST API Server
```bash
yarn db
# or
npm run db
```
Runs the Express API server on the port defined by `DB_PORT`.

### 3. React Frontend
```bash
cd client
yarn start
# or
npm start
```
Runs the React development server (usually on port 3000).

### Running Backend Services Together
```bash
yarn dev
# or
npm run dev
```
Runs both the game server and the DB API server concurrently.

## Available Scripts

### Root
| Script | Description |
|--------|-------------|
| `yarn serve` | Start the boardgame.io server with nodemon |
| `yarn db` | Start the Express DB API server with nodemon |
| `yarn dev` | Run `serve` and `db` concurrently |
| `yarn deploy` | Build the client and deploy to GitHub Pages |

### Client
| Script | Description |
|--------|-------------|
| `yarn start` | Start the React development server |
| `yarn build` | Create a production build |
| `yarn test` | Run the test suite |
| `yarn serve` | Start the client-side Express server |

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

Masquerade is a multiplayer card game where players take on hidden roles (Judge, Bishop, King, Queen, Cheat, Witch, Thief, etc.) and perform actions based on their assigned identities. The game logic is defined in `client/src/Game.js` and the UI is rendered in `client/src/Board.js`.

## License

ISC
