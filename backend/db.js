const {Pool} = require('pg')
require('dotenv').config()

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    rejectUnauthorized: process.env.DATABASE_URL.includes('localhost') ? false : true
})

module.exports = pool
