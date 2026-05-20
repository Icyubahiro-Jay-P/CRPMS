const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const connectDB = require('./config/db');
const User = require('./models/User');
const Service = require('./models/Service');

const authRoutes = require('./routes/auth');
const serviceRoutes = require('./routes/services');
const carRoutes = require('./routes/cars');
const serviceRecordRoutes = require('./routes/serviceRecords');
const paymentRoutes = require('./routes/payments');
const reportRoutes = require('./routes/reports');

const app = express();

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'crpms_secret_key_2025',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 },
}));

connectDB();

const seedData = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({ username: 'admin', password: hashedPassword });
      console.log('Default user created: admin / admin123');
    }

    const serviceCount = await Service.countDocuments();
    if (serviceCount === 0) {
      await Service.insertMany([
        { ServiceCode: 'S001', ServiceName: 'Engine repair', ServicePrice: 150000 },
        { ServiceCode: 'S002', ServiceName: 'Transmission', ServicePrice: 80000 },
        { ServiceCode: 'S003', ServiceName: 'Oil Change', ServicePrice: 60000 },
        { ServiceCode: 'S004', ServiceName: 'Chain replacement', ServicePrice: 40000 },
        { ServiceCode: 'S005', ServiceName: 'Disc replacement', ServicePrice: 400000 },
        { ServiceCode: 'S006', ServiceName: 'Wheel alignment', ServicePrice: 5000 },
      ]);
      console.log('Preloaded services');
    }
  } catch (error) {
    console.error('Seed error:', error.message);
  }
};

app.get('/api/counter/:name', async (req, res) => {
  try {
    const Counter = mongoose.model('Counter', new mongoose.Schema({
      name: String,
      seq: { type: Number, default: 0 },
    }));
    const counter = await Counter.findOneAndUpdate(
      { name: req.params.name },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    return res.json({ seq: counter.seq });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/service-records', serviceRecordRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await seedData();
});
