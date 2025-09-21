// const express = require("express")
// const route = express.Router()
// const {
//     createSubCategory,
//     getAllSubcategories,
//     getSubCategoryById,
//     updateSubCategory,
//     deleteSubCategory
// } = require("../controllers/subCategoryController")
// const upload = require("../middlewares/upload");


// route.get('/', getAllSubcategories)
// route.post('/', upload.single('image') , createSubCategory)
// route.get('/:id', getSubCategoryById)
// route.put('/:id', updateSubCategory)
// route.delete('/:id', deleteSubCategory)


// module.exports = route
const expressSCR = require('express');
const routeSCR = expressSCR.Router();
const uploadSCR = require('../middlewares/upload');
const { protect: protectSCR, requireRole: requireRoleSCR } = require('../middlewares/auth');
const { createSubCategory, getAllSubcategories, getSubCategoryById, updateSubCategory, deleteSubCategory } = require('../controllers/subCategoryController');
routeSCR.get('/', getAllSubcategories);
routeSCR.get('/:id', getSubCategoryById);
routeSCR.post('/', protectSCR, requireRoleSCR('admin'), uploadSCR.single('image'), createSubCategory);
routeSCR.put('/:id', protectSCR, requireRoleSCR('admin'), uploadSCR.single('image'), updateSubCategory);
routeSCR.delete('/:id', protectSCR, requireRoleSCR('admin'), deleteSubCategory);
module.exports = routeSCR;