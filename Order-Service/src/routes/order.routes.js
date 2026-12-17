const express = require('express');
const createAuthMiddleware = require('../auth/rbac');
const { createOrderFnc } = require('../controller/order.controller');

const route = express.Router()

route.post('/order',createAuthMiddleware(["user"]),createOrderFnc)


module.exports=route