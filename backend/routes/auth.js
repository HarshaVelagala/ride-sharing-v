const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Driver = require('../models/Driver');
const router = express.Router();

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your_jwt_secret_key_here', {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please include a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, phone, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    const existingDriver = await Driver.findOne({ email });
    
    if (existingUser || existingDriver) {
      return res.status(400).json({ message: 'User already exists' });
    }

    if (role === 'driver') {
      const { license_number, vehicle_model, vehicle_number } = req.body;
      
      const driver = await Driver.create({
        name,
        email,
        password,
        phone,
        license_number,
        vehicle_model,
        vehicle_number,
      });
      
      const token = generateToken(driver._id);
      res.status(201).json({
        token,
        user: {
          id: driver._id,
          name: driver.name,
          email: driver.email,
          role: 'driver'
        }
      });
    } else {
      const user = await User.create({
        name,
        email,
        password,
        phone,
      });
      
      const token = generateToken(user._id);
      res.status(201).json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: 'user'
        }
      });
    }
  } catch (error) {
    console.error('Signup error:', error);
    
    let errorMessage = 'Server error';
    if (error.code === 11000) {
      errorMessage = 'Email already exists';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    res.status(500).json({ 
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email').isEmail().withMessage('Please include a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Check user table
    const user = await User.findOne({ email });
    
    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      
      if (isMatch) {
        const token = generateToken(user._id);
        return res.json({
          token,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: 'user'
          }
        });
      }
    }

    // Check driver table
    const driver = await Driver.findOne({ email });
    
    if (driver) {
      const isMatch = await bcrypt.compare(password, driver.password);
      
      if (isMatch) {
        const token = generateToken(driver._id);
        return res.json({
          token,
          user: {
            id: driver._id,
            name: driver.name,
            email: driver.email,
            role: 'driver',
            is_available: driver.is_available,
            vehicle_model: driver.vehicle_model,
            vehicle_number: driver.vehicle_number
          }
        });
      }
    }

    return res.status(401).json({ message: 'Invalid credentials' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
