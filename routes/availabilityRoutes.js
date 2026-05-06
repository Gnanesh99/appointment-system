// routes/availabilityRoutes.js

const express = require('express');
const router = express.Router();
const { addSlot, getSlots } = require('../controllers/availabilityController');
const { protect } = require('../middleware/authMiddleware');

// POST /api/availability — professor adds a slot (must be logged in)
router.post('/', protect, addSlot);

// GET /api/availability/:professorId — view free slots (must be logged in)
router.get('/:professorId', protect, getSlots);

module.exports = router;