// const mongoose = require('mongoose');

// const userSchema = new mongoose.Schema({
//   name: { type: String, required: true },
//   email: { type: String, required: true, unique: true },
//   phone: String,
//   password: { type: String, required: true }, // هيكون مشفّر
//   role: { type: String, default: 'customer' },
// }, { timestamps: true });

// module.exports = mongoose.model('User', userSchema);

const mongooseU = require('mongoose');
const bcrypt = require('bcryptjs');

const userAddressSchema = new mongooseU.Schema({
  label: { type: String, default: 'Home' },
  fullName: String,
  phone: String,
  country: String,
  city: String,
  area: String,
  street1: String,
  street2: String,
  building: String,
  floor: String,
  apartment: String,
  postalCode: String,
  notes: String,
}, { _id: true });

const userSchema = new mongooseU.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, lowercase: true, index: true, unique: true, sparse: true },
  phone: { type: String, index: true, unique: true, sparse: true },
  password: { type: String, minlength: 6, select: false },
  role: { type: String, enum: ['user','admin','staff'], default: 'user' },
  addresses: [userAddressSchema],
  isVerified: { type: Boolean, default: false },
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  lastLogin: Date,
}, { timestamps: true });

userSchema.pre('validate', function(next) {
  if (!this.email && !this.phone) return next(new Error('Either email or phone is required'));
  next();
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function(candidate) { return bcrypt.compare(candidate, this.password); };

if (!userSchema.options.toJSON) userSchema.options.toJSON = {};
userSchema.options.toJSON.transform = function(_doc, ret) {
  delete ret.password; delete ret.resetPasswordToken; delete ret.resetPasswordExpires; return ret;
};

module.exports = mongooseU.model('User', userSchema);

