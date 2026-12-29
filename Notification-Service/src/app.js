const express = require('express');
const { raperFnc } = require('./broker/listners');



const app = express()

app.get("/",(req,res)=>{
    res.send("Nofification service is up and running");
})




module.exports = app;