// const mongoose = require("mongoose")


// const productSchema = new mongoose.Schema({
//     name : {
//         type : String ,
//         required : true ,
//         unique : true
//     } ,
//     quantity : {
//         type : Number ,
//         required : true ,
//         default : 0
//     } ,
//     realPrice : {
//         type : Number ,
//         required : true
//     } ,
//     description : String ,
//     image : [String]  ,
//     price : {
//         type : Number ,
//         required : true
//     } ,
//     subCategory :{
//         type : mongoose.Schema.Types.ObjectId ,
//         ref : "SubCategory"
//     }
// })


// module.exports = mongoose.model("Product", productSchema)
const mongooseP = require('mongoose');
const slugifyP = (str) => String(str || '').toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');

const imageSchema = new mongooseP.Schema({ url: String, alt: String }, { _id: false });

const productSchema = new mongooseP.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, unique: true, sparse: true, index: true },
  active: { type: Boolean, default: true },

  quantity: { type: Number, required: true, default: 0, min: 0 },
  price:    { type: Number, required: true },               // selling price
  costPrice:{ type: Number, required: true, default: 0 },   // your cost (was: realPrice)
  discountPrice: Number,
  currency: { type: String, default: 'EGP' },

  description: String,
  images: [imageSchema],                                     // [{url, alt}]

  subCategory: { type: mongooseP.Schema.Types.ObjectId, ref: 'SubCategory', index: true },
  brand: String,
  weight: Number,
  dimensions: { w: Number, h: Number, d: Number },
}, { timestamps: true });

productSchema.pre('save', function(next) { if (!this.slug && this.name) this.slug = slugifyP(this.name); next(); });
productSchema.path('price').validate(v => v >= 0, 'price must be >= 0');
productSchema.path('costPrice').validate(v => v >= 0, 'costPrice must be >= 0');
productSchema.path('discountPrice').validate(v => v == null || v >= 0, 'discountPrice must be >= 0');
productSchema.path('discountPrice').validate(function(v){ if (v == null) return true; return v <= this.price; }, 'discountPrice cannot exceed price');
productSchema.index({ name: 'text', description: 'text' });
productSchema.virtual('primaryImage').get(function(){ return Array.isArray(this.images) && this.images.length ? this.images[0] : null; });

module.exports = mongooseP.model('Product', productSchema);


