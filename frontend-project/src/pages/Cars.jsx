import React, { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Cars() {
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState({ PlateNumber: '', type: '', Model: '', ManufacturingYear: '', DriverPhone: '', MechanicName: '' });
  const [message, setMessage] = useState('');

  useEffect(() => { fetchCars(); }, []);

  const fetchCars = async () => {
    const res = await api.get('/cars');
    setCars(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/cars', form);
      setMessage('Car added successfully');
      setForm({ PlateNumber: '', type: '', Model: '', ManufacturingYear: '', DriverPhone: '', MechanicName: '' });
      fetchCars();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error adding car');
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Car Management</h1>
      {message && <div className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-4">{message}</div>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">Add New Car</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input name="PlateNumber" placeholder="Plate Number" value={form.PlateNumber} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500" required />
            <input name="type" placeholder="Type (e.g. Sedan, SUV)" value={form.type} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500" required />
            <input name="Model" placeholder="Model" value={form.Model} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500" required />
            <input name="ManufacturingYear" type="number" placeholder="Manufacturing Year" value={form.ManufacturingYear} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500" required />
            <input name="DriverPhone" placeholder="Driver Phone" value={form.DriverPhone} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500" required />
            <input name="MechanicName" placeholder="Mechanic Name" value={form.MechanicName} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500" required />
            <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition">Add Car</button>
          </form>
        </div>
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 overflow-auto max-h-[600px]">
          <h2 className="text-lg font-semibold text-white mb-4">Cars List</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-2">Plate</th>
                <th className="text-left py-2">Type</th>
                <th className="text-left py-2">Model</th>
                <th className="text-left py-2">Year</th>
                <th className="text-left py-2">Phone</th>
                <th className="text-left py-2">Mechanic</th>
              </tr>
            </thead>
            <tbody>
              {cars.map(car => (
                <tr key={car.PlateNumber} className="border-b border-gray-700 text-white">
                  <td className="py-2">{car.PlateNumber}</td>
                  <td className="py-2">{car.type}</td>
                  <td className="py-2">{car.Model}</td>
                  <td className="py-2">{car.ManufacturingYear}</td>
                  <td className="py-2">{car.DriverPhone}</td>
                  <td className="py-2">{car.MechanicName}</td>
                </tr>
              ))}
              {cars.length === 0 && <tr><td colSpan="6" className="text-center py-4 text-gray-500">No cars found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
