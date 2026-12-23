const express = require('express');
const createAuthMiddleware = require('../auth/rbac');
const { createOrderId } = require('../controller/payment.controller');

const router = express.Router();

router.post('/createPayment/:id',createAuthMiddleware(["user"]),createOrderId)

module.exports = router;