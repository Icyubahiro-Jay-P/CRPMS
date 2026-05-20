import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import api from './api/axios';
import Login from './pages/Login';
import Layout from './components/Layout';
import Cars from './pages/Cars';
import ServicesPage from './pages/ServicesPage';
import ServiceRecords from './pages/ServiceRecords';
import Payments from './pages/Payments';
import Reports from './pages/Reports';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me')
      .then(res => setUser(res.data.username))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const handleLogin = (username) => setUser(username);
  const handleLogout = () => setUser(null);

  if (loading) return <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white text-xl">Loading...</div>;

  if (!user) return <Login onLogin={handleLogin} />;

  return (
    <Layout user={user} onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<Navigate to="/cars" />} />
        <Route path="/cars" element={<Cars />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/service-records" element={<ServiceRecords />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="*" element={<Navigate to="/cars" />} />
      </Routes>
    </Layout>
  );
}
