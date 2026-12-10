const express = require('express');
const upload = require('../services/multer');
const { uploadProductFnc } = require('../services/imagekit');
const createAuthMiddleware = require('../auth/RBAC');
const ProductController = require('../controller/product.controller');
const validateAddProduct = require('../validator/product.validator');



const routes = express();

routes.post('/addProduct',createAuthMiddleware(["admin","seller"]), upload.array("images", 5),uploadProductFnc,validateAddProduct,ProductController.addProductFnc)

routes.get('/products',ProductController.getProductFnc)

routes.get('/products/:id',ProductController.getProductByIdFnc)

module.exports=routes;