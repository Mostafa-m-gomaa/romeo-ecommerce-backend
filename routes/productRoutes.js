// const express = require("express")
// const route = express.Router()
// const upload = require("../middlewares/upload");
// const {createProduct,
//     getAllProducts,
//     deleteProduct,
//     updateProduct,
//     getProductById} = require('../controllers/productController')


// route.post('/', upload.array("image", 5),createProduct)
// route.get('/', getAllProducts)
// route.delete('/:id', deleteProduct)
// route.put('/:id', updateProduct)
// route.get('/:id', getProductById)

// module.exports = route

const expressPR = require('express');
const routePR = expressPR.Router();
const uploadPR = require('../middlewares/upload');
const { protect: protectPR, requireRole: requireRolePR } = require('../middlewares/auth');
const { createProduct, getAllProducts, deleteProduct, updateProduct, getProduct } = require('../controllers/productController');
routePR.post('/', protectPR, requireRolePR('admin'), uploadPR.array('images', 5), createProduct);
routePR.put('/:id', protectPR, requireRolePR('admin'), uploadPR.array('images', 5), updateProduct);
routePR.delete('/:id', protectPR, requireRolePR('admin'), deleteProduct);
routePR.get('/', getAllProducts);
routePR.get('/:id', getProduct);
module.exports = routePR;
