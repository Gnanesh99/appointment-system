// controllers/availabilityController.js

const Availability = require('../models/Availability');

// ─── ADD SLOT ─────────────────────────────────────────────────────
// POST /api/availability
// Only professors can do this (enforced in route via middleware)
const addSlot = async (req, res) => {
  try {
    const { date, startTime, endTime } = req.body;

    // req.user is set by the protect middleware after JWT verification
    // so we know exactly who is making this request
    if (req.user.role !== 'professor') {
      return res.status(403).json({ message: 'Only professors can add slots' });
    }

    // Check if this professor already has a slot at the same date/time
    // Prevents duplicate slots
    const existingSlot = await Availability.findOne({
      professor: req.user._id,
      date,
      startTime
    });

    if (existingSlot) {
      return res.status(400).json({ message: 'Slot already exists for this time' });
    }

    // Create the slot — professor id comes from the verified JWT, not the body
    // Never trust the client to send their own id — always use req.user
    const slot = await Availability.create({
      professor: req.user._id,
      date,
      startTime,
      endTime
    });

    res.status(201).json(slot);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── GET SLOTS FOR A PROFESSOR ────────────────────────────────────
// GET /api/availability/:professorId
// Students use this to see available slots
const getSlots = async (req, res) => {
  try {
    // Find all slots for this professor that are NOT booked yet
    const slots = await Availability.find({
      professor: req.params.professorId,
      isBooked: false
    }).sort({ date: 1, startTime: 1 }); // sorted by date then time

    res.json(slots);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addSlot, getSlots };