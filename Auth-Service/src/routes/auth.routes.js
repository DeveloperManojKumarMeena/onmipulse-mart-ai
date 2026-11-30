const express = require('express');
const validator = require('../middleware/auth.validator');
const {registerFnc, loginFnc, getProfileFnc, logoutUserFnc} = require("../controller/auth.register.controller");
const { authMiddleware } = require('../middleware/authMiddleware');


const routes = express.Router()

routes.post('/register',validator.registerUserValidations,registerFnc)

routes.post('/login',loginFnc)

routes.get('/me',authMiddleware,getProfileFnc)

routes.get('/logout',logoutUserFnc)



module.exports=routes