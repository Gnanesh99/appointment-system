// app.js

const express = require('express');
const authRoutes = require('./routes/authRoutes');
const availabilityRoutes = require('./routes/availabilityRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes'); // ← add this
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/appointments', appointmentRoutes); // ← add this

app.get('/', (req, res) => {
  res.json({ message: 'College Appointment API is running' });
});

module.exports = app;