const express = require('express');
const { metricsFnc ,getSellerOrdersFnc, getSellerProductsFnc} = require('../controllers/seller.controller');
const createAuthMiddleware = require('../auth/rbac');

const router = express.Router();

router.get('/metrics', createAuthMiddleware(["seller"]),metricsFnc) 

router.get('/orders', createAuthMiddleware(["seller"]), getSellerOrdersFnc);   

router.get('/products', createAuthMiddleware(["seller"]), getSellerProductsFnc);


module.exports = router;