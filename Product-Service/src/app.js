const express = require('express');
const cookieParser = require('cookie-parser');
const routes = require('./routes/product.routes');


const app = express();
app.use(express.json());
app.use(cookieParser());

app.use('/api/',routes)

app.get('/',(req, res) => {
    res.status(200).json({ message: 'Product Service is running successfully!' });
});


module.exports = app;