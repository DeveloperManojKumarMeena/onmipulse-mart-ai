const mongoose = require('mongoose')

const connectToDb = ()=>{
    try {
        mongoose.connect(process.env.mongodburi)
        console.log("data base connected successfully")
    } catch (error) {
        console.log(error)
    }
}

module.exports=connectToDb