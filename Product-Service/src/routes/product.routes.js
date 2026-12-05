const express = require('express');
const upload = require('../services/multer');
const { uploadProductFnc } = require('../services/imagekit');



const routes = express();

routes.post('/addProduct', upload.array("images", 5),uploadProductFnc,addProductFnc)

module.exports=routes;