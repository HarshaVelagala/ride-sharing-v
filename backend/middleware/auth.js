const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Driver = require('../models/Driver');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key_here');
    
    // Get user from database
    const user = await User.findById(decoded.id);
    
    if (!user) {
      // Check if it's a driver
      const driver = await Driver.findById(decoded.id);
      if (!driver) {
        return res.status(401).json({ message: 'User not found' });
      }
      req.user = { id: driver._id, name: driver.name, email: driver.email, role: 'driver' };
    } else {
      req.user = { id: user._id, name: user.name, email: user.email, role: 'user' };
    }
    
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

module.exports = { protect };
