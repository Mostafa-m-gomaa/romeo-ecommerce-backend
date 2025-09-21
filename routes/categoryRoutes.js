// const express = require("express") ;
// const router = express.Router() ;
// const upload = require("../middlewares/upload");

//  const {createCategory , getAllCategories , getCategoryById , updateCategory , deleteCategory} = require("../controllers/categoryControllers")

//  router.post('/' , upload.single('image') , createCategory) ;
//  router.get('/' ,getAllCategories) ;
//  router.get('/:id' ,getCategoryById) ;
//  router.put('/:id' ,updateCategory) ;
//  router.delete('/:id' ,deleteCategory) ;

//  module.exports =router
// routes/categoryRoutes.js
const express = require('express');
const router = express.Router();

const upload = require('../middlewares/upload');
const { protect, requireRole } = require('../middlewares/auth');

// استيراد كائن الكنترولر كله
const category = require('../controllers/categoryControllers');

// لفّ أي اسم دالة بوظيفة تضمن إنه Function
const safe = (fnName) => {
  const fn = category[fnName];
  return (req, res, next) => {
    if (typeof fn === 'function') return fn(req, res, next);
    // لو الاسم غلط أو مش متصدّر، هنوصل هنا بدل ما يقع السيرفر
    next(new Error(`Handler missing or not a function: category.${fnName}`));
  };
};

// لوج مؤقت عشان تتأكد من الأسماء المصدّرة (شيله بعد ما تظبط)
console.log('category controller keys:', Object.keys(category));

// Create (admin)
router.post('/', protect, requireRole('admin'), upload.single('image'), safe('createCategory'));

// Read
router.get('/',    safe('getAllCategories'));  // يغطي كمان alias getCategories
router.get('/:id', safe('getCategoryById'));   // يغطي كمان alias getCategory

// Update (admin)
router.put('/:id', protect, requireRole('admin'), upload.single('image'), safe('updateCategory'));

// Delete (admin)
router.delete('/:id', protect, requireRole('admin'), safe('deleteCategory'));

module.exports = router;
