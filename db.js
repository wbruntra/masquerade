const { Database } = require('bun:sqlite')
const { drizzle } = require('drizzle-orm/bun-sqlite')
const { eq, lt, inArray } = require('drizzle-orm')
const { games, actions, bgioState } = require('./db/schema')
const Router = require('@koa/router')
const koaBody = require('koa-body')()
const date = require('date-and-time')

const dbFile = process.env.NODE_ENV === 'production' ? './db.games' : './dev.sqlite3'
const sqlite = new Database(dbFile)
sqlite.run('PRAGMA journal_mode=WAL')
const db = drizzle(sqlite, { schema: { games, actions, bgioState } })

const getGameData = async (matchId) => {
  const result = await db.select().from(games).where(eq(games.matchId, matchId))
  if (result.length === 0) {
    return null
  }
  const game = result[0]
  return {
    matchId: game.matchId,
    gameData: JSON.parse(game.gameData),
  }
}

const addOrUpdateGame = async (matchId, data) => {
  const result = await db.select({ id: games.id }).from(games).where(eq(games.matchId, matchId))
  if (result.length === 0) {
    console.log('creating game', matchId)
    return db.insert(games).values({
      matchId,
      gameData: JSON.stringify(data),
    })
  }
  console.log('game already exists, skipping', matchId)
}

const router = new Router()

router.get('/db/game/list', async (ctx) => {
  const result = await db.select({ id: games.id, matchId: games.matchId }).from(games)
  ctx.body = result
})

router.get('/db/game/:matchId', async (ctx) => {
  const { matchId } = ctx.params
  console.log(matchId)
  const game = await getGameData(matchId)
  ctx.body = game
})

router.post('/db/game', koaBody, async (ctx) => {
  const { matchId, gameData } = ctx.request.body
  await addOrUpdateGame(matchId, gameData)
  ctx.body = 'OK'
})

router.get('/db/game/:matchId/actions', async (ctx) => {
  const { matchId } = ctx.params
  const rows = await db
    .select()
    .from(actions)
    .where(eq(actions.matchId, matchId))
    .orderBy(actions.stateId)
  ctx.body = rows.map(row => ({
    stateId: row.stateId,
    playerID: row.playerID,
    moveType: row.moveType,
    args: row.args ? JSON.parse(row.args) : null,
    turn: row.turn,
    phase: row.phase,
    recordedAt: row.recordedAt,
  }))
})

router.post('/db/cleanup', async (ctx) => {
  const now = new Date()
  const cutoff = date.format(date.addMinutes(now, -60), 'YYYY-MM-DD HH:mm:ss')

  const expiredGames = await db
    .select({ matchId: games.matchId })
    .from(games)
    .where(lt(games.createdAt, cutoff))

  const expiredMatchIds = expiredGames.map(g => g.matchId)

  if (expiredMatchIds.length > 0) {
    await db.delete(actions).where(inArray(actions.matchId, expiredMatchIds))
    await db.delete(bgioState).where(inArray(bgioState.matchId, expiredMatchIds))
  }

  await db.delete(games).where(lt(games.createdAt, cutoff))
  ctx.body = 'OK'
})

module.exports = router
