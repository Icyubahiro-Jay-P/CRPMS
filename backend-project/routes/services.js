const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', isAuthenticated, async (req, res) => {
  try {
    const services = await Service.find().sort({ ServiceCode: 1 });
    return res.json(services);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/', isAuthenticated, async (req, res) => {
  try {
    const service = new Service(req.body);
    const saved = await service.save();
    return res.status(201).json(saved);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

module.exports = router;
