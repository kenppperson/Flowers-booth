import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, generateId } from '../db';
import { motion, AnimatePresence } from 'framer-motion';

const Reveal = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [phase, setPhase] = useState(0); 
  // Phases: 
  // 0: Suspend ("A message is waiting...")
  // 1: Approach ("Someone wrote this for you.")
  // 2: Reveal Start (Line by line)
  // 3: Identity Reveal
  // 4: Closure (Button)

  useEffect(() => {
    const o = db.getOrder(orderId);
    if (o) {
      setOrder(o);
      
      // Timeline control
      setTimeout(() => setPhase(1), 3000); // Wait 3s -> Approach
      setTimeout(() => setPhase(2), 6000); // Wait 3s -> Reveal
    }
  }, [orderId]);

  if (!order) return <div className="page" style={{textAlign: 'center'}}>Loading experience...</div>;

  const handleContinue = () => {
    const ticketId = generateId();
    db.saveTicket({
      ticket_id: ticketId,
      order_id: order.id,
      qr_code: `ticket:${ticketId}`,
      used_flag: false
    });
    navigate(`/ticket/${ticketId}`);
  };

  // Process message into lines for sequential drop
  const lines = order.message.split('\n').filter(l => l.trim() !== '');

  return (
    <div 
      className="page" 
      style={{ 
        alignItems: 'center', 
        justifyContent: 'center',
        background: phase >= 2 ? '#fffafa' : '#fafafa', // visual silence
        transition: 'background 2s ease',
        overflow: 'hidden'
      }}
    >
      {/* Subtle Vignette in Emotional Peak */}
      <motion.div 
        animate={{ opacity: phase >= 2 ? 1 : 0 }}
        transition={{ duration: 3 }}
        style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 150px rgba(0,0,0,0.05)', pointerEvents: 'none' }}
      />

      <AnimatePresence mode="wait">
        {/* Phase 0: SUSPEND MOMENT */}
        {phase === 0 && (
          <motion.div
            key="suspend"
            initial={{ opacity: 0, filter: 'blur(10px)' }}
            animate={{ opacity: 1, filter: 'blur(2px)' }}
            exit={{ opacity: 0, filter: 'blur(10px)' }}
            transition={{ duration: 1.5 }}
            className="heartbeat" // reusing the breathing animation from photobooth
            style={{ textAlign: 'center', color: '#888', letterSpacing: '1px' }}
          >
            <p style={{ fontFamily: "'Outfit', sans-serif" }}>A message is waiting... for you.</p>
          </motion.div>
        )}

        {/* Phase 1: APPROACH */}
        {phase === 1 && (
          <motion.div
            key="approach"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 1.5 }}
            style={{ textAlign: 'center', color: '#666' }}
          >
            <p style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', fontStyle: 'italic' }}>
              Someone wrote this for you.
            </p>
          </motion.div>
        )}

        {/* Phase 2+: REVEAL START & BEYOND */}
        {phase >= 2 && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: phase >= 3 ? 1.02 : 1 }} // Slight zoom-in peak
            transition={{ duration: 3, ease: "easeOut" }}
            style={{ width: '100%', maxWidth: '400px', padding: '2rem 1.5rem', textAlign: 'center' }}
          >
            <div style={{ minHeight: '150px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {lines.map((line, index) => (
                <motion.p
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 1.5, duration: 1.5 }} // Delay 1.5s per line
                  onAnimationComplete={() => {
                    // Trigger identity reveal after last line finishes
                    if (index === lines.length - 1) {
                      setTimeout(() => setPhase(3), 2000);
                    }
                  }}
                  style={{ 
                    fontFamily: "'Playfair Display', serif", 
                    fontSize: '1.4rem', 
                    color: '#333',
                    lineHeight: '1.5'
                  }}
                >
                  {line}
                </motion.p>
              ))}
            </div>

            {/* Phase 3: IDENTITY REVEAL */}
            {phase >= 3 && (
              <motion.p 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                transition={{ duration: 2.5 }}
                onAnimationComplete={() => setTimeout(() => setPhase(4), 2000)}
                style={{ 
                  fontFamily: "'Outfit', sans-serif", 
                  fontStyle: 'italic', 
                  color: '#888', 
                  marginTop: '3rem',
                  fontSize: '1rem'
                }}
              >
                — {order.anonymous_flag ? "Someone who couldn't stay silent" : order.sender_name}
              </motion.p>
            )}

            {/* Phase 4: CLOSURE */}
            {phase >= 4 && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                transition={{ duration: 2 }}
                style={{ marginTop: '4rem' }}
              >
                <button 
                  onClick={handleContinue} 
                  style={{ 
                    background: 'transparent', 
                    border: '1px solid #ddd', 
                    color: '#666', 
                    padding: '12px 30px', 
                    borderRadius: '30px', 
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '0.9rem',
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    transition: 'all 0.5s ease'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.background = 'var(--primary-light)';
                    e.target.style.borderColor = 'var(--primary)';
                    e.target.style.color = 'var(--text-main)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.background = 'transparent';
                    e.target.style.borderColor = '#ddd';
                    e.target.style.color = '#666';
                  }}
                >
                  Hold this moment
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Reveal;
