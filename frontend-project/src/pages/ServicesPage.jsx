import React, { useState, useEffect } from 'react';
import api from '../api/axios';

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ ServiceCode: '', ServiceName: '', ServicePrice: '' });
  const [message, setMessage] = useState('');

  useEffect(() => { fetchServices(); }, []);

  const fetchServices = async () => {
    const res = await api.get('/services');
    setServices(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/services', { ...form, ServicePrice: Number(form.ServicePrice) });
      setMessage('Service added successfully');
      setForm({ ServiceCode: '', ServiceName: '', ServicePrice: '' });
      fetchServices();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error adding service');
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const formatPrice = (price) => {
    return Number(price).toLocaleString() + ' RWF';
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Services Management</h1>
      {message && <div className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-4">{message}</div>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">Add New Service</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input name="ServiceCode" placeholder="Service Code" value={form.ServiceCode} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500" required />
            <input name="ServiceName" placeholder="Service Name" value={form.ServiceName} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500" required />
            <input name="ServicePrice" type="number" placeholder="Service Price (RWF)" value={form.ServicePrice} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500" required />
            <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition">Add Service</button>
          </form>
        </div>
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 overflow-auto max-h-[600px]">
          <h2 className="text-lg font-semibold text-white mb-4">Available Services</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-2">Code</th>
                <th className="text-left py-2">Name</th>
                <th className="text-right py-2">Price (RWF)</th>
              </tr>
            </thead>
            <tbody>
              {services.map(s => (
                <tr key={s.ServiceCode} className="border-b border-gray-700 text-white">
                  <td className="py-2">{s.ServiceCode}</td>
                  <td className="py-2">{s.ServiceName}</td>
                  <td className="py-2 text-right">{formatPrice(s.ServicePrice)}</td>
                </tr>
              ))}
              {services.length === 0 && <tr><td colSpan="3" className="text-center py-4 text-gray-500">No services found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
