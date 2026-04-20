import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../db';
import { motion } from 'framer-motion';
import { MapPin, Clock, CalendarHeart } from 'lucide-react';

const BoothInvite = () => {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    setSettings(db.getSettings());
  }, []);

  if (!settings) return null;

  return (
    <motion.div className="page" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="glass-card">
        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
          <MapPin size={30} color="var(--primary)" />
        </div>
        
        <h2 style={{ marginBottom: '1rem' }}>Your Moment Awaits</h2>
        <p style={{ color: '#666', marginBottom: '2rem' }}>
          Visit our physical booth to claim your flower and complete the experience.
        </p>

        <div style={{ background: 'rgba(255,255,255,0.6)', borderRadius: '16px', padding: '1.5rem', textAlign: 'left', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
            <MapPin size={20} color="var(--primary)" />
            <div>
              <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>Location</p>
              <p style={{ color: '#666', fontSize: '0.9rem' }}>{settings.location}</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
            <CalendarHeart size={20} color="var(--primary)" />
            <div>
              <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>Date</p>
              <p style={{ color: '#666', fontSize: '0.9rem' }}>{settings.date || 'Friday, October 20'}</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Clock size={20} color="var(--primary)" />
            <div>
              <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>Time Window</p>
              <p style={{ color: '#666', fontSize: '0.9rem' }}>10:00 AM — 2:00 PM</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button className="btn" onClick={() => navigate(`/ticket/${ticketId}`)}>
            I will come 🌸
          </button>
          <button className="btn btn-secondary">
            Maybe later
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default BoothInvite;
