// const jwt2 = require('jsonwebtoken');
// const crypto = require('crypto');
// const UserC = require('../models/User');

// const signAccessToken = (user) => {
//   return jwt2.sign(
//     { sub: String(user._id), role: user.role },
//     process.env.JWT_ACCESS_SECRET,
//     { expiresIn: process.env.JWT_ACCESS_TTL || '15m' }
//   );
// };

// const signRefreshToken = (user) => {
//   return jwt2.sign(
//     { sub: String(user._id) },
//     process.env.JWT_REFRESH_SECRET,
//     { expiresIn: process.env.JWT_REFRESH_TTL || '7d' }
//   );
// };

// const setRefreshCookie = (res, token) => {
//   const secure = (process.env.NODE_ENV === 'production') || String(process.env.COOKIE_SECURE).toLowerCase() === 'true';
//   res.cookie('jid', token, {
//     httpOnly: true,
//     sameSite: 'lax',
//     secure,
//     path: '/api/auth/refresh',
//     maxAge: 7 * 24 * 60 * 60 * 1000,
//   });
// };

// exports.register = async (req, res) => {
//   try {
//     const { name, email, phone, password } = req.body;
//     if (!name || !password || (!email && !phone)) return res.status(400).json({ message: 'name, password and (email or phone) are required' });

//     const exists = await UserC.findOne({ $or: [{ email }, { phone }] });
//     if (exists) return res.status(409).json({ message: 'User already exists' });

//     const user = await UserC.create({ name, email, phone, password });
//     const access = signAccessToken(user);
//     const refresh = signRefreshToken(user);
//     setRefreshCookie(res, refresh);

//     res.status(201).json({ accessToken: access, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };

// exports.login = async (req, res) => {
//   try {
//     const { email, phone, password } = req.body;
//     if (!password || (!email && !phone)) return res.status(400).json({ message: 'password and (email or phone) are required' });

//     const user = await UserC.findOne(email ? { email } : { phone }).select('+password');
//     if (!user) return res.status(401).json({ message: 'Invalid credentials' });

//     const ok = await user.comparePassword(password);
//     if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

//     user.lastLogin = new Date();
//     await user.save();

//     const access = signAccessToken(user);
//     const refresh = signRefreshToken(user);
//     setRefreshCookie(res, refresh);

//     res.json({ accessToken: access, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };

// exports.refresh = async (req, res) => {
//   try {
//     const token = req.cookies?.jid;
//     if (!token) return res.status(401).json({ message: 'Missing refresh token' });
//     const payload = jwt2.verify(token, process.env.JWT_REFRESH_SECRET);
//     const user = await UserC.findById(payload.sub);
//     if (!user) return res.status(401).json({ message: 'User not found' });
//     const access = signAccessToken(user);
//     res.json({ accessToken: access });
//   } catch (e) {
//     res.status(401).json({ message: 'Invalid/expired refresh token' });
//   }
// };

// exports.logout = async (_req, res) => {
//   res.clearCookie('jid', { path: '/api/auth/refresh' });
//   res.json({ message: 'Logged out' });
// };

// exports.forgotPassword = async (req, res) => {
//   try {
//     const { email } = req.body;
//     const user = await UserC.findOne({ email });
//     if (!user) return res.json({ message: 'If that email exists, a reset link has been sent.' });

//     const raw = crypto.randomBytes(32).toString('hex');
//     const hashed = crypto.createHash('sha256').update(raw).digest('hex');
//     user.resetPasswordToken = hashed;
//     user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1h
//     await user.save();

//     // TODO: send email with link `${APP_URL}/reset-password?token=${raw}`
//     res.json({ message: 'Reset instructions sent' });
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };

// exports.resetPassword = async (req, res) => {
//   try {
//     const { token, newPassword } = req.body;
//     if (!token || !newPassword) return res.status(400).json({ message: 'token and newPassword are required' });
//     const hashed = crypto.createHash('sha256').update(token).digest('hex');
//     const user = await UserC.findOne({ resetPasswordToken: hashed, resetPasswordExpires: { $gt: new Date() } }).select('+password');
//     if (!user) return res.status(400).json({ message: 'Invalid or expired token' });

