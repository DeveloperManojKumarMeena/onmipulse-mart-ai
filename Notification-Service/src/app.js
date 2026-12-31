const express = require('express');
const { raperFnc } = require('./broker/listners');



const app = express()

app.get("/",(req,res)=>{
    res.send("Nofification service is up and running");
})

app.get('/',(req, res) => {
    res.status(200).json({ message: 'Notification Service is running successfully!' });
});


module.exports = app;