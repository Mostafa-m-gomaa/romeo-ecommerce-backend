// const mongoose = require("mongoose");

// const orderSchema = new mongoose.Schema({
//   customerName: String,
//   phone: String,
//   email: String,
//   address: {
//     type : String ,
//     required : true
//   },
//   msg: String,
//   status : {type : String , enum :["pending" , "delivered" , "cancelled"] , default : "pending"},
//   type : {type : String , enum : ["me" , "to"] , default : "me"} ,
//   reciverData : {
//     name: String,
//     phone: String,
//   } ,
//   products: [
//     {
//       product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
//       quantity: Number,
//       priceAtPurchase: Number // علشان نحفظ السعر لحظة الشراء
//     }
//   ],
//   totalAmount: Number,
//   createdAt: { type: Date, default: Date.now }
// });

// module.exports = mongoose.model("Order", orderSchema);
const mongooseO = require('mongoose');

const addressSchema = new mongooseO.Schema({
  fullName: { type: String, required: true },
  phone:    { type: String, required: true },
  country:  String, city: String, area: String,
  street1:  String, street2: String,
  building: String, floor: String, apartment: String,
  postalCode: String,
  notes:    String,
}, { _id: false });

const lineItemSchema = new mongooseO.Schema({
  product: { type: mongooseO.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, min: 1, required: true },
  unitPrice: { type: Number, required: true },             // snapshot price at purchase
  costAtPurchase: { type: Number, default: 0 },            // snapshot cost at purchase
  nameAtPurchase: String,
  skuAtPurchase:  String,
  imageAtPurchase:String,
  subtotal: { type: Number, required: true },
}, { _id: false });

const orderSchema = new mongooseO.Schema({
  orderNumber: { type: String, index: true, unique: true },
  customer: { type: mongooseO.Schema.Types.ObjectId, ref: 'User' },

  type: { type: String, enum: ['me', 'to'], default: 'me' },
  fromAddress: addressSchema,                 // optional when type=me
  toAddress: addressSchema,                   // required when type=to

  gift: { isGift: { type: Boolean, default: false }, wrap: { type: Boolean, default: false }, cardMessage: String, deliverAt: Date },
  noteForCourier: String,

  items: [lineItemSchema],
  itemsSubtotal: { type: Number, required: true },
  discountTotal: { type: Number, default: 0 },
  taxTotal:      { type: Number, default: 0 },
  shippingCost:  { type: Number, default: 0 },
  grandTotal:    { type: Number, required: true },

  status: { type: String, enum: ['created','pending_payment','paid','processing','shipped','delivered','returned','refunded','cancelled'], default: 'created', index: true },
  paymentStatus: { type: String, enum: ['unpaid','paid','failed','refunded'], default: 'unpaid' },
  payment: { provider: String, intentId: String, ref: String, paidAt: Date, currency: { type: String, default: 'EGP' } },
  shipping: { method: String, carrier: String, trackingNumber: String, eta: Date },
}, { timestamps: true });

;['itemsSubtotal','discountTotal','taxTotal','shippingCost','grandTotal'].forEach(k => orderSchema.path(k).validate(v => v >= 0, `${k} must be >= 0`));
orderSchema.pre('validate', function(next){ if (this.type==='to'){ if (!this.toAddress || !this.toAddress.fullName || !this.toAddress.phone){ return next(new Error('toAddress (fullName, phone) is required when type="to"')); } this.gift = this.gift || {}; this.gift.isGift = true; } if (!this.orderNumber){ const n = Math.floor(Date.now()/1000).toString(36).toUpperCase(); this.orderNumber = `ORD-${n}`; } next(); });
orderSchema.index({ createdAt: -1, status: 1 });
orderSchema.index({ orderNumber: 1 }, { unique: true });

module.exports = mongooseO.model('Order', orderSchema);
