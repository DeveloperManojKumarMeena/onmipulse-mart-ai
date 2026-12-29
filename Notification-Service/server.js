require('dotenv').config();
const app = require("./src/app");
const { connectToRabbitMq } = require('./src/broker/broker');
const { raperFnc } = require('./src/broker/listners');
const ConnectedToDb = require('./src/db/db');

connectToRabbitMq().then(()=>{
    raperFnc()
})
ConnectedToDb()

app.listen(3006,()=>{
    console.log("Notification service server start on port 3006")
})