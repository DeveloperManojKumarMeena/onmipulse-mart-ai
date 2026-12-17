require('dotenv').config()
const cookieParser = require('cookie-parser');
const express = require('express');
const route  = require('./routes/order.routes');


const app = express();
app.use(express.json());
app.use(cookieParser())

app.use('/api', route);



module.exports = app;