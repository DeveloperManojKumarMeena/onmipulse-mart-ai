const express = require('express');
const cookiesparser = require('cookie-parser')
const routes = require('./routes/auth.routes');



const app = express()
app.use(cookiesparser())
app.use(express.json()) 
app.use('/api/auth',routes)

module.exports = app;