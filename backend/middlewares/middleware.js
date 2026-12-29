const universalMiddleware = (error,req,res,next)=>{
    res.status(error.status || 500).json({
        error:error.message || 'Internal server error'
    })
}

const authMiddleware = async (req,res,next)=>{

}

const ownerAuth = async (req,res,next) =>{

}

module.exports ={universalMiddleware,authMiddleware,ownerAuth}