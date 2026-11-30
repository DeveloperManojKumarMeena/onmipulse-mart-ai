const express = require('express');
const validator = require('../middleware/auth.validator');
const {registerFnc, loginFnc} = require("../controller/auth.register.controller")


const routes = express.Router()

routes.post('/register',validator.registerUserValidations,registerFnc)

routes.post('/login',loginFnc)



module.exports=routes