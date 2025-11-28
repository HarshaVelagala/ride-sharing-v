const express = require('express');
const Rating = require('../models/Rating');
const Ride = require('../models/Ride');
const User = require('../models/User');
const Driver = require('../models/Driver');
const { protect } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');
const router = express.Router();

// @route   POST /api/ratings
// @desc    Create a rating for a driver
// @access  Private
router.post('/', [
  protect,
  body('ride_id').notEmpty().withMessage('Ride ID is required'),
  body('driver_id').notEmpty().withMessage('Driver ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (req.user.role !== 'user') {
      return res.status(403).json({ message: 'Only users can rate drivers' });
    }

    const { ride_id, driver_id, rating, comment } = req.body;

    // Check if ride exists and belongs to user
    const ride = await Ride.findOne({
      _id: ride_id,
      user_id: req.user.id,
      driver_id: driver_id
    });

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    // Check if already rated
    const existing = await Rating.findOne({ ride_id });

    if (existing) {
      return res.status(400).json({ message: 'Ride already rated' });
    }

    // Create rating
    const newRating = await Rating.create({
      ride_id,
      user_id: req.user.id,
      driver_id,
      rating,
      comment
    });

    const populatedRating = await Rating.findById(newRating._id)
      .populate('user_id', 'name')
      .populate('driver_id', 'name');

    res.status(201).json({
      ...populatedRating.toObject(),
      user_name: populatedRating.user_id?.name,
      driver_name: populatedRating.driver_id?.name
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/ratings/driver/:driverId
// @desc    Get all ratings for a driver
// @access  Public
router.get('/driver/:driverId', async (req, res) => {
  try {
    const ratings = await Rating.find({ driver_id: req.params.driverId })
      .populate('user_id', 'name')
      .sort({ createdAt: -1 });

    const ratingsList = ratings.map(rating => ({
      ...rating.toObject(),
      user_name: rating.user_id?.name
    }));

    // Calculate average rating
    const avgRating = ratings.length > 0
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
      : 0;

    res.json({
      ratings: ratingsList,
      averageRating: parseFloat(avgRating.toFixed(2)),
      totalRatings: ratings.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
