const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  PaymentNumber: { type: Number, required: true, unique: true },
  AmountPaid: { type: Number, required: true },
  PaymentDate: { type: Date, required: true },
  Car: { type: String, ref: 'Car', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
