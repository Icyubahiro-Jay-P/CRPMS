import React, { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState({ PaymentNumber: '', AmountPaid: '', PaymentDate: '', Car: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchPayments();
    fetchCars();
    getNextPaymentNumber();
  }, []);

  const fetchPayments = async () => {
    const res = await api.get('/payments');
    setPayments(res.data);
  };

  const fetchCars = async () => {
    const res = await api.get('/cars');
    setCars(res.data);
  };

  const getNextPaymentNumber = async () => {
    try {
      const res = await api.get('/counter/payment');
      setForm(prev => ({ ...prev, PaymentNumber: res.data.seq }));
    } catch {
      setForm(prev => ({ ...prev, PaymentNumber: 1 }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/payments', { ...form, AmountPaid: Number(form.AmountPaid), PaymentDate: new Date(form.PaymentDate).toISOString() });
      setMessage('Payment recorded successfully');
      setForm({ PaymentNumber: '', AmountPaid: '', PaymentDate: '', Car: '' });
      getNextPaymentNumber();
      fetchPayments();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error recording payment');
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const formatPrice = (price) => Number(price).toLocaleString() + ' RWF';

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Payment Management</h1>
      {message && <div className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-4">{message}</div>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">Record Payment</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input name="PaymentNumber" type="number" placeholder="Payment Number" value={form.PaymentNumber} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:border-blue-500" required readOnly />
            <input name="AmountPaid" type="number" placeholder="Amount Paid (RWF)" value={form.AmountPaid} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:border-blue-500" required />
            <input name="PaymentDate" type="date" value={form.PaymentDate} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:border-blue-500" required />
            <select name="Car" value={form.Car} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:border-blue-500" required>
              <option value="">Select Car</option>
              {cars.map(c => <option key={c.PlateNumber} value={c.PlateNumber}>{c.PlateNumber} - {c.Model}</option>)}
            </select>
            <button type="submit" className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition">Record Payment</button>
          </form>
        </div>
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 overflow-auto max-h-[600px]">
          <h2 className="text-lg font-semibold text-white mb-4">Payments List</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-2">#</th>
                <th className="text-left py-2">Car</th>
                <th className="text-right py-2">Amount</th>
                <th className="text-left py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map(p => (
                <tr key={p._id} className="border-b border-gray-700 text-white">
                  <td className="py-2">{p.PaymentNumber}</td>
                  <td className="py-2">{p.Car}</td>
                  <td className="py-2 text-right">{formatPrice(p.AmountPaid)}</td>
                  <td className="py-2">{p.PaymentDate ? new Date(p.PaymentDate).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
              {payments.length === 0 && <tr><td colSpan="4" className="text-center py-4 text-gray-500">No payments found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
