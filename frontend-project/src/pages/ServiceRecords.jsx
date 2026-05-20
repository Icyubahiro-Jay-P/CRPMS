import React, { useState, useEffect } from 'react';
import api from '../api/axios';

export default function ServiceRecords() {
  const [records, setRecords] = useState([]);
  const [services, setServices] = useState([]);
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState({ RecordNumber: '', ServiceDate: '', Car: '', Service: '' });
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');
  const [bill, setBill] = useState(null);

  useEffect(() => {
    fetchRecords();
    fetchServices();
    fetchCars();
    getNextRecordNumber();
  }, []);

  const fetchRecords = async () => {
    const res = await api.get('/service-records');
    setRecords(res.data);
  };

  const fetchServices = async () => {
    const res = await api.get('/services');
    setServices(res.data);
  };

  const fetchCars = async () => {
    const res = await api.get('/cars');
    setCars(res.data);
  };

  const getNextRecordNumber = async () => {
    try {
      const res = await api.get('/counter/serviceRecord');
      setForm(prev => ({ ...prev, RecordNumber: res.data.seq }));
    } catch {
      setForm(prev => ({ ...prev, RecordNumber: 1 }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, ServiceDate: new Date(form.ServiceDate).toISOString() };
      if (editing) {
        await api.put(`/service-records/${editing}`, payload);
        setMessage('Record updated successfully');
      } else {
        await api.post('/service-records', payload);
        setMessage('Record added successfully');
      }
      setEditing(null);
      setForm({ RecordNumber: '', ServiceDate: '', Car: '', Service: '' });
      getNextRecordNumber();
      fetchRecords();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error saving record');
    }
  };

  const handleEdit = (record) => {
    setEditing(record._id);
    setForm({
      RecordNumber: record.RecordNumber,
      ServiceDate: record.ServiceDate ? record.ServiceDate.slice(0, 10) : '',
      Car: record.Car,
      Service: record.Service,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await api.delete(`/service-records/${id}`);
      setMessage('Record deleted');
      fetchRecords();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error deleting record');
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const generateBill = async (plateNumber) => {
    try {
      const res = await api.get(`/reports/bill/${plateNumber}`);
      setBill(res.data);
    } catch (err) {
      setMessage('Error generating bill');
    }
  };

  const selectedService = services.find(s => s.ServiceCode === form.Service);
  const selectedCar = cars.find(c => c.PlateNumber === form.Car);

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Service Records</h1>
      {message && <div className="bg-blue-600 text-white px-4 py-2 rounded-lg mb-4">{message}</div>}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">{editing ? 'Edit Record' : 'Add Record'}</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input name="RecordNumber" type="number" placeholder="Record Number" value={form.RecordNumber} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:border-blue-500" required readOnly />
            <input name="ServiceDate" type="date" value={form.ServiceDate} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:border-blue-500" required />
            <select name="Car" value={form.Car} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:border-blue-500" required>
              <option value="">Select Car</option>
              {cars.map(c => <option key={c.PlateNumber} value={c.PlateNumber}>{c.PlateNumber} - {c.Model}</option>)}
            </select>
            <select name="Service" value={form.Service} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:border-blue-500" required>
              <option value="">Select Service</option>
              {services.map(s => <option key={s.ServiceCode} value={s.ServiceCode}>{s.ServiceCode} - {s.ServiceName}</option>)}
            </select>
            {selectedService && (
              <div className="text-blue-300 text-sm">Price: {Number(selectedService.ServicePrice).toLocaleString()} RWF</div>
            )}
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition">
                {editing ? 'Update Record' : 'Add Record'}
              </button>
              {editing && (
                <button type="button" onClick={() => { setEditing(null); setForm({ RecordNumber: '', ServiceDate: '', Car: '', Service: '' }); getNextRecordNumber(); }} className="py-2 px-4 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 overflow-auto max-h-[400px]">
            <h2 className="text-lg font-semibold text-white mb-4">Records List</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-gray-700">
                  <th className="text-left py-2">#</th>
                  <th className="text-left py-2">Date</th>
                  <th className="text-left py-2">Car</th>
                  <th className="text-left py-2">Service</th>
                  <th className="text-center py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map(r => (
                  <tr key={r._id} className="border-b border-gray-700 text-white">
                    <td className="py-2">{r.RecordNumber}</td>
                    <td className="py-2">{r.ServiceDate ? new Date(r.ServiceDate).toLocaleDateString() : '-'}</td>
                    <td className="py-2">{r.Car}</td>
                    <td className="py-2">{r.Service}</td>
                    <td className="py-2 text-center">
                      <button onClick={() => handleEdit(r)} className="text-blue-400 hover:text-blue-300 mr-2">Edit</button>
                      <button onClick={() => handleDelete(r._id)} className="text-red-400 hover:text-red-300">Delete</button>
                    </td>
                  </tr>
                ))}
                {records.length === 0 && <tr><td colSpan="5" className="text-center py-4 text-gray-500">No records found</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h2 className="text-lg font-semibold text-white mb-4">Generate Bill</h2>
            <div className="flex gap-2 mb-4">
              <select value={form.Car} onChange={(e) => setForm(prev => ({ ...prev, Car: e.target.value }))} className="flex-1 px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:border-blue-500">
                <option value="">Select Car for Bill</option>
                {cars.map(c => <option key={c.PlateNumber} value={c.PlateNumber}>{c.PlateNumber} - {c.Model}</option>)}
              </select>
              <button onClick={() => generateBill(form.Car)} disabled={!form.Car} className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white rounded-lg font-semibold transition">View Bill</button>
            </div>
            {bill && (
              <div className="bg-gray-700 rounded-lg p-4 text-white">
                <h3 className="font-bold text-lg mb-2">Bill - {bill.car.PlateNumber}</h3>
                <p>Receiver: {bill.car.DriverPhone} | Mechanic: {bill.car.MechanicName}</p>
                <p>Model: {bill.car.Model} ({bill.car.ManufacturingYear})</p>
                <hr className="my-2 border-gray-600" />
                <h4 className="font-semibold mb-1">Services:</h4>
                {bill.services.map(s => (
                  <div key={s.ServiceCode} className="flex justify-between py-1">
                    <span>{s.ServiceName}</span>
                    <span>{Number(s.ServicePrice).toLocaleString()} RWF</span>
                  </div>
                ))}
                <hr className="my-2 border-gray-600" />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>{Number(bill.totalAmount).toLocaleString()} RWF</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
