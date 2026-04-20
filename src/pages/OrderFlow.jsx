import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, generateId } from '../db';
import { motion } from 'framer-motion';
import { Flower2, Send } from 'lucide-react';

const OrderFlow = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(null);
  const [formData, setFormData] = useState({
    sender_name: '',
    receiver_name: '',
    message: '',
    package_id: '',
    anonymous_flag: false,
  });
  const [generatedLink, setGeneratedLink] = useState('');

  useEffect(() => {
    const s = db.getSettings();
    setSettings(s);
    if (s.packages && s.packages.length > 0) {
      setFormData(prev => ({ ...prev, package_id: s.packages[0].id }));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const orderId = generateId();
    const order = {
      id: orderId,
      ...formData,
      status: 'created'
    };
    db.saveOrder(order);
    
    // Generate the URL for the receiver
    const url = `${window.location.origin}/reveal/${orderId}`;
    setGeneratedLink(url);
  };

  if (generatedLink) {
    return (
      <motion.div className="page fade-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="glass-card">
          <Flower2 size={48} color="var(--primary)" style={{ margin: '0 auto 1.5rem', display: 'block' }} />
          <h2>Order Created!</h2>
          <p style={{ margin: '1rem 0', color: 'var(--text-light)' }}>
            Your flower has been registered. Send this link to {formData.receiver_name}:
          </p>
          <div style={{ background: 'rgba(255,255,255,0.5)', padding: '15px', borderRadius: '12px', wordBreak: 'break-all', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            <a href={generatedLink} target="_blank" rel="noopener noreferrer">{generatedLink}</a>
          </div>
          <button className="btn" onClick={() => {
            navigator.clipboard.writeText(`Someone sent you a Flower 🌸\nOpen your experience here: ${generatedLink}`);
            alert('Copied to clipboard!');
          }}>
            Copy Message for WhatsApp/IG
          </button>
          <button className="btn btn-secondary" style={{ marginTop: '1rem', width: '100%' }} onClick={() => setGeneratedLink('')}>
            Create Another
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div className="page fade-in" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="glass-card">
        <h2 style={{ marginBottom: '1.5rem' }}>Send a Flower 🌸</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Receiver Name</label>
            <input required type="text" name="receiver_name" value={formData.receiver_name} onChange={handleChange} placeholder="Who is this for?" />
          </div>
          
          {settings?.packages?.length > 0 && (
            <div className="input-group">
              <label>Flower Package</label>
              <select name="package_id" value={formData.package_id} onChange={handleChange} style={{ width: '100%', padding: '14px 18px', borderRadius: '16px', border: '1px solid var(--primary-light)', fontFamily: "'Outfit'" }}>
                {settings.packages.map(pkg => (
                  <option key={pkg.id} value={pkg.id}>{pkg.name} — Rp{pkg.price.toLocaleString('id-ID')}</option>
                ))}
              </select>
            </div>
          )}

          <div className="input-group">
            <label>Sender Name</label>
            <input required={!formData.anonymous_flag} disabled={formData.anonymous_flag} type="text" name="sender_name" value={formData.anonymous_flag ? 'Anonymous' : formData.sender_name} onChange={handleChange} placeholder="Your name" />
          </div>
          <div className="checkbox-group">
            <input type="checkbox" id="anon" name="anonymous_flag" checked={formData.anonymous_flag} onChange={handleChange} />
            <label htmlFor="anon">Send Anonymously</label>
          </div>
          <div className="input-group">
            <label>Message</label>
            <textarea required name="message" value={formData.message} onChange={handleChange} placeholder="Write a thoughtful message..."></textarea>
          </div>
          <button type="submit" className="btn" style={{ width: '100%' }}>
            <Send size={18} /> Prepare Experience
          </button>
        </form>
      </div>
    </motion.div>
  );
};

export default OrderFlow;
