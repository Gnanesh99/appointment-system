// controllers/appointmentController.js

const Appointment = require('../models/Appointment');
const Availability = require('../models/Availability');

// ─── BOOK APPOINTMENT ─────────────────────────────────────────────
// POST /api/appointments
const bookAppointment = async (req, res) => {
  try {
    const { availabilityId } = req.body;

    // Only students can book
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can book appointments' });
    }

    // ── THE ATOMIC OPERATION ──────────────────────────────────────
    // findOneAndUpdate with condition: only update if isBooked is STILL false
    // This is one atomic read+write — no race condition possible
    // If two students hit this simultaneously, only ONE will get a non-null result
    const slot = await Availability.findOneAndUpdate(
      { _id: availabilityId, isBooked: false }, // condition
      { isBooked: true },                        // update
      { new: true }                              // return updated document
    );

    // If slot is null — either it doesn't exist or was already booked
    if (!slot) {
      return res.status(400).json({ message: 'Slot is not available' });
    }

    // Create the appointment record
    const appointment = await Appointment.create({
      student: req.user._id,        // from JWT
      professor: slot.professor,    // from the slot itself — no need to send in body
      availability: slot._id
    });

    res.status(201).json(appointment);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── VIEW MY APPOINTMENTS (STUDENT) ───────────────────────────────
// GET /api/appointments/my
const getMyAppointments = async (req, res) => {
  try {
    // populate() replaces ObjectId references with actual document data
    const appointments = await Appointment.find({ student: req.user._id })
      .populate('professor', 'name email')      // only fetch name and email
      .populate('availability', 'date startTime endTime') // only fetch these fields
      .sort({ createdAt: -1 });                 // newest first

    res.json(appointments);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── CANCEL APPOINTMENT (PROFESSOR) ───────────────────────────────
// PATCH /api/appointments/:id/cancel
const cancelAppointment = async (req, res) => {
  try {
    // Only professors can cancel
    if (req.user.role !== 'professor') {
      return res.status(403).json({ message: 'Only professors can cancel appointments' });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Make sure this professor owns this appointment
    // toString() needed because MongoDB ObjectId !== plain string
    if (appointment.professor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this appointment' });
    }

    // Already cancelled — no point doing it again
    if (appointment.status === 'cancelled') {
      return res.status(400).json({ message: 'Appointment already cancelled' });
    }

    // Cancel the appointment
    appointment.status = 'cancelled';
    await appointment.save();

    // Free the slot back up so another student can book it
    await Availability.findByIdAndUpdate(
      appointment.availability,
      { isBooked: false }
    );

    res.json({ message: 'Appointment cancelled successfully', appointment });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── VIEW PROFESSOR APPOINTMENTS ──────────────────────────────────
// GET /api/appointments/professor
const getProfessorAppointments = async (req, res) => {
  try {
    if (req.user.role !== 'professor') {
      return res.status(403).json({ message: 'Only professors can view this' });
    }

    const appointments = await Appointment.find({ professor: req.user._id })
      .populate('student', 'name email')
      .populate('availability', 'date startTime endTime')
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { bookAppointment, getMyAppointments, cancelAppointment, getProfessorAppointments };