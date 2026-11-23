const express = require('express');
const validator = require('../middleware/auth.validator');
const {registerFnc} = require("../controller/auth.register.controller")


const routes = express.Router()

routes.post('/register',validator.registerUserValidations,registerFnc)



module.exports=routes