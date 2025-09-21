// const UserCtrl = require('../models/User');

// exports.getMe = async (req, res) => {
//   try {
//     const user = await UserCtrl.findById(req.user.id);
//     res.json(user);
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };

// exports.updateMe = async (req, res) => {
//   try {
//     const allowed = ['name','phone','email'];
//     const payload = {};
//     for (const k of allowed) if (req.body[k] != null) payload[k] = req.body[k];
//     const user = await UserCtrl.findByIdAndUpdate(req.user.id, payload, { new: true });
//     res.json(user);
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };

// exports.addAddress = async (req, res) => {
//   try {
//     const user = await UserCtrl.findByIdAndUpdate(
//       req.user.id,
//       { $push: { addresses: req.body } },
//       { new: true }
//     );
//     res.json(user);
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };

// exports.deleteAddress = async (req, res) => {
//   try {
//     const user = await UserCtrl.findByIdAndUpdate(
//       req.user.id,
//       { $pull: { addresses: { _id: req.params.addressId } } },
//       { new: true }
//     );
//     res.json(user);
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };

// // Admin endpoints
// exports.listUsers = async (req, res) => {
//   try {
//     const page = Math.max(parseInt(req.query.page || '1', 10), 1);
//     const limit = Math.min(Math.max(parseInt(req.query.limit || '20', 10), 1), 100);
//     const skip = (page - 1) * limit;
//     const [items, total] = await Promise.all([
//       UserCtrl.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
//       UserCtrl.countDocuments(),
//     ]);
//     res.json({ page, limit, total, items });
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };

// exports.updateUserRole = async (req, res) => {
//   try {
//     const user = await UserCtrl.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
//     if (!user) return res.status(404).json({ message: 'User not found' });
//     res.json(user);
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };

// exports.deleteUser = async (req, res) => {
//   try {
//     const user = await UserCtrl.findByIdAndDelete(req.params.id);
//     if (!user) return res.status(404).json({ message: 'User not found' });
//     res.json({ message: 'User deleted' });
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };

const UserCtrl = require('../models/User');
exports.getMe = async (req, res) => { try { const user = await UserCtrl.findById(req.user.id); res.json(user); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.updateMe = async (req, res) => { try { const allowed = ['name','phone','email']; const payload = {}; for (const k of allowed) if (req.body[k] != null) payload[k] = req.body[k]; const user = await UserCtrl.findByIdAndUpdate(req.user.id, payload, { new: true }); res.json(user); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.addAddress = async (req, res) => { try { const user = await UserCtrl.findByIdAndUpdate(req.user.id, { $push: { addresses: req.body } }, { new: true }); res.json(user); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.deleteAddress = async (req, res) => { try { const user = await UserCtrl.findByIdAndUpdate(req.user.id, { $pull: { addresses: { _id: req.params.addressId } } }, { new: true }); res.json(user); } catch (e) { res.status(500).json({ message: e.message }); } };
// admin
exports.listUsers = async (req, res) => { try { const page = Math.max(parseInt(req.query.page||'1',10),1); const limit = Math.min(Math.max(parseInt(req.query.limit||'20',10),1),100); const skip = (page-1)*limit; const [items,total] = await Promise.all([UserCtrl.find().sort({createdAt:-1}).skip(skip).limit(limit), UserCtrl.countDocuments()]); res.json({ page, limit, total, items }); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.updateUserRole = async (req, res) => { try { const user = await UserCtrl.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }); if (!user) return res.status(404).json({ message: 'User not found' }); res.json(user); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.deleteUser = async (req, res) => { try { const user = await UserCtrl.findByIdAndDelete(req.params.id); if (!user) return res.status(404).json({ message: 'User not found' }); res.json({ message: 'User deleted' }); } catch (e) { res.status(500).json({ message: e.message }); } };

