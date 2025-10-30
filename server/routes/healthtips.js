const express = require('express');
const router = express.Router();
const HealthTip = require('../models/HealthTip');

// ✅ Default health tips (only inserted once if DB empty)
const defaultTips = [
  {
    title: "Stay Hydrated",
    description: "Drink at least 8 glasses of water every day to stay hydrated and maintain good health.",
    imageUrl: "https://cdn-icons-png.flaticon.com/512/2927/2927347.png"
  },
  {
    title: "Get Enough Sleep",
    description: "Aim for 7–8 hours of quality sleep each night for better concentration and immunity.",
    imageUrl: "https://cdn-icons-png.flaticon.com/512/4149/4149677.png"
  },
  {
    title: "Exercise Regularly",
    description: "Engage in at least 30 minutes of moderate physical activity most days of the week.",
    imageUrl: "https://cdn-icons-png.flaticon.com/512/2964/2964514.png"
  },
  {
    title: "Eat More Fruits & Vegetables",
    description: "Include colorful fruits and vegetables in your diet for essential vitamins and fiber.",
    imageUrl: "https://cdn-icons-png.flaticon.com/512/415/415733.png"
  }
];

// GET all health tips
router.get('/', async (req, res) => {
  try {
    const count = await HealthTip.countDocuments();
    if (count === 0) {
      await HealthTip.insertMany(defaultTips);
    }
    const tips = await HealthTip.find();
    res.json(tips);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// ADD new tip
router.post('/', async (req, res) => {
  try {
    const { title, description, imageUrl } = req.body;
    const newTip = new HealthTip({ title, description, imageUrl });
    await newTip.save();
    res.status(201).json(newTip);
  } catch (err) {
    res.status(500).json({ message: 'Failed to add health tip' });
  }
});

module.exports = router;
