const { Database } = require('bun:sqlite')
const { drizzle } = require('drizzle-orm/bun-sqlite')
const { eq, lt } = require('drizzle-orm')
const { games } = require('./db/schema')
const express = require('express')
var logger = require('morgan')
const date = require('date-and-time')

const dbFile = process.env.NODE_ENV === 'production' ? './db.games' : './dev.sqlite3'
const sqlite = new Database(dbFile)
const db = drizzle(sqlite, { schema: { games } })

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
  const result = await db.select().from(games).where(eq(games.matchId, matchId))
  if (result.length === 0) {
    console.log('creating game', matchId)
    return db.insert(games).values({
      matchId,
      gameData: JSON.stringify(data),
    })
  } else {
    console.log('updating game', matchId)
    return db
      .update(games)
      .set({ gameData: JSON.stringify(data) })
      .where(eq(games.matchId, matchId))
  }
}

const app = express()

app.use(logger('dev'))
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

app.get('/db/game/:matchId', async (req, res) => {
  const { matchId } = req.params
  console.log(matchId)
  const game = await getGameData(matchId)
  return res.json(game)
})

app.get('/db/game/list', async (req, res) => {
  const result = await db.select({ id: games.id, matchId: games.matchId }).from(games)
  return res.json(result)
})

app.post('/db/game', async (req, res) => {
  const { matchId, gameData } = req.body
  await addOrUpdateGame(matchId, gameData)
  return res.send('OK')
})

app.post('/db/cleanup', async (req, res) => {
  const now = new Date()
  const cutoff = date.format(date.addMinutes(now, -60), 'YYYY-MM-DD HH:mm:ss')
  await db.delete(games).where(lt(games.createdAt, cutoff))
  return res.send('OK')
})

module.exports = app