const express = require('express');
const validator = require('../middleware/auth.validator');
const {registerFnc, loginFnc, getProfileFnc, logoutUserFnc} = require("../controller/auth.register.controller");
const { authMiddleware } = require('../middleware/authMiddleware');


const routes = express.Router()

routes.post('/register',validator.registerUserValidations,registerFnc)

routes.post('/login',loginFnc)

routes.get('/me',authMiddleware,getProfileFnc)

routes.get('/logout',logoutUserFnc)

routes.get('/test', (req, res) => {
   res.cookie("test_cookie", "hello", {
        httpOnly: true,
        secure: false,
        path: "/",
        maxAge: 60 * 60 * 1000
    });

    res.status(200).json({
        message: "Test cookie sent"
    });
})



module.exports=routes