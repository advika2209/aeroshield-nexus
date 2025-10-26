import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import '@/App.css';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import VendorNetwork from '@/pages/VendorNetwork';
import PassengerData from '@/pages/PassengerData';
import DefenseCenter from '@/pages/DefenseCenter';
import Reports from '@/pages/Reports';
import ThreatIntel from '@/pages/ThreatIntel';
import Training from '@/pages/Training';
import Messages from '@/pages/Messages';
import { Toaster } from '@/components/ui/sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const axiosInstance = axios.create({
  baseURL: API,
});

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    }
  }, [token]);

  const handleLogin = (token, user) => {
    setToken(token);
    setUser(user);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axiosInstance.defaults.headers.common['Authorization'];
  };

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={!token ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={token ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
          <Route path="/vendors" element={token ? <VendorNetwork user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
          <Route path="/passenger-data" element={token ? <PassengerData user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
          <Route path="/defense" element={token ? <DefenseCenter user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
          <Route path="/reports" element={token ? <Reports user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
          <Route path="/threats" element={token ? <ThreatIntel user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
          <Route path="/training" element={token ? <Training user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
          <Route path="/messages" element={token ? <Messages user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
          <Route path="/" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </div>
  );
}

export default App;