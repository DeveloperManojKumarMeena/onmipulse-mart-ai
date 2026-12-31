const cookieParser = require('cookie-parser');
const express = require('express');
const router = require('./routes/seller.routes');

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use('/api/seller', router);

app.get('/',(req, res) => {
    res.status(200).json({ message: 'Seller Service is running successfully!' });
});

module.exports = app;