const router =require('express').Router()
const {getAllProducts,getMoventsByProductId} = require('../controllers/productControllers')
const {authMiddleware} = require('../middlewares/middleware')

router.get('/',authMiddleware,getAllProducts)

router.get('/:productId',authMiddleware,getMoventsByProductId)

module.exports = router