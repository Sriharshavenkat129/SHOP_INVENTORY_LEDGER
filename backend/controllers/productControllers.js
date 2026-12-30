const pool = require('../db')

const getAllProducts = async (req,res,next) =>{
    try{
        const products = await pool.query(`SELECT P.PRODUCT_ID,P.SKU,P.NAME,P.UNIT,P.PRICE,P.LOW_STOCK_THRESHOLD,
            COALESCE(SUM(S.QUANTITY),0) AS CURRENT_STOCK 
            FROM PRODUCTS P LEFT JOIN STOCK_MOVEMENTS S ON P.PRODUCT_ID=S.PRODUCT_ID
            GROUP BY P.PRODUCT_ID`)
        if(products.rows.length==0)
            return next({"status":404,"message":"No products at this time"})
        res.status(200).json({'products':products.rows})
    }
    catch(error){
        next(error)
    }
}

const getMoventsByProductId = async(req,res,next) =>{
    const product_id=req.params.productId
    try{
        const movements = await pool.query(`
            SELECT S.MOVEMENT_ID,S.PRODUCT_ID,S.MOVEMENT_TYPE,S.QUANTITY,S.REASON,S.CREATED_AT,
            U.NAME AS USER_NAME , U.ROLE AS USER_ROLE 
            FROM STOCK_MOVEMENTS S JOIN USERS U ON U.USER_ID=S.USER_ID
            WHERE PRODUCT_ID = $1
            ORDER BY CREATED_AT DESC`,[product_id])
        if(movements.rows.length==0)
            return next({"status":404,"message":"Product has no movements"})
        const current_stock = movements.rows.reduce((sum,row)=>sum+row.quantity,0);
        res.status(200).json({'movements':movements.rows,current_stock})
    }
    catch(error){
        if(error.code==='22P02')
            return next({"status":400,"message":"Invalid product ID format"})
        next(error)
    }
}

module.exports = {getAllProducts,getMoventsByProductId}