//     user.password = newPassword;
//     user.resetPasswordToken = undefined;
//     user.resetPasswordExpires = undefined;
//     await user.save();

//     res.json({ message: 'Password updated' });
//   } catch (e) {
//     res.status(500).json({ message: e.message });
//   }
// };


const jwt2 = require('jsonwebtoken');
const crypto = require('crypto');
const UserC = require('../models/User');

const signAccessToken = (user) => jwt2.sign({ sub: String(user._id), role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.JWT_ACCESS_TTL || '15m' });
const signRefreshToken = (user) => jwt2.sign({ sub: String(user._id) }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_TTL || '7d' });

const setRefreshCookie = (res, token) => {
  const secure = (process.env.NODE_ENV === 'production') || String(process.env.COOKIE_SECURE||'false').toLowerCase() === 'true';
  res.cookie('jid', token, { httpOnly: true, sameSite: 'lax', secure, path: '/api/auth/refresh', maxAge: 7*24*60*60*1000 });
};

exports.register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !password || (!email && !phone)) return res.status(400).json({ message: 'name, password and (email or phone) are required' });
    const exists = await UserC.findOne({ $or: [{ email }, { phone }] });
    if (exists) return res.status(409).json({ message: 'User already exists' });
    const user = await UserC.create({ name, email, phone, password });
    const access = signAccessToken(user); const refresh = signRefreshToken(user); setRefreshCookie(res, refresh);
    res.status(201).json({ accessToken: access, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.login = async (req, res) => {
  try {
    const { email, phone, password } = req.body;
    if (!password || (!email && !phone)) return res.status(400).json({ message: 'password and (email or phone) are required' });
    const user = await UserC.findOne(email ? { email } : { phone }).select('+password');
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await user.comparePassword(password); if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    user.lastLogin = new Date(); await user.save();
    const access = signAccessToken(user); const refresh = signRefreshToken(user); setRefreshCookie(res, refresh);
    res.json({ accessToken: access, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.refresh = async (req, res) => {
  try { const token = req.cookies?.jid; if (!token) return res.status(401).json({ message: 'Missing refresh token' }); const payload = jwt2.verify(token, process.env.JWT_REFRESH_SECRET); const user = await UserC.findById(payload.sub); if (!user) return res.status(401).json({ message: 'User not found' }); const access = signAccessToken(user); res.json({ accessToken: access }); } catch (e) { res.status(401).json({ message: 'Invalid/expired refresh token' }); }
};

exports.logout = async (_req, res) => { res.clearCookie('jid', { path: '/api/auth/refresh' }); res.json({ message: 'Logged out' }); };

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body; const user = await UserC.findOne({ email });
    if (!user) return res.json({ message: 'If that email exists, a reset link has been sent.' });
    const raw = crypto.randomBytes(32).toString('hex'); const hashed = crypto.createHash('sha256').update(raw).digest('hex');
    user.resetPasswordToken = hashed; user.resetPasswordExpires = new Date(Date.now() + 60*60*1000); await user.save();
    // TODO: send email with link `${APP_URL}/reset-password?token=${raw}`
    res.json({ message: 'Reset instructions sent' });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body; if (!token || !newPassword) return res.status(400).json({ message: 'token and newPassword are required' });
    const hashed = crypto.createHash('sha256').update(token).digest('hex');
    const user = await UserC.findOne({ resetPasswordToken: hashed, resetPasswordExpires: { $gt: new Date() } }).select('+password');
    if (!user) return res.status(400).json({ message: 'Invalid or expired token' });
    user.password = newPassword; user.resetPasswordToken = undefined; user.resetPasswordExpires = undefined; await user.save();
    res.json({ message: 'Password updated' });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

