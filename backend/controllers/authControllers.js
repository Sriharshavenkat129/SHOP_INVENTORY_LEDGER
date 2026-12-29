const pool = require('../db')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
require('dotenv').config()

const login = async (req, res, next) => {
    const { email, password } = req.body
    if (!email || !password)
        return next({ "status": 400, "message": "email and password required!" })
    try {
        const user = await pool.query('SELECT * FROM USERS WHERE EMAIL=$1', [email])
        if (user.rows.length == 0)
            return next({ "status": 404, "message": "user not found with this email" })
        const isPasswordMathced = await bcrypt.compare(password, user.rows[0].password)
        if (!isPasswordMathced)
            return next({ "status": 401, "message": "Incorrect password" })
        const payload = {
            "user_id": user.rows[0].user_id,
            "role": user.rows[0].role
        }
        const token = await jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' })
        res.status(200).json({
            "message": "login success",
            "user": { 'user_id': user.rows[0].user_id, 'name': user.rows[0].user_id, 'role': user.rows[0].role },
            "token": token
        })
    }
    catch (error) {
        next(error)
    }
}

module.exports = login