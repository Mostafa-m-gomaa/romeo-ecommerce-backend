// const express = require('express');
// const router = express.Router();
// const User = require('../models/User');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');

// // Register
// router.post('/register', async (req, res) => {
//   const { name, email, password, phone } = req.body;
//   try {
//     const existing = await User.findOne({ email });
//     if (existing) return res.status(400).json({ message: 'Email already in use' });

//     const hashed = await bcrypt.hash(password, 10);
//     const user = await User.create({ name, email, phone, password: hashed });

//     res.status(201).json(user);
//   } catch (err) {
//     res.status(500).json({ message: 'Registration error', error: err.message });
//   }
// });

// // Login
// router.post('/login', async (req, res) => {
//   const { email, password } = req.body;
//   try {
//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ message: 'Invalid email or password' });

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) return res.status(400).json({ message: 'Invalid email or password' });

//     const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

//     res.status(200).json({ token, user });
//   } catch (err) {
//     res.status(500).json({ message: 'Login error', error: err.message });
//   }
// });

// module.exports = router;


const expressA = require('express');
const routerA = expressA.Router();
const auth = require('../controllers/authController');
routerA.post('/register', auth.register);
routerA.post('/login', auth.login);
routerA.post('/refresh', auth.refresh);
routerA.post('/logout', auth.logout);
routerA.post('/forgot-password', auth.forgotPassword);
routerA.post('/reset-password', auth.resetPassword);
module.exports = routerA;
