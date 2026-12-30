const mongoose = require('mongoose')

const connectDB = async()=>{
    try {
        await mongoose.connect(process.env.mongodburi)
        console.log("MongoDB connected success!")
    } catch (error) {
        console.log('This error from Seller service connectDb function and error:' ,error)
    }
}

module.exports=connectDB