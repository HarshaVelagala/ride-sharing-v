const mongoose = require('mongoose');

const pricingSchema = new mongoose.Schema({
  base_fare: {
    type: Number,
    default: 2.50,
  },
  per_km_rate: {
    type: Number,
    default: 1.50,
  },
  per_minute_rate: {
    type: Number,
    default: 0.25,
  },
  surge_multiplier: {
    type: Number,
    default: 1.00,
  },
}, {
  timestamps: true,
});

// Ensure only one pricing document exists
pricingSchema.statics.getPricing = async function() {
  let pricing = await this.findOne();
  if (!pricing) {
    pricing = await this.create({});
  }
  return pricing;
};

module.exports = mongoose.model('Pricing', pricingSchema);

