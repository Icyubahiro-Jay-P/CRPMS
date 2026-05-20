import React, { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Reports() {
  const [services, setServices] = useState([]);
  const [cars, setCars] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [report, setReport] = useState(null);
  const [bill, setBill] = useState(null);
  const [billCar, setBillCar] = useState('');

  useEffect(() => {
    fetchServices();
    fetchCars();
  }, []);

  const fetchServices = async () => {
    const res = await api.get('/services');
    setServices(res.data);
  };

  const fetchCars = async () => {
    const res = await api.get('/cars');
    setCars(res.data);
  };

  const generateDailyReport = async () => {
    try {
      const res = await api.get(`/reports/daily?date=${selectedDate}`);
      setReport(res.data);
    } catch {
      alert('Error generating report');
    }
  };

  const generateBill = async () => {
    if (!billCar) return;
    try {
      const res = await api.get(`/reports/bill/${billCar}`);
      setBill(res.data);
    } catch {
      alert('Error generating bill');
    }
  };

  const formatPrice = (price) => Number(price).toLocaleString() + ' RWF';

  const getServiceName = (code) => {
    const s = services.find(sv => sv.ServiceCode === code);
    return s ? s.ServiceName : code;
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Reports</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">Daily Report</h2>
          <div className="flex gap-2 mb-4">
            <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="flex-1 px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:border-blue-500" />
            <button onClick={generateDailyReport} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition">Generate</button>
          </div>
          {report && (
            <div className="space-y-4">
              <div>
                <h3 className="text-white font-semibold mb-2">Services Offered</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-400 border-b border-gray-700">
                      <th className="text-left py-2">Service</th>
                      <th className="text-left py-2">Car</th>
                      <th className="text-left py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.records.map(r => (
                      <tr key={r._id} className="border-b border-gray-700 text-white">
                        <td className="py-2">{getServiceName(r.Service)}</td>
                        <td className="py-2">{r.Car}</td>
                        <td className="py-2">{new Date(r.ServiceDate).toLocaleDateString()}</td>
                      </tr>
                    ))}
                    {report.records.length === 0 && <tr><td colSpan="3" className="text-center py-4 text-gray-500">No services today</td></tr>}
                  </tbody>
                </table>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-2">Payments Per Car</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-400 border-b border-gray-700">
                      <th className="text-left py-2">Car</th>
                      <th className="text-right py-2">Amount</th>
                      <th className="text-left py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.payments.map(p => (
                      <tr key={p._id} className="border-b border-gray-700 text-white">
                        <td className="py-2">{p.Car}</td>
                        <td className="py-2 text-right">{formatPrice(p.AmountPaid)}</td>
                        <td className="py-2">{new Date(p.PaymentDate).toLocaleDateString()}</td>
                      </tr>
                    ))}
                    {report.payments.length === 0 && <tr><td colSpan="3" className="text-center py-4 text-gray-500">No payments today</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">Generate Bill</h2>
          <div className="flex gap-2 mb-4">
            <select value={billCar} onChange={e => setBillCar(e.target.value)} className="flex-1 px-4 py-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:outline-none focus:border-blue-500">
              <option value="">Select Car</option>
              {cars.map(c => <option key={c.PlateNumber} value={c.PlateNumber}>{c.PlateNumber} - {c.Model}</option>)}
            </select>
            <button onClick={generateBill} disabled={!billCar} className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white rounded-lg font-semibold transition">View Bill</button>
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
                  <span>{formatPrice(s.ServicePrice)}</span>
                </div>
              ))}
              <hr className="my-2 border-gray-600" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{formatPrice(bill.totalAmount)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
