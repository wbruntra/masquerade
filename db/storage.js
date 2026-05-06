const { Database } = require('bun:sqlite')
const { drizzle } = require('drizzle-orm/bun-sqlite')
const { eq, sql } = require('drizzle-orm')
const { Async } = require('boardgame.io/internal')
const { actions, bgioState } = require('./schema')

class MasqueradeStorage extends Async {
  constructor(dbFile) {
    super()
    this.dbFile = dbFile
  }

  async connect() {
    const sqlite = new Database(this.dbFile)
    sqlite.run('PRAGMA journal_mode=WAL')
    this.db = drizzle(sqlite, { schema: { actions, bgioState } })
  }

  async createMatch(matchID, opts) {
    const existing = await this.db
      .select()
      .from(bgioState)
      .where(eq(bgioState.matchId, matchID))

    if (existing.length === 0) {
      await this.db.insert(bgioState).values({
        matchId: matchID,
        state: JSON.stringify(opts.initialState),
        initialState: JSON.stringify(opts.initialState),
        metadata: JSON.stringify(opts.metadata),
        log: JSON.stringify([]),
      })
    }
  }

  async setState(matchID, state, deltalog = []) {
    const moves = deltalog
      .filter(e => e.action.type === 'MAKE_MOVE')
      .map(e => ({
        matchId: matchID,
        stateId: e._stateID,
        playerID: e.action.payload.playerID ?? '',
        moveType: e.action.payload.type,
        args: e.action.payload.args != null ? JSON.stringify(e.action.payload.args) : null,
        turn: e.turn ?? null,
        phase: e.phase ?? null,
      }))

    for (const move of moves) {
      await this.db.insert(actions).values(move).onConflictDoNothing()
    }

    const existing = await this.db
      .select({ log: bgioState.log })
      .from(bgioState)
      .where(eq(bgioState.matchId, matchID))

    const currentLog = existing.length > 0 && existing[0].log ? JSON.parse(existing[0].log) : []
    const newLog = deltalog.length > 0 ? [...currentLog, ...deltalog] : currentLog

    await this.db
      .insert(bgioState)
      .values({
        matchId: matchID,
        state: JSON.stringify(state),
        log: JSON.stringify(newLog),
      })
      .onConflictDoUpdate({
        target: bgioState.matchId,
        set: {
          state: JSON.stringify(state),
          log: JSON.stringify(newLog),
          updatedAt: sql`(CURRENT_TIMESTAMP)`,
        },
      })
  }

  async setMetadata(matchID, metadata) {
    await this.db
      .insert(bgioState)
      .values({
        matchId: matchID,
        state: '{}',
        metadata: JSON.stringify(metadata),
      })
      .onConflictDoUpdate({
        target: bgioState.matchId,
        set: {
          metadata: JSON.stringify(metadata),
          updatedAt: sql`(CURRENT_TIMESTAMP)`,
        },
      })
  }

  async fetch(matchID, opts) {
    const rows = await this.db
      .select()
      .from(bgioState)
      .where(eq(bgioState.matchId, matchID))

    if (rows.length === 0) return {}

    const row = rows[0]
    const result = {}
    if (opts.state) result.state = row.state ? JSON.parse(row.state) : undefined
    if (opts.initialState) result.initialState = row.initialState ? JSON.parse(row.initialState) : undefined
    if (opts.metadata) result.metadata = row.metadata ? JSON.parse(row.metadata) : undefined
    if (opts.log) result.log = row.log ? JSON.parse(row.log) : []
    return result
  }

  async wipe(matchID) {
    await this.db.delete(bgioState).where(eq(bgioState.matchId, matchID))
  }

  async listMatches(opts = {}) {
    const rows = await this.db
      .select({ matchId: bgioState.matchId, metadata: bgioState.metadata })
      .from(bgioState)

    return rows
      .filter(row => {
        if (!row.metadata) return true
        const meta = JSON.parse(row.metadata)
        if (opts.gameName && meta.gameName !== opts.gameName) return false
        if (opts.where) {
          const isGameover = meta.gameover !== undefined
          if (opts.where.isGameover !== undefined && isGameover !== opts.where.isGameover) return false
        }
        return true
      })
      .map(row => row.matchId)
  }
}

module.exports = { MasqueradeStorage }
