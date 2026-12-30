const jwt = require('jsonwebtoken')
require('dotenv').config()

const universalMiddleware = (error,req,res,next)=>{
    res.status(error.status || 500).json({
        error:error.message || 'Internal server error'
    })
}

const authMiddleware = async (req,res,next)=>{
    try{
        const token=req.headers.authorization
        if(!token)
            return next({"status":400,"message":"token required"})
        if(!token.startsWith('Bearer'))
            return next({"status":400,"message":"Invalid token"})
        const jwt_token = token.split(' ')[1]
        const user=await jwt.verify(jwt_token,process.env.JWT_SECRET)
        req.user = user
        next()
    }
    catch(error){
        return next({"status":401,"message":"Token expired or Invalid"})
    }
}

const ownerAuth = async (req,res,next) =>{

}

module.exports ={universalMiddleware,authMiddleware,ownerAuth}