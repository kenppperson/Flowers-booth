import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import OrderFlow from './pages/OrderFlow';
import Reveal from './pages/Reveal';
import Ticket from './pages/Ticket';
import BoothInvite from './pages/BoothInvite';
import BoothScan from './pages/BoothScan';
import Memory from './pages/Memory';
import AdminDashboard from './pages/AdminDashboard';
import FlowerBackground from './components/FlowerBackground';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <FlowerBackground />
        <Routes>
          <Route path="/" element={<OrderFlow />} />
          <Route path="/reveal/:orderId" element={<Reveal />} />
          <Route path="/ticket/:ticketId" element={<Ticket />} />
          <Route path="/booth-invite/:ticketId" element={<BoothInvite />} />
          <Route path="/booth-scan/:ticketId" element={<BoothScan />} />
          <Route path="/memory/:ticketId" element={<Memory />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
