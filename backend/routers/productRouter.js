const router =require('express').Router()

router.get('/',async (req,res)=>{
    res.status(200).send('proiducts get route hit')
})

router.get('/:productId',async (req,res)=>{
    res.status(200).send('product movements get route hit')
})

module.exports = router