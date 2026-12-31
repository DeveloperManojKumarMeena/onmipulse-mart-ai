const cookieParser = require('cookie-parser');
const express = require('express');
const router = require('./routes/payment.route');
const path = require("path");
const cors = require("cors");

const app = express();

app.use(cors({
    origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());
app.use(cookieParser());

app.use('/api/', router);

app.get('/', (req, res) => {
    res.status(200).json({ message: 'Payment Service is running successfully!' });
});

app.use(
    express.static(
        path.join(__dirname, "../public")
    )
);

module.exports = app;
