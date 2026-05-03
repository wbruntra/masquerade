const { Server, Origins } = require('boardgame.io/server')
const { Masquerade } = require('./frontend/src/Game')
const keys = require('./keys')
const dbApp = require('./db')

const server =
  process.env.NODE_ENV === 'production'
    ? Server({
        games: [Masquerade],
        origins: [Origins.LOCALHOST, ...keys.origins],
      })
    : Server({ games: [Masquerade], origins: [Origins.LOCALHOST] })

server.app.use(dbApp)

console.log('run on ', process.env.REACT_APP_SERVER_PORT)

server.run(process.env.REACT_APP_SERVER_PORT)
