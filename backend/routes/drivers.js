const express = require('express');
const Driver = require('../models/Driver');
const { protect } = require('../middleware/auth');
const router = express.Router();

// @route   PUT /api/drivers/location
// @desc    Update driver location
// @access  Private (Driver only)
router.put('/location', protect, async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Access denied. Driver only.' });
    }

    const { latitude, longitude } = req.body;

    await Driver.findByIdAndUpdate(req.user.id, {
      current_latitude: latitude,
      current_longitude: longitude
    });

    res.json({ message: 'Location updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/drivers/availability
// @desc    Update driver availability
// @access  Private (Driver only)
router.put('/availability', protect, async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Access denied. Driver only.' });
    }

    const { is_available } = req.body;

    await Driver.findByIdAndUpdate(req.user.id, { is_available });

    res.json({ message: 'Availability updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/drivers/available
// @desc    Get all available drivers
// @access  Public
router.get('/available', async (req, res) => {
  try {
    const drivers = await Driver.find({
      is_available: true,
      current_latitude: { $ne: null },
      current_longitude: { $ne: null }
    }).select('name vehicle_model vehicle_number current_latitude current_longitude');

    res.json(drivers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
