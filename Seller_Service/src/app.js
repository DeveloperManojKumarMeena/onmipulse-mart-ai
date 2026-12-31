const cookieParser = require('cookie-parser');
const express = require('express');
const router = require('./routes/seller.routes');

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use('/api/seller', router);

module.exports = app;