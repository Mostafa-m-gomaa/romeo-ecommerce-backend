const jwt = require('jsonwebtoken');
const UserM = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return res.status(401).json({ message: 'Not authenticated' });
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await UserM.findById(payload.sub);
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = { id: user._id, role: user.role };
    next();
  } catch (e) { return res.status(401).json({ message: 'Invalid/expired token' }); }
};

exports.requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
  next();
};

