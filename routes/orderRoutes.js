// // routes/orderRoutes.js
// const express = require('express');
// const router = express.Router();
// const {
//   createOrder,
//   getAllOrders,
//   getProfitReport,
//   getLowStockProducts
// } = require('../controllers/orderController');

// router.post('/', createOrder);
// router.get('/', getAllOrders);
// router.get('/report/profit', getProfitReport);
// router.get('/report/low-stock', getLowStockProducts);

// module.exports = router;

const expressOR = require('express');
const routerOR = expressOR.Router();
const { protect: protectOR, requireRole: requireRoleOR } = require('../middlewares/auth');
const { createOrder, getOrders, getOrder, updateOrderStatus, getProfitReport, getLowStockProducts } = require('../controllers/orderController');
routerOR.post('/', createOrder); // add protect if required
routerOR.get('/', getOrders);
routerOR.get('/:id', getOrder);
routerOR.patch('/:id/status', protectOR, requireRoleOR('admin'), updateOrderStatus);
routerOR.get('/report/profit', protectOR, requireRoleOR('admin'), getProfitReport);
routerOR.get('/report/low-stock', protectOR, requireRoleOR('admin'), getLowStockProducts);
module.exports = routerOR;

