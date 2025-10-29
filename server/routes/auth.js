const express = require('express');
const router = express.Router();
const Caretaker = require('../models/Caretaker');
const Patient = require('../models/Patient');

// Test route
router.get('/test', (req, res) => {
  res.json({ message: 'Auth route is working!' });
});

// Login route - FIXED: Now handles role field
router.post('/login', async (req, res) => {
  try {
    console.log('🔐 Login attempt:', req.body);
    
    const { email, password, role } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        error: 'Email and password are required' 
      });
    }

    // For testing: Accept ANY email/password and create user if needed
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
    
    // Return success response
    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: role // Include role in response
      },
      token: 'mock-token-for-now'
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Login failed: ' + error.message 
    });
  }
});

// Simple register route
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ 
        success: false,
        error: 'All fields are required' 
      });
    }

    let user;
    
    if (role === 'caretaker') {
      // Check if caretaker exists
      const existing = await Caretaker.findOne({ email });
      if (existing) {
        return res.status(400).json({ 
          success: false,
          error: 'Caretaker already exists' 
        });
      }
      
      user = new Caretaker({
        name,
        email,
        phone,
        password
      });
    } else {
      // For patient
      const existing = await Patient.findOne({ email });
      if (existing) {
        return res.status(400).json({ 
          success: false,
          error: 'Patient already exists' 
        });
      }
      
      user = new Patient({
        name,
        email,
        phone,
        age: 25, // Default age
        medicalHistory: 'None',
        caretakerId: null
      });
    }

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: role
      },
      token: 'mock-token-for-now'
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({ 
      success: false,
      error: error.message 
    });
  }
});

module.exports = router;