const fs = require('fs')
const path = require('path')
const pool = require('./db')

const query = fs.readFileSync(path.join(__dirname,'/models/schema.sql'),'utf-8')

const initDb = async ()=>{
    const client = await pool.connect()
    try{
        await client.query(query)
        console.log('Database initialized successfully')
    }
    catch(err){
        console.error('Error executing query', err.stack)
    }
    finally{
        client.release()
    }
}

initDb()