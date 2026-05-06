// models/User.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,        // can't create a user without a name
    trim: true             // removes accidental leading/trailing spaces
  },
  email: {
    type: String,
    required: true,
    unique: true,          // no two users can share the same email
    lowercase: true        // stores as lowercase to avoid case mismatch
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['student', 'professor'],  // only these two values allowed
    required: true
  }
}, { timestamps: true });  // auto adds createdAt and updatedAt fields

// ─── PRE-SAVE HOOK ───────────────────────────────────────────────
// Runs automatically BEFORE every .save() call
// This is where we hash the password
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});


// ─── INSTANCE METHOD ─────────────────────────────────────────────
// Attach a custom method to every user document
// Used in login to compare entered password with stored hash
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
module.exports = mongoose.model('User', userSchema);