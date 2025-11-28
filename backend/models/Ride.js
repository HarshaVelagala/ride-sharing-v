const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  driver_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
  },
  pickup_latitude: {
    type: Number,
    required: true,
  },
  pickup_longitude: {
    type: Number,
    required: true,
  },
  dropoff_latitude: {
    type: Number,
    required: true,
  },
  dropoff_longitude: {
    type: Number,
    required: true,
  },
  pickup_address: {
    type: String,
  },
  dropoff_address: {
    type: String,
  },
  distance: {
    type: Number,
  },
  duration: {
    type: Number,
  },
  price: {
    type: Number,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'],
    default: 'pending',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Ride', rideSchema);

