const express = require('express');
const createAuthMiddleware = require('../auth/rbac');
const { createOrderFnc ,getOrderByIdFnc ,getUserOrderFnc,cancelOrderFnc ,updateAddressFnc ,getSellerOrderFnc ,updateStatusFnc} = require('../controller/order.controller');

const route = express.Router()

route.get('/order/:id',createAuthMiddleware(["user"]),getOrderByIdFnc)

route.post('/order',createAuthMiddleware(["user"]),createOrderFnc)

route.get('/orders',createAuthMiddleware(["user"]),getUserOrderFnc)

route.post('/order/:id/cancel',createAuthMiddleware(["user"]),cancelOrderFnc)

route.post('/order/:id/address',createAuthMiddleware(["user"]),updateAddressFnc)

route.get('/order/seller',createAuthMiddleware(["seller"]),getSellerOrderFnc)

route.patch('/order/:id/status',createAuthMiddleware(["user","seller","admin"]),updateStatusFnc)


module.exports=route