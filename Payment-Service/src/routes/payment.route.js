const express = require('express');
const createAuthMiddleware = require('../auth/rbac');
const { createOrderId, verifyOrderId } = require('../controller/payment.controller');

const router = express.Router();

router.post('/Payment/create/:id',createAuthMiddleware(["user"]),createOrderId)
router.post('/payment/verify',createAuthMiddleware(["user"]),verifyOrderId)
module.exports = router;