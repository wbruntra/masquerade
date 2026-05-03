const { sqliteTable, text, integer } = require('drizzle-orm/sqlite-core')
const { sql } = require('drizzle-orm')

const games = sqliteTable('games', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  matchId: text('matchId').unique().notNull(),
  gameData: text('gameData'),
  createdAt: text('created_at').default(sql`(CURRENT_TIMESTAMP)`),
})

module.exports = { games }