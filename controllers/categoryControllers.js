// const Category = require("../models/Category")


// exports.createCategory = async (req,res)=>{
//     try{
//         const {name, description } = req.body ;
//     const image = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
//         const category = await new Category({name, description , image})
//         await category.save()
//         res.status(201).json(category)
//     }catch (error) {
//         res.status(500).json({message : error.message})
//     }
// }


// exports.getAllCategories = async (req,res)=>{
// const categories = await Category.find().sort({createdAt : -1})
// res.json(categories)
// }

// exports.getCategoryById = async (req,res)=>{
// const category = await Category.findById(req.params.id).populate("subcategories")
// if(!category) return res.status(404).json({message : "Category not found"})
// res.json(category)
// }

// exports.updateCategory = async (req,res)=>{
//     const {name , description , image}=req.body ;
//     const category = await Category.findByIdAndUpdate(req.params.id , {name , description , image} , {new : true})
//     if(!category) return res.status(404).json({message : "Category not found"})
//     res.json(category)
// }

// exports.deleteCategory = async (req,res)=>{
//     const deletedCategory = await Category.findByIdAndDelete(req.params.id)
//     if(!deletedCategory) return res.status(404).json({message : "هذا الكاتيجوري غير موجود"})
//     res.json({message : "Category deleted successfully"})
// }
// controllers/categoryControllers.js
const Category = require('../models/Category');

exports.createCategory = async (req, res) => {
  try {
    const image = req.file
      ? `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
      : req.body.image;
    const category = await Category.create({
      name: req.body.name,
      description: req.body.description,
      image,
    });
    res.status(201).json(category);
  } catch (e) {
    if (e.code === 11000) {
      return res.status(409).json({ message: 'Duplicate key', keyValue: e.keyValue });
    }
    res.status(400).json({ message: e.message });
  }
};

exports.getAllCategories = async (_req, res) => {
  try {
    const cats = await Category.find().sort({ createdAt: -1 });
    res.json(cats);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const cat = await Category.findById(req.params.id).populate('subcategories');
    if (!cat) return res.status(404).json({ message: 'Category not found' });
    res.json(cat);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const update = { name: req.body.name, description: req.body.description };
    if (req.file) {
      update.image = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    } else if (req.body.image) {
      update.image = req.body.image;
    }
    const cat = await Category.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!cat) return res.status(404).json({ message: 'Category not found' });
    res.json(cat);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const cat = await Category.findByIdAndDelete(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted successfully' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// ✅ Aliases لأسماء ممكن تكون مستخدمة في الراوتس القديمة
exports.getCategories = exports.getAllCategories;
exports.getCategory   = exports.getCategoryById;
