const { Server, Origins } = require('boardgame.io/server')
const { Masquerade } = require('./frontend/src/Game')
const keys = require('./keys')
const dbRouter = require('./db')
const { MasqueradeStorage } = require('./db/storage')

const dbFile = process.env.NODE_ENV === 'production' ? './db.games' : './dev.sqlite3'
const storage = new MasqueradeStorage(dbFile)

const server =
  process.env.NODE_ENV === 'production'
    ? Server({
        games: [Masquerade],
        db: storage,
        origins: [Origins.LOCALHOST, ...keys.origins],
      })
    : Server({ games: [Masquerade], db: storage, origins: [Origins.LOCALHOST] })

server.app.use(dbRouter.routes())
server.app.use(dbRouter.allowedMethods())

console.log('run on ', process.env.REACT_APP_SERVER_PORT)

server.run(process.env.REACT_APP_SERVER_PORT)
