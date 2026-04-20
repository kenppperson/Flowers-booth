import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../db';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Search, Camera, Settings, ListPlus, Trash2 } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('tickets'); // 'tickets' | 'settings'
  const [tickets, setTickets] = useState([]);
  const [orders, setOrders] = useState([]);
  const [manualId, setManualId] = useState('');
  
  // Settings state
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    // Refresh data every few seconds to keep admin dashboard live
    const fetchData = () => {
      setTickets(db.getTickets());
      setOrders(db.getOrders());
    };
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setSettings(db.getSettings());
  }, []);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualId.trim()) {
      navigate(`/booth-scan/${manualId.trim().toLowerCase()}`);
    }
  };

  const getReceiverName = (orderId) => {
    const order = orders.find(o => o.id === orderId);
    return order ? order.receiver_name : 'Unknown';
  };

  const saveSettings = (newSettings) => {
    setSettings(newSettings);
    db.saveSettings(newSettings);
  };

  const addPackage = () => {
    const newPkgs = [...settings.packages, { id: Date.now(), name: 'New Package', price: 0 }];
    saveSettings({ ...settings, packages: newPkgs });
  };

  const updatePackage = (id, field, value) => {
    const newPkgs = settings.packages.map(p => p.id === id ? { ...p, [field]: value } : p);
    saveSettings({ ...settings, packages: newPkgs });
  };

  const removePackage = (id) => {
    const newPkgs = settings.packages.filter(p => p.id !== id);
    saveSettings({ ...settings, packages: newPkgs });
  };

  if (!settings) return null;

  return (
    <motion.div className="page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto', width: '100%', textAlign: 'left', padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={28} color="var(--primary)" />
            <h2 style={{ margin: 0 }}>Admin Panel</h2>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '2rem' }}>
          <button 
            onClick={() => setActiveTab('tickets')}
            style={{ flex: 1, padding: '10px', borderRadius: '12px', border: 'none', background: activeTab === 'tickets' ? 'var(--primary)' : '#eee', color: activeTab === 'tickets' ? 'white' : '#666', fontWeight: '600', cursor: 'pointer' }}
          >
            Scanner & Tickets
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            style={{ flex: 1, padding: '10px', borderRadius: '12px', border: 'none', background: activeTab === 'settings' ? 'var(--primary)' : '#eee', color: activeTab === 'settings' ? 'white' : '#666', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <Settings size={16} /> Booth Settings
          </button>
        </div>

        {activeTab === 'tickets' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ background: 'rgba(255,255,255,0.6)', padding: '1.5rem', borderRadius: '16px', marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Manual Scanner</h3>
              <form onSubmit={handleManualSubmit} style={{ display: 'flex', gap: '10px' }}>
                <div className="input-group" style={{ margin: 0, flex: 1 }}>
                  <input 
                    type="text" 
                    placeholder="Enter Ticket ID" 
                    value={manualId}
                    onChange={(e) => setManualId(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn" style={{ padding: '0 20px' }}>
                  <Search size={18} />
                </button>
              </form>
            </div>

            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Recent Tickets</h3>
            {tickets.length === 0 ? (
              <p style={{ color: '#888', textAlign: 'center', padding: '2rem 0' }}>No tickets generated yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '400px', overflowY: 'auto', paddingRight: '5px' }}>
                {tickets.slice().reverse().map(ticket => (
                  <div key={ticket.ticket_id} style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    padding: '1rem', 
                    background: '#fff', 
                    borderRadius: '12px',
                    borderLeft: `4px solid ${ticket.used_flag ? '#ddd' : 'var(--primary)'}`
                  }}>
                    <div>
                      <p style={{ fontWeight: '600' }}>{getReceiverName(ticket.order_id)}</p>
                      <p style={{ fontSize: '0.8rem', color: '#888', fontFamily: 'monospace' }}>ID: {ticket.ticket_id}</p>
                    </div>
                    <div>
                      {ticket.used_flag ? (
                        <span style={{ fontSize: '0.8rem', color: '#888', background: '#f0f0f0', padding: '4px 10px', borderRadius: '20px' }}>
                          Completed
                        </span>
                      ) : (
                        <button 
                          className="btn" 
                          style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                          onClick={() => navigate(`/booth-scan/${ticket.ticket_id}`)}
                        >
                          <Camera size={16} /> Process
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Location Settings */}
            <div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>Booth Details</h3>
              <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '1rem' }}>Displayed to receivers when they check their ticket.</p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="input-group" style={{ margin: 0 }}>
                  <label>Location</label>
                  <input 
                    type="text" 
                    value={settings.location || ''} 
                    onChange={(e) => saveSettings({...settings, location: e.target.value})}
                  />
                </div>
                <div className="input-group" style={{ margin: 0 }}>
                  <label>Date</label>
                  <input 
                    type="text" 
                    value={settings.date || ''} 
                    onChange={(e) => saveSettings({...settings, date: e.target.value})}
                  />
                </div>
              </div>
            </div>

            {/* Frame Settings */}
            <div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>Memory Frame Settings</h3>
              <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '1rem' }}>Customize how the digital Polaroid looks.</p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="input-group" style={{ margin: 0 }}>
                  <label>Frame Color</label>
                  <select 
                    value={settings.frameColor}
                    onChange={(e) => saveSettings({...settings, frameColor: e.target.value})}
                    style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid var(--primary-light)', fontFamily: "'Outfit'" }}
                  >
                    <option value="white">Classic White</option>
                    <option value="#fce4ec">Soft Pink</option>
                    <option value="#1a1a1a">Dark Mode</option>
                    <option value="#f5f5dc">Vintage Beige</option>
                  </select>
                </div>
                
                <div className="input-group" style={{ margin: 0 }}>
                  <label>Photo Placement</label>
                  <select 
                    value={settings.photoPlacement || 'center'}
                    onChange={(e) => saveSettings({...settings, photoPlacement: e.target.value})}
                    style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid var(--primary-light)', fontFamily: "'Outfit'" }}
                  >
                    <option value="center">Centered</option>
                    <option value="top">Top Aligned</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Package Settings */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', color: 'var(--primary)' }}>Flower Packages</h3>
                  <p style={{ fontSize: '0.85rem', color: '#666' }}>Manage prices and options for senders.</p>
                </div>
                <button onClick={addPackage} style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600' }}>
                  <ListPlus size={18} /> Add
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {settings.packages.map(pkg => (
                  <div key={pkg.id} style={{ display: 'flex', gap: '10px', background: 'rgba(255,255,255,0.6)', padding: '10px', borderRadius: '12px', alignItems: 'center' }}>
                    <input 
                      type="text" 
                      value={pkg.name} 
                      onChange={(e) => updatePackage(pkg.id, 'name', e.target.value)}
                      style={{ flex: 2, padding: '8px', borderRadius: '8px', border: '1px solid #ddd' }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', flex: 1, background: '#fff', borderRadius: '8px', border: '1px solid #ddd', padding: '0 8px' }}>
                      <span style={{ fontSize: '0.9rem', color: '#666' }}>Rp</span>
                      <input 
                        type="number" 
                        value={pkg.price} 
                        onChange={(e) => updatePackage(pkg.id, 'price', parseInt(e.target.value))}
                        style={{ width: '100%', padding: '8px', border: 'none', background: 'transparent', outline: 'none' }}
                      />
                    </div>
                    <button onClick={() => removePackage(pkg.id)} style={{ background: '#ffeeee', color: '#ff4444', border: 'none', padding: '8px', borderRadius: '8px', cursor: 'pointer' }}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
