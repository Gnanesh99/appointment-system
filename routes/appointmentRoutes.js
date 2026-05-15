// routes/appointmentRoutes.js

const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  getProfessorAppointments
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');


// add this line with the others
router.get('/professor', protect, getProfessorAppointments);
// POST /api/appointments — student books a slot
router.post('/', protect, bookAppointment);

// GET /api/appointments/my — student views their appointments
router.get('/my', protect, getMyAppointments);

// PATCH /api/appointments/:id/cancel — professor cancels
router.patch('/:id/cancel', protect, cancelAppointment);

module.exports = router;