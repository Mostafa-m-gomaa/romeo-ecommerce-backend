// // const Product = require('../models/Products');
// // const Order = require('../models/Order');

// // const createOrder = async (req, res) => {
// //   try {
// //     const { customerName, phone, address, products, email, msg, reciverData, type } = req.body;

// //     if (!customerName || !phone || !products || products.length === 0) {
// //       return res.status(400).json({ message: "Missing required fields" });
// //     }

// //     let totalAmount = 0;

// //     for (const item of products) {
// //       const prod = await Product.findById(item.product);
// //       if (!prod || prod.quantity < item.quantity) {
// //         return res.status(400).json({ message: "Product unavailable or insufficient quantity" });
// //       }
// //       totalAmount += prod.price * item.quantity;
// //       prod.quantity -= item.quantity;
// //       await prod.save();
// //       item.priceAtPurchase = prod.price;
// //     }

// //     const newOrder = new Order({
// //       customerName,
// //       phone,
// //       address,
// //       email,
// //       msg :  msg || "",
// //       type,
// //       reciverData :  reciverData || {},
// //       products,
// //       totalAmount
// //     });

// //     await newOrder.save();
// //     res.status(201).json(newOrder);

// //   } catch (error) {
// //     res.status(500).json({ message: error.message });
// //   }
// // };

// // controllers/orderController.js
// const mongoose = require('mongoose');
// const Product = require('../models/Products');
// const Order = require('../models/Order');

// const createOrder = async (req, res) => {
//   const session = await mongoose.startSession();
//   session.startTransaction();
//   try {
//     const { type = 'me', products = [], fromAddress, toAddress, gift = {}, customerName, phone, email, noteForCourier } = req.body;

//     if (!customerName || !phone || !Array.isArray(products) || products.length === 0) {
//       throw new Error('Missing required fields');
//     }
//     if (type === 'to' && (!toAddress || !toAddress.fullName || !toAddress.phone)) {
//       throw new Error('Receiver address is required for gift orders');
//     }

//     // fetch all products once
//     const ids = products.map(p => p.product);
//     const dbProds = await Product.find({ _id: { $in: ids } }).session(session);

//     // build items + atomic stock decrement
//     const items = [];
//     for (const p of products) {
//       const prod = dbProds.find(x => String(x._id) === String(p.product));
//       if (!prod) throw new Error('Product not found');
//       if (prod.quantity < p.quantity) throw new Error(`Insufficient stock for ${prod.name}`);

//       // atomic decrement
//       const ok = await Product.updateOne(
//         { _id: prod._id, quantity: { $gte: p.quantity } },
//         { $inc: { quantity: -p.quantity } }
//       ).session(session);
//       if (ok.modifiedCount === 0) throw new Error(`Race condition: stock changed for ${prod.name}`);

//       items.push({
//         product: prod._id,
//         quantity: p.quantity,
//         unitPrice: prod.price,              // = priceAtPurchase
//         nameAtPurchase: prod.name,
//         skuAtPurchase: prod.sku,
//         imageAtPurchase: Array.isArray(prod.images) ? prod.images[0]?.url : prod.image?.[0],
//         subtotal: prod.price * p.quantity,
//         costAtPurchase: prod.costPrice ?? prod.realPrice ?? 0 // لو عندك costPrice
//       });
//     }

//     const itemsSubtotal = items.reduce((s, i) => s + i.subtotal, 0);
//     const shippingCost = 0;   // احسبها حسب طريقتك
//     const discountTotal = 0;  // كوبونات الخ..
//     const taxTotal = 0;
//     const grandTotal = itemsSubtotal + shippingCost + taxTotal - discountTotal;

