const express = require('express')
const { validateCart } = require('../validation/cart.validation')
const createAuthMiddleware = require('../auth/rbac')
const { addToCartFnc, GetCartFnc ,updateCartFnc ,deleteItemsFnc , deleteCartFnc} = require('../controller/cart.controller')


const router = express.Router()

router.post('/addToCart',validateCart,createAuthMiddleware(['user']),addToCartFnc)

router.get('/getCart',createAuthMiddleware(["user"]),GetCartFnc)

router.patch('/updateCart',createAuthMiddleware(["user"]),updateCartFnc)

router.delete('/removeItem/:productId',createAuthMiddleware(["user"]),deleteItemsFnc)

router.delete('/deleteCart',createAuthMiddleware(["user"]),deleteCartFnc)

module.exports=router