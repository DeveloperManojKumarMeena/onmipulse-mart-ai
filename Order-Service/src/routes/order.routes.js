const express = require('express');
const createAuthMiddleware = require('../auth/rbac');
const { createOrderFnc ,getOrderByIdFnc ,getUserOrderFnc,cancelOrderFnc} = require('../controller/order.controller');

const route = express.Router()

route.get('/order/:id',createAuthMiddleware(["user"]),getOrderByIdFnc)

route.post('/order',createAuthMiddleware(["user"]),createOrderFnc)

route.get('/orders',createAuthMiddleware(["user"]),getUserOrderFnc)

route.post('/order/:id/cancel',createAuthMiddleware(["user"]),cancelOrderFnc)

module.exports=route