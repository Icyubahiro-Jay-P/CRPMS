const express = require('express');
const router = express.Router();
const ServiceRecord = require('../models/ServiceRecord');
const Service = require('../models/Service');
const Car = require('../models/Car');
const { isAuthenticated } = require('../middleware/auth');

router.get('/', isAuthenticated, async (req, res) => {
  try {
    const records = await ServiceRecord.find().sort({ RecordNumber: -1 });
    return res.json(records);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post('/', isAuthenticated, async (req, res) => {
  try {
    const record = new ServiceRecord(req.body);
    const saved = await record.save();
    return res.status(201).json(saved);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

router.put('/:id', isAuthenticated, async (req, res) => {
  try {
    const updated = await ServiceRecord.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Record not found' });
    return res.json(updated);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', isAuthenticated, async (req, res) => {
  try {
    const deleted = await ServiceRecord.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Record not found' });
    return res.json({ message: 'Record deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
