const mongoose = require('mongoose')

const ConnectedToDb = async()=>{
    try {
        mongoose.connect(process.env.mongodburi)
        console.log("MongoDb connected success")
        
    } catch (error) {
        console.log(`error in mongodb connection : ${error}`)
    }
}

module.exports= ConnectedToDb