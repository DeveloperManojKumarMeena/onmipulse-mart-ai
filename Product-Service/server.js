require('dotenv').config()
const app = require("./src/app");
const { connectToRabbitMq } = require('./src/broker/broker');
const connectDB = require('./src/db/db');


connectDB()
connectToRabbitMq()


app.listen(3001,()=>{
    console.log("Server is running on port 3001");
})