import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import GuestApp from './pages/GuestApp';
import AdminApp from './pages/AdminApp';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Guest-facing site — no login required */}
        <Route path="/" element={<GuestApp />} />

        {/* Admin-only route — requires Supabase Auth login */}
        <Route path="/admin" element={<AdminApp />} />

        {/* Catch-all → redirect to guest home */}
        <Route path="*" element={<GuestApp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
