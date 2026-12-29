require('dotenv').config();
const app = require("./src/app");
const { connectToRabbitMq } = require('./src/broker/broker');
const ConnectedToDb = require('./src/db/db');

connectToRabbitMq()
ConnectedToDb()

app.listen(3006,()=>{
    console.log("Notification service server start on port 3006")
})