//     const [order] = await Order.create([{
//       type,
//       customerName,
//       phone,
//       email,
//       fromAddress,
//       toAddress,
//       gift,
//       noteForCourier,
//       items,                   // بدلاً من products[] الخام
//       itemsSubtotal,
//       discountTotal,
//       taxTotal,
//       shippingCost,
//       grandTotal,
//       status: 'pending_payment',
//       paymentStatus: 'unpaid'
//     }], { session });

//     await session.commitTransaction();
//     res.status(201).json(order);
//   } catch (err) {
//     await session.abortTransaction();
//     res.status(400).json({ message: err.message });
//   } finally {
//     session.endSession();
//   }
// };


// const getAllOrders = async (req, res) => {
//   const orders = await Order.find().populate("products.product");
//   res.json(orders);
// };

// const getLowStockProducts = async (req, res) => {
//   const threshold = parseInt(req.query.threshold) || 5;
//   const products = await Product.find({ quantity: { $lt: threshold } });
//   res.json(products);
// };
// // controllers/orderController.js
//  const getProfitReport = async (req, res) => {
//   try {
//     const { from, to } = req.query;
//     const start = new Date(from), end = new Date(to);

//     const agg = await Order.aggregate([
//       { $match: { createdAt: { $gte: start, $lte: end } } },
//       { $unwind: "$items" },
//       { $group: {
//           _id: null,
//           totalRevenue: { $sum: { $multiply: ["$items.unitPrice", "$items.quantity"] } },
//           totalCost: { $sum: { $multiply: ["$items.costAtPurchase", "$items.quantity"] } }
//       }},
//       { $project: { _id: 0, totalRevenue: 1, totalCost: 1, profit: { $subtract: ["$totalRevenue", "$totalCost"] } } }
//     ]);

//     res.json(agg[0] || { totalRevenue: 0, totalCost: 0, profit: 0 });
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };

// // const getProfitReport = async (req, res) => {
// //   try {
// //     const { from, to } = req.query;

// //     const orders = await Order.find({
// //       createdAt: { $gte: new Date(from), $lte: new Date(to) }
// //     }).populate("products.product");

// //     let totalRevenue = 0;
// //     let totalCost = 0;

// //     for (const order of orders) {
// //       for (const item of order.products) {
// //         totalRevenue += item.priceAtPurchase * item.quantity;
// //         totalCost += item.product.realPrice * item.quantity;
// //       }
// //     }

// //     const profit = totalRevenue - totalCost;

// //     res.json({ totalRevenue, totalCost, profit });
// //   } catch (error) {
// //     res.status(500).json({ message: error.message });
// //   }
// // };


// module.exports = {
//     createOrder,
//     getAllOrders,
//     getLowStockProducts,
//     getProfitReport
// };


const mongoose3 = require('mongoose');
const Product = require('../models/Products');
const Order = require('../models/Order');

const generateOrderNumber = async () => { const n = Math.floor(Date.now()/1000).toString(36).toUpperCase(); return `ORD-${n}`; };

