const { sqliteTable, text, integer, unique } = require('drizzle-orm/sqlite-core')
const { sql } = require('drizzle-orm')

const games = sqliteTable('games', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  matchId: text('matchId').unique().notNull(),
  gameData: text('gameData'),
  createdAt: text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
})

const actions = sqliteTable('actions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  matchId: text('matchId').notNull(),
  stateId: integer('stateId').notNull(),
  playerID: text('playerID').notNull(),
  moveType: text('moveType').notNull(),
  args: text('args'),
  turn: integer('turn'),
  phase: text('phase'),
  recordedAt: text('recorded_at').default(sql`(CURRENT_TIMESTAMP)`),
}, (table) => ({
  matchStateUnique: unique().on(table.matchId, table.stateId),
}))

const bgioState = sqliteTable('bgio_state', {
  matchId: text('matchId').primaryKey(),
  state: text('state').notNull(),
  initialState: text('initialState'),
  metadata: text('metadata'),
  log: text('log'),
  updatedAt: text('updated_at').default(sql`(CURRENT_TIMESTAMP)`),
})

module.exports = { games, actions, bgioState }