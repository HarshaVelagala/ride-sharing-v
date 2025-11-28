const Pricing = require('../models/Pricing');

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c; // Distance in km
  return distance;
}

// Calculate estimated duration (simplified - in real app, use Google Maps API)
function calculateDuration(distance) {
  // Assuming average speed of 30 km/h in city
  return Math.round((distance / 30) * 60); // Duration in minutes
}

// Calculate ride price
async function calculatePrice(pickupLat, pickupLon, dropoffLat, dropoffLon) {
  const distance = calculateDistance(pickupLat, pickupLon, dropoffLat, dropoffLon);
  const duration = calculateDuration(distance);
  
  // Get pricing from database
  const priceConfig = await Pricing.getPricing();
  
  const baseFare = priceConfig.base_fare || 2.50;
  const perKmRate = priceConfig.per_km_rate || 1.50;
  const perMinuteRate = priceConfig.per_minute_rate || 0.25;
  const surgeMultiplier = priceConfig.surge_multiplier || 1.00;
  
  const price = (baseFare + (distance * perKmRate) + (duration * perMinuteRate)) * surgeMultiplier;
  
  return {
    distance: parseFloat(distance.toFixed(2)),
    duration,
    price: parseFloat(price.toFixed(2))
  };
}

module.exports = {
  calculateDistance,
  calculateDuration,
  calculatePrice
};
