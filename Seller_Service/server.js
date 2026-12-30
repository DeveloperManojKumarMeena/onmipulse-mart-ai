require('dotenv').config()
const app = require('./src/app')
const { connectToRabbitMq } = require('./src/broker/broker')
const connectDB = require('./src/db/db')
const listener=require('./src/broker/listener')

connectDB()
connectToRabbitMq().then(()=>{
    listener()
})

app.listen(3007,()=>{
    console.log('Seller Service Running on port 3007')
})