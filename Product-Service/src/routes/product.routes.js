const express = require('express');
const upload = require('../services/multer');
const { uploadProductFnc } = require('../services/imagekit');
const createAuthMiddleware = require('../auth/RBAC');
const ProductController = require('../controller/product.controller');
const validateAddProduct = require('../validator/product.validator');



const routes = express();

routes.post('/addProduct',createAuthMiddleware(["admin","seller"]), upload.array("images", 5),uploadProductFnc,validateAddProduct,ProductController.addProductFnc)

routes.get('/products/:id',ProductController.getProductByIdFnc)

routes.post('/products',ProductController.getBluckProductFnc)

routes.get('/products',ProductController.getProductFnc,)

routes.patch('/updateProduct/:id',createAuthMiddleware(["admin","seller"]),ProductController.updateProductFnc)

routes.delete('/deleteProduct/:id',createAuthMiddleware(["admin","seller"]),ProductController.deleteProductFnc)

routes.get('/sellerAllProducts',createAuthMiddleware(["admin","seller"]),ProductController.sellerAllProductFnc)


module.exports=routes;