exports.createOrder = async (req, res) => {
  const session = await mongoose3.startSession(); session.startTransaction();
  try {
    const { type='me', items=[], fromAddress, toAddress, gift={}, noteForCourier, customer, customerName, phone, email } = req.body;
    if ((!customerName || !phone) && !customer) throw new Error('customerName & phone are required for guest orders');
    if (!Array.isArray(items) || items.length === 0) throw new Error('items are required');
    if (type==='to' && (!toAddress || !toAddress.fullName || !toAddress.phone)) throw new Error('toAddress (fullName, phone) is required for gift orders');
    const ids = items.map(i=>i.product); const dbProducts = await Product.find({ _id: { $in: ids } }).session(session);
    const normalizedItems = [];
    for (const i of items) {
      const p = dbProducts.find(x => String(x._id) === String(i.product)); if (!p) throw new Error('Product not found'); if (p.quantity < i.quantity) throw new Error(`Insufficient stock for ${p.name}`);
      const dec = await Product.updateOne({ _id: p._id, quantity: { $gte: i.quantity } }, { $inc: { quantity: -i.quantity } }).session(session); if (dec.modifiedCount === 0) throw new Error(`Stock changed for ${p.name}`);
      normalizedItems.push({ product: p._id, quantity: i.quantity, unitPrice: p.price, costAtPurchase: p.costPrice || 0, nameAtPurchase: p.name, skuAtPurchase: p.sku, imageAtPurchase: Array.isArray(p.images)&&p.images.length?p.images[0].url:undefined, subtotal: p.price * i.quantity });
    }
    const itemsSubtotal = normalizedItems.reduce((s,x)=>s+x.subtotal,0);
    const shippingCost = Number(req.body.shippingCost || 0); const discountTotal = Number(req.body.discountTotal || 0); const taxTotal = Number(req.body.taxTotal || 0);
    const grandTotal = itemsSubtotal + shippingCost + taxTotal - discountTotal; const orderNumber = await generateOrderNumber();
    const [order] = await Order.create([{ orderNumber, customer: customer||undefined, type, fromAddress, toAddress, gift: { isGift: type==='to' || gift.isGift, wrap: !!gift.wrap, cardMessage: gift.cardMessage, deliverAt: gift.deliverAt }, noteForCourier, items: normalizedItems, itemsSubtotal, discountTotal, taxTotal, shippingCost, grandTotal, status: 'pending_payment', paymentStatus: 'unpaid', payment: { provider: req.body.paymentProvider, currency: req.body.currency || 'EGP' } }], { session });
    await session.commitTransaction(); res.status(201).json(order);
  } catch (err) { await session.abortTransaction(); res.status(400).json({ message: err.message }); } finally { session.endSession(); }
};

exports.getOrders = async (req, res) => { try { const page = Math.max(parseInt(req.query.page||'1',10),1); const limit = Math.min(Math.max(parseInt(req.query.limit||'20',10),1),100); const skip = (page-1)*limit; const q = {}; if (req.query.status) q.status = req.query.status; const [items,total] = await Promise.all([ Order.find(q).sort({ createdAt:-1 }).skip(skip).limit(limit), Order.countDocuments(q) ]); res.json({ page, limit, total, items }); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.getOrder = async (req, res) => { try { const order = await Order.findById(req.params.id); if (!order) return res.status(404).json({ message: 'Order not found' }); res.json(order); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.updateOrderStatus = async (req, res) => { try { const { status, paymentStatus, trackingNumber } = req.body; const upd = {}; if (status) upd.status = status; if (paymentStatus) upd.paymentStatus = paymentStatus; if (trackingNumber) upd['shipping.trackingNumber'] = trackingNumber; const order = await Order.findByIdAndUpdate(req.params.id, upd, { new: true }); if (!order) return res.status(404).json({ message: 'Order not found' }); res.json(order); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.getProfitReport = async (req, res) => { try { const start = req.query.from ? new Date(req.query.from) : new Date('1970-01-01'); const end = req.query.to ? new Date(req.query.to) : new Date(); const agg = await Order.aggregate([{ $match: { createdAt: { $gte: start, $lte: end }, paymentStatus: 'paid' } }, { $unwind: '$items' }, { $group: { _id: null, totalRevenue: { $sum: '$items.subtotal' }, totalCost: { $sum: { $multiply: ['$items.costAtPurchase', '$items.quantity'] } } } }, { $project: { _id: 0, totalRevenue: 1, totalCost: 1, profit: { $subtract: ['$totalRevenue', '$totalCost'] } } } ]); res.json(agg[0] || { totalRevenue: 0, totalCost: 0, profit: 0 }); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.getLowStockProducts = async (req, res) => { try { const threshold = Math.max(parseInt(req.query.threshold || '5', 10), 0); const products = await Product.find({ quantity: { $lt: threshold } }).sort({ quantity: 1 }); res.json(products); } catch (e) { res.status(500).json({ message: e.message }); } };

