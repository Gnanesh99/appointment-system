// controllers/authController.js

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ─── HELPER: generate JWT token ───────────────────────────────────
// Takes a user id, returns a signed token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },                  // payload — what we embed in the token
    process.env.JWT_SECRET,          // secret key to sign with
    { expiresIn: '7d' }             // token expires in 7 days
  );
};

// ─── REGISTER ─────────────────────────────────────────────────────
// POST /api/auth/register
const register = async (req, res) => {
  try {
    console.log('register hit, body:', req.body); // ← add this
    const { name, email, password, role } = req.body;

    // Check if user already exists with this email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Create new user — password gets hashed by the pre-save hook
    const user = await User.create({ name, email, password, role });

    // Return token immediately so user is "logged in" after registering
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── LOGIN ────────────────────────────────────────────────────────
// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    // If no user found OR password doesn't match — same error message
    // Never tell the client WHICH one failed (security best practice)
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/users/professors
const getProfessors = async (req, res) => {
  try {
    const professors = await User.find({ role: 'professor' })
      .select('_id name email'); // only send what frontend needs
    res.json(professors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// don't forget to export it
module.exports = { register, login, getProfessors };