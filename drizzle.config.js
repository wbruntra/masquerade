const { defineConfig } = require('drizzle-kit')

module.exports = defineConfig({
  dialect: 'sqlite',
  dbCredentials: {
    url: process.env.NODE_ENV === 'production' ? './db.games' : './dev.sqlite3',
  },
  schema: './db/schema.js',
  out: './drizzle',
})