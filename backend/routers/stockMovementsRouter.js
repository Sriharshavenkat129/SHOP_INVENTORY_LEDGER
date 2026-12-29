const router = require('express').Router()

router.post('/:product_id/purchase',async(req,res)=>{
    res.status(201).send('purchase route hit in stockmovements')
})

router.post('/:product_id/sale',async (req,res)=>{
    res.status(201).send('sales out route hit')
})

router.post('/:product_id/return',async (req,res)=>{
    res.status(201).send('return route hit')
})

router.post('/:product_id/adjustment' , async (req,res)=>{
    res.status(201).send('adjustment route hit')  
})

module.exports = router