const express = require('express');
const cookiesparser = require('cookie-parser')
const routes = require('./routes/auth.routes');
const cors = require("cors");
const { connectToRabbitMq } = require('./broker/broker');


const app = express()
app.use(cookiesparser())
app.use(express.json()) 
connectToRabbitMq()

app.use(cors({
    origin: "http://127.0.0.1:5500",
    credentials: true
}));
app.use('/api/auth',routes)
app.use('/',(req, res) => {
    res.status(200).json({ message: 'Auth Service is running successfully!' });
});

module.exports = app;