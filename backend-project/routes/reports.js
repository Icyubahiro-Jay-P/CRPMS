const express = require('express');
const router = express.Router();
const ServiceRecord = require('../models/ServiceRecord');
const Payment = require('../models/Payment');
const Car = require('../models/Car');
const Service = require('../models/Service');
const { isAuthenticated } = require('../middleware/auth');

router.get('/daily', isAuthenticated, async (req, res) => {
  try {
    const { date } = req.query;
    const queryDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(queryDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(queryDate);
    endOfDay.setHours(23, 59, 59, 999);

    const records = await ServiceRecord.find({
      ServiceDate: { $gte: startOfDay, $lte: endOfDay }
    });

    const payments = await Payment.find({
      PaymentDate: { $gte: startOfDay, $lte: endOfDay }
    }).populate('Car');

    return res.json({ records, payments });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get('/bill/:plateNumber', isAuthenticated, async (req, res) => {
  try {
    const car = await Car.findOne({ PlateNumber: req.params.plateNumber });
    if (!car) return res.status(404).json({ message: 'Car not found' });

    const records = await ServiceRecord.find({ Car: req.params.plateNumber });
    const serviceCodes = records.map(r => r.Service);
    const services = await Service.find({ ServiceCode: { $in: serviceCodes } });

    const totalAmount = services.reduce((sum, s) => sum + s.ServicePrice, 0);

    return res.json({ car, services, totalAmount });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
