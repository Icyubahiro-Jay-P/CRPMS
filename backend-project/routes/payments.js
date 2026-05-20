const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', isAuthenticated, async (req, res) => {
  try {
    const payments = await Payment.find().sort({ PaymentNumber: -1 });
    return res.json(payments);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/', isAuthenticated, async (req, res) => {
  try {
    const payment = new Payment(req.body);
    const saved = await payment.save();
    return res.status(201).json(saved);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

module.exports = router;
