require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');

const app = express();
app.use(express.json());
app.use(cookieParser())

app.use('/',(req, res) => {
    res.status(200).json({ message: 'Ai Buddy Service is running successfully!' });
});

module.exports = app;