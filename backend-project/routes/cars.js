const express = require('express');
const router = express.Router();
const Car = require('../models/Car');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', isAuthenticated, async (req, res) => {
  try {
    const cars = await Car.find().sort({ PlateNumber: 1 });
    return res.json(cars);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/', isAuthenticated, async (req, res) => {
  try {
    const car = new Car(req.body);
    const saved = await car.save();
    return res.status(201).json(saved);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

module.exports = router;
