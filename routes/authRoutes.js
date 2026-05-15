const express = require('express');
const router = express.Router();
const { register, login, getProfessors } = require('../controllers/authController');

router.get('/professors', getProfessors);
router.post('/register', register);
router.post('/login', login);

module.exports = router;