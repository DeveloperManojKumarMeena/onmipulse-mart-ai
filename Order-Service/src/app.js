require('dotenv').config()
const cookieParser = require('cookie-parser');
const express = require('express');
const route  = require('./routes/order.routes');
const cors = require('cors')

const app = express();
app.use(express.json());
app.use(cookieParser())
app.use(
  cors({
    origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
    
  })
);

app.use('/api', route);

app.get('/',(req, res) => {
    res.status(200).json({ message: 'Order Service is running successfully!' });
});



module.exports = app;