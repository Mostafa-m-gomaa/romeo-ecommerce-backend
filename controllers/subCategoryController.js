// const SubCategory = require ('../models/SubCategory')
// const  Category = require ('../models/Category')

// const createSubCategory = async (req,res)=>{
//     try{
//         const {name ,description  , category} = req.body
//     const image = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
//         const newSub = new SubCategory({name ,description , image , category})
//         await newSub.save()

//     await Category.findByIdAndUpdate(category, {
//       $push: { subcategories: newSub._id }
//     });
//         res.status(201).json(newSub)
//     }
//     catch(error) {
//         res.status(500).json({message : error.message})
//     }
// }

// const getAllSubcategories = async (req,res)=>{
//     const subs = await SubCategory.find().populate("category")
//     res.json(subs)
// }

// const getSubCategoryById = async (req,res)=>{
//     try{
//         const sub = await SubCategory.findById(req.params.id).populate("category").populate("products")
//         if(!sub) return res.status(404).json({message : "SubCategory not found"})
//         res.json(sub)
//     }
//     catch(error){
//         res.status(500).json({message : error.message})
//     }
// }

// // controllers/subCategoryController.js
// const updateSubCategory = async (req, res) => {
//   try {
//     const sub = await SubCategory.findByIdAndUpdate(req.params.id, req.body, { new: true });
//     if (!sub) return res.status(404).json({ message: "SubCategory not found" });
//     res.json(sub);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// const deleteSubCategory = async (req,res)=>{
//     try{
//         const sub = await SubCategory.findByIdAndDelete(req.params.id)
//         if (!sub) return res.status(404).json({error:"SubCategory not found"})
//             res.status(200).json({message:"SubCategory deleted successfully"})
//     }
//     catch(error){
//         res.status(500).json({message : error.message})
//     }
// }

// module.exports={
//     createSubCategory,
//     getAllSubcategories,
//     getSubCategoryById,
//     updateSubCategory,
//     deleteSubCategory
// }

const SubCategory = require("../models/SubCategory");
const Category = require("../models/Category");
exports.createSubCategory = async (req, res) => {
  try {
    // const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;
        const image = req.file
      ? `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
      : req.body.image;
    const sub = await SubCategory.create({
      name: req.body.name,
      category: req.body.category,
      image,
    });
    if (sub.category)
      await Category.findByIdAndUpdate(sub.category, {
        $addToSet: { subcategories: sub._id },
      });
    res.status(201).json(sub);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};
exports.updateSubCategory = async (req, res) => {
  try {
    const update = { ...req.body };
    if (req.file) update.image = `/uploads/${req.file.filename}`;
    else if (req.body.image) update.image = req.body.image;
    const sub = await SubCategory.findByIdAndUpdate(req.params.id, update, {
      new: true,
    });
    if (!sub) return res.status(404).json({ message: "SubCategory not found" });
    res.json(sub);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.deleteSubCategory = async (req, res) => {
  try {
    const sub = await SubCategory.findByIdAndDelete(req.params.id);
    if (!sub) return res.status(404).json({ message: "SubCategory not found" });
    if (sub.category)
      await Category.findByIdAndUpdate(sub.category, {
        $pull: { subcategories: sub._id },
      });
    res.json({ message: "SubCategory deleted successfully" });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
exports.getAllSubcategories = async (_req, res) => {
  try {
    const subs = await SubCategory.find().sort({ createdAt: -1 }).populate("category");
    res.json(subs);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
exports.getSubCategoryById = async (req, res) => {
  try {
    const sub = await SubCategory.findById(req.params.id)
      .populate("category")
      .populate("products");
    if (!sub) return res.status(404).json({ message: "SubCategory not found" });
    res.json(sub);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
