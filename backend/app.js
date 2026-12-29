const express = require('express')
const authRouter = require('./routers/authRouter')
const stockMovementsRouter = require('./routers/stockMovementsRouter')
const productRouter = require('./routers/productRouter')
const {universalMiddleware} = require('./middlewares/middleware')

const app = express()
app.use(express.json())

app.use('/shop/api/v1',authRouter)
app.use('/shop/api/v1/movements',stockMovementsRouter)
app.use('/shop/api/v1/products',productRouter)

app.use(universalMiddleware)

module.exports = app