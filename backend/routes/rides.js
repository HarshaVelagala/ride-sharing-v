const express = require('express');
const Ride = require('../models/Ride');
const Driver = require('../models/Driver');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { calculatePrice } = require('../utils/pricing');
const router = express.Router();

// Helper function to calculate distance between two points
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// @route   POST /api/rides
// @desc    Create a new ride request
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const {
      pickup_latitude,
      pickup_longitude,
      dropoff_latitude,
      dropoff_longitude,
      pickup_address,
      dropoff_address
    } = req.body;

    // Calculate price
    const { distance, duration, price } = await calculatePrice(
      pickup_latitude,
      pickup_longitude,
      dropoff_latitude,
      dropoff_longitude
    );

    // Find nearest available driver
    const drivers = await Driver.find({
      is_available: true,
      current_latitude: { $ne: null },
      current_longitude: { $ne: null }
    });

    let nearestDriver = null;
    let minDistance = Infinity;

    drivers.forEach(driver => {
      const dist = calculateDistance(
        pickup_latitude,
        pickup_longitude,
        driver.current_latitude,
        driver.current_longitude
      );
      if (dist < minDistance) {
        minDistance = dist;
        nearestDriver = driver;
      }
    });

    const driverId = nearestDriver ? nearestDriver._id : null;

    // Create ride
    const ride = await Ride.create({
      user_id: req.user.id,
      driver_id: driverId,
      pickup_latitude,
      pickup_longitude,
      dropoff_latitude,
      dropoff_longitude,
      pickup_address,
      dropoff_address,
      distance,
      duration,
      price,
      status: 'pending'
    });

    if (driverId) {
      // Update driver availability
      await Driver.findByIdAndUpdate(driverId, { is_available: false });
    }

    const populatedRide = await Ride.findById(ride._id)
      .populate('user_id', 'name')
      .populate('driver_id', 'name vehicle_model vehicle_number');

    res.status(201).json({
      ...populatedRide.toObject(),
      user_name: populatedRide.user_id?.name,
      driver_name: populatedRide.driver_id?.name,
      vehicle_model: populatedRide.driver_id?.vehicle_model,
      vehicle_number: populatedRide.driver_id?.vehicle_number
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/rides
// @desc    Get user's rides
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let rides;

    if (req.user.role === 'driver') {
      rides = await Ride.find({ driver_id: req.user.id })
        .populate('user_id', 'name phone')
        .sort({ createdAt: -1 });
      
      rides = rides.map(ride => ({
        ...ride.toObject(),
        user_name: ride.user_id?.name,
        user_phone: ride.user_id?.phone
      }));
    } else {
      rides = await Ride.find({ user_id: req.user.id })
        .populate('driver_id', 'name vehicle_model vehicle_number phone current_latitude current_longitude')
        .sort({ createdAt: -1 });
      
      rides = rides.map(ride => ({
        ...ride.toObject(),
        driver_name: ride.driver_id?.name,
        vehicle_model: ride.driver_id?.vehicle_model,
        vehicle_number: ride.driver_id?.vehicle_number,
        driver_phone: ride.driver_id?.phone,
        current_latitude: ride.driver_id?.current_latitude,
        current_longitude: ride.driver_id?.current_longitude
      }));
    }

    res.json(rides);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/rides/:id
// @desc    Get single ride
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id)
      .populate('user_id', 'name phone')
      .populate('driver_id', 'name vehicle_model vehicle_number phone current_latitude current_longitude');

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    res.json({
      ...ride.toObject(),
      user_name: ride.user_id?.name,
      user_phone: ride.user_id?.phone,
      driver_name: ride.driver_id?.name,
      vehicle_model: ride.driver_id?.vehicle_model,
      vehicle_number: ride.driver_id?.vehicle_number,
      driver_phone: ride.driver_id?.phone,
      current_latitude: ride.driver_id?.current_latitude,
      current_longitude: ride.driver_id?.current_longitude
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/rides/:id/status
// @desc    Update ride status
// @access  Private
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const rideId = req.params.id;

    // Get current ride
    const ride = await Ride.findById(rideId);
    
    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    // Update ride status
    ride.status = status;
    await ride.save();

    // Update driver availability based on status
    if (status === 'completed' || status === 'cancelled') {
      if (ride.driver_id) {
        await Driver.findByIdAndUpdate(ride.driver_id, { is_available: true });
      }
    }

    const updatedRide = await Ride.findById(rideId)
      .populate('user_id', 'name')
      .populate('driver_id', 'name vehicle_model vehicle_number current_latitude current_longitude');

    res.json({
      ...updatedRide.toObject(),
      user_name: updatedRide.user_id?.name,
      driver_name: updatedRide.driver_id?.name,
      vehicle_model: updatedRide.driver_id?.vehicle_model,
      vehicle_number: updatedRide.driver_id?.vehicle_number,
      current_latitude: updatedRide.driver_id?.current_latitude,
      current_longitude: updatedRide.driver_id?.current_longitude
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
