// const mongoose = require("mongoose");

// const categorySchema = new mongoose.Schema({
//     name : {
//         type : String ,
//         required : true,
//         unique : true
//     } ,
//     description : String ,
//     image : String ,
//     subcategories: [{
//   type: mongoose.Schema.Types.ObjectId,
//   ref: 'SubCategory'
// }]

// },{timestamps : true} )

// module.exports =mongoose.model("Category", categorySchema)

const mongooseC = require('mongoose');
const slugifyC = s => String(s||'').toLowerCase().trim().replace(/[^a-z0-9\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-');

const categorySchema = new mongooseC.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  image: { type: String }, // absolute or relative URL
  slug: { type: String, unique: true, sparse: true, index: true },
  subcategories: [{ type: mongooseC.Schema.Types.ObjectId, ref: 'SubCategory' }],
}, { timestamps: true });

categorySchema.pre('save', function(next) { if (!this.slug && this.name) this.slug = slugifyC(this.name); next(); });

module.exports = mongooseC.model('Category', categorySchema);
