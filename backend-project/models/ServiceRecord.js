const mongoose = require('mongoose');

const serviceRecordSchema = new mongoose.Schema({
  RecordNumber: { type: Number, required: true, unique: true },
  ServiceDate: { type: Date, required: true },
  Car: { type: String, ref: 'Car', required: true },
  Service: { type: String, ref: 'Service', required: true },
}, { timestamps: true });

module.exports = mongoose.model('ServiceRecord', serviceRecordSchema);
