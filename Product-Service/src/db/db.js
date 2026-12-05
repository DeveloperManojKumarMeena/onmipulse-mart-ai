const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.mongodburi)
        console.log('MongoDB Connected Successfully')
    } catch (error) {
        console.log(`MongoDb error is : ${error}`)
    }
}

module.exports=connectDB;