const express = require('express');
const { metricsFnc } = require('../controllers/seller.controller');
const createAuthMiddleware = require('../auth/rbac');

const router = express.Router();

router.get('/metrics', createAuthMiddleware(["seller"]),metricsFnc) 


module.exports = router;