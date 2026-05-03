# Napkin

## Corrections
| Date | Source | What Went Wrong | What To Do Instead |
|------|--------|----------------|-------------------|
| 2026-05-03 | self | boardgame.io v0.50 changed all hook/move signatures from `(G, ctx)` positional args to `({ G, ctx })` destructured object | Always use `{ G, ctx }` destructured format for v0.50+ |
| 2026-05-03 | self | Server (root) had boardgame.io 0.50.2 while frontend had 0.48.0 — different move APIs caused runtime errors | Keep boardgame.io versions in sync between root and frontend packages |
| 2026-05-03 | self | `better-sqlite3` doesn't work in Bun (native addon) | Use `bun:sqlite` driver with `drizzle-orm/bun-sqlite` instead |

## Domain Notes
- boardgame.io v0.50 API: setup receives `({ ctx })`, moves receive `({ G, ctx }, ...args)`, hooks receive `({ G, ctx })`, turn.order.first/next receive `({ G, ctx })`, endIf receives `({ G })`
- Server runs from `server.js` via `bun run serve` (uses root node_modules)
- Frontend is a Vite app in `frontend/` with its own `node_modules`
- Game definition is in `frontend/src/Game.js`, shared by both server and client
- DB server runs from `app.js` via `bun run db` on port DB_PORT
- Uses Drizzle ORM with `bun:sqlite` driver and SQLite file (`dev.sqlite3` / `db.games`)
- Schema in `db/schema.js`, config in `drizzle.config.js`