const cookieParser = require('cookie-parser');
const express = require('express');
const router = require('./routes/payment.route');
const path = require("path");

const app = express();
app.use(express.json());
app.use(cookieParser())

app.use('/api/', router)
app.use(
    express.static(
        path.join(__dirname, "../public")
    )
);


module.exports = app;