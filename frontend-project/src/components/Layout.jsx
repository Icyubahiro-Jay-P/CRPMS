import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const menuItems = [
  { path: '/cars', label: 'Car', icon: '🚗' },
  { path: '/services', label: 'Services', icon: '🔧' },
  { path: '/service-records', label: 'ServiceRecord', icon: '📋' },
  { path: '/payments', label: 'Payment', icon: '💳' },
  { path: '/reports', label: 'Reports', icon: '📊' },
];

export default function Layout({ children, user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await api.post('/auth/logout');
    onLogout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-900 flex">
      <aside className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
        <div className="p-5 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">CRPMS</h2>
          <p className="text-gray-400 text-sm mt-1">Welcome, {user}</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {menuItems.map(item => (
            <NavLink
              key={item.path} to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
                }`
              }
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full px-4 py-3 text-left text-gray-300 hover:bg-gray-700 rounded-lg transition flex items-center gap-3"
          >
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-auto">
        {children}
      </main>
    </div>
  );
}
