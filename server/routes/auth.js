const express = require('express');
const router = express.Router();
const Caretaker = require('../models/Caretaker');
const Patient = require('../models/Patient');

/* ---------------- REGISTER ---------------- */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    let existingUser;
    if (role === 'caretaker') {
      existingUser = await Caretaker.findOne({ email });
    } else {
      existingUser = await Patient.findOne({ email });
    }

    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    let user;
    if (role === 'caretaker') {
      user = new Caretaker({
        name,
        email,
        phone: '123-456-7890',
        password
      });
    } else {
      user = new Patient({
        name,
        email,
        phone: '123-456-7890',
        age: 30,
        medicalHistory: 'None',
        caretakerId: null
      });
    }

    await user.save();

    res.json({
      success: true,
      message: 'Account created successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: role
      }
    });
  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

/* ---------------- LOGIN ---------------- */
router.post('/login', async (req, res) => {
  try {
    console.log('🔐 Login attempt:', req.body);
    
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        error: 'Email and password are required' 
      });
    }

    let user;
    
    if (role === 'caretaker') {
      user = await Caretaker.findOne({ email });
      if (!user) {
        console.log('Creating new caretaker for:', email);
        user = new Caretaker({
          name: email.split('@')[0],
          email: email,
          phone: '123-456-7890',
          password: 'password'
        });
        await user.save();
      }
    } else {
      user = await Patient.findOne({ email });
      if (!user) {
        console.log('Creating new patient for:', email);
        user = new Patient({
          name: email.split('@')[0],
          email: email,
          age: 30,
          medicalHistory: 'None',
          phone: '123-456-7890',
          caretakerId: null
        });
        await user.save();
      }
    }

    console.log('✅ Login successful for:', email);
    
    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: role
      },
      token: 'mock-jwt-token-' + Date.now()
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Login failed: ' + error.message 
    });
  }
});

module.exports = router;
