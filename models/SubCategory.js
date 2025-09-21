// const mongoose = require("mongoose") ;

// const subCategorySchema = new mongoose.Schema({
//     name : {
//         type : String ,
//         required : true ,
//     } ,
//     description : String ,
//     image : String ,
//     category : {
//         type : mongoose.Schema.Types.ObjectId ,
//         ref : "Category",
//         required : true 
//     } ,
//     products : [{
//         type : mongoose.Schema.Types.ObjectId ,
//         ref : "Product"
//     }]
// },{timestamps : true})

// subCategorySchema.index({ name: 1, category: 1 }, { unique: true });
// subCategorySchema.index({ category: 1 });


// module.exports = mongoose.model("SubCategory", subCategorySchema)

const mongooseSC = require('mongoose');
const subCategorySchema = new mongooseSC.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: mongooseSC.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  products: [{ type: mongooseSC.Schema.Types.ObjectId, ref: 'Product' }],
  image: { type: String }, // absolute or relative URL
}, { timestamps: true });
subCategorySchema.index({ name: 1, category: 1 }, { unique: true });
module.exports = mongooseSC.model('SubCategory', subCategorySchema);
