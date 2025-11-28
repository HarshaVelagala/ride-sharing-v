const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const driverSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
  },
  license_number: {
    type: String,
    unique: true,
  },
  vehicle_model: {
    type: String,
  },
  vehicle_number: {
    type: String,
  },
  is_available: {
    type: Boolean,
    default: true,
  },
  current_latitude: {
    type: Number,
  },
  current_longitude: {
    type: Number,
  },
}, {
  timestamps: true,
});

driverSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

module.exports = mongoose.model('Driver', driverSchema);

