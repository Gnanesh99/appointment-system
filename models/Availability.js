// models/Availability.js

const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  professor: {
    type: mongoose.Schema.Types.ObjectId,  // stores a reference to a User
    ref: 'User',                           // tells Mongoose which model to populate from
    required: true
  },
  date: {
    type: String,   // storing as "YYYY-MM-DD" string keeps it simple
    required: true  // e.g. "2025-06-10"
  },
  startTime: {
    type: String,   // e.g. "10:00"
    required: true
  },
  endTime: {
    type: String,   // e.g. "10:30"
    required: true
  },
  isBooked: {
    type: Boolean,
    default: false  // every new slot starts as free
  }
}, { timestamps: true });

module.exports = mongoose.model('Availability', availabilitySchema);