const express = require('express')
const router = require('./routes/cart.route')
const cookiesparser = require('cookie-parser')

const app = express()
app.use(cookiesparser())
app.use(express.json())
app.use('/api/', router)


app.get('/',(req, res) => {
    res.status(200).json({ message: 'Cart Service is running successfully!' });
});

module.exports = app