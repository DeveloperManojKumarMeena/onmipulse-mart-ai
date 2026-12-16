const mongoose = require("mongoose")


const connectToDb = async()=>{
    try {
        await mongoose.connect(process.env.mongodburi)
        console.log("Mongo DB connected successfully")
    } catch (error) {
        console.log(`This error from connectToDb Function and error is : ${error}`)
    }
}

module.exports=connectToDb