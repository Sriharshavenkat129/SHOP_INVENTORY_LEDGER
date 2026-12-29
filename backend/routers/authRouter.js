const router = require('express').Router()
const login = require('../controllers/authControllers')

router.post('/login',login)

module.exports = router