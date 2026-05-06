// middleware/authMiddleware.js

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token;

    // JWT is sent in the Authorization header as: "Bearer <token>"
    if (req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')) {

      // Extract just the token part after "Bearer "
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }

    // Verify token — throws error if expired or tampered
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request object (minus password)
    // Now any route using this middleware can access req.user
    req.user = await User.findById(decoded.id).select('-password');

    next(); // token is valid, continue to the route handler

  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

module.exports = { protect };