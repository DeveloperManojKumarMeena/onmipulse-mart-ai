const express = require('express');
const cookiesparser = require('cookie-parser')
const routes = require('./routes/auth.routes');
const cors = require("cors");


const app = express()
app.use(cookiesparser())
app.use(express.json()) 

app.use(cors({
    origin: "http://127.0.0.1:5500",
    credentials: true
}));
app.use('/api/auth',routes)

module.exports = app;