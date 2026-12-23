import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import GuestApp from './pages/GuestApp';
import LegalPage from './pages/LegalPage';
import ToastViewport from './components/ToastViewport';

function App() {
  return (
    <BrowserRouter>
      <ToastViewport />
      <Routes>
        {/* Guest-facing site — no login required */}
        <Route path="/" element={<GuestApp />} />

        {/* Legal pages */}
        <Route path="/privacy" element={<LegalPage initialTab="privacy" />} />
        <Route path="/terms" element={<LegalPage initialTab="terms" />} />

        {/* Catch-all → redirect to guest home */}
        <Route path="*" element={<GuestApp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
