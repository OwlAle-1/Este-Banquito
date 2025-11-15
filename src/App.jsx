import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from './components/landing/login/login.jsx';
import Register from "./components/landing/register/register.jsx";
import Dashboard from "./components/landing/dashboard/dashboard.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />   {/* ⬅ Login como página principal */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}
