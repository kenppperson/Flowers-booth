import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../db';
import { motion } from 'framer-motion';
import { Download, Share2 } from 'lucide-react';
import html2canvas from 'html2canvas';

const Memory = () => {
  const { ticketId } = useParams();
  const [memory, setMemory] = useState(null);
  const [order, setOrder] = useState(null);
  const polaroidRef = useRef(null);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const m = db.getMemory(ticketId);
    if (m) {
      setMemory(m);
      const t = db.getTicket(ticketId);
      if (t) {
        setOrder(db.getOrder(t.order_id));
      }
    }
    setSettings(db.getSettings());
  }, [ticketId]);

  if (!memory || !order || !settings) return <div className="page" style={{textAlign: 'center'}}>Loading memory...</div>;

  const handleDownload = async () => {
    if (polaroidRef.current) {
      const canvas = await html2canvas(polaroidRef.current, { scale: 3, backgroundColor: null });
      const image = canvas.toDataURL("image/png");
      const link = document.createElement('a');
      link.href = image;
      link.download = `flower-memory-${order.receiver_name}.png`;
      link.click();
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        // Need file for some platforms, but we can just try to share URL and text for now
        await navigator.share({
          title: 'My Flower Experience',
          text: `A beautiful memory from ${order.anonymous_flag ? 'Someone Special' : order.sender_name} 🌸`,
          url: window.location.href,
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      alert("Sharing not supported on this browser.");
    }
  };

  const dateStr = new Date(memory.timestamp).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });

  return (
    <motion.div className="page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
      <div style={{ maxWidth: '400px', margin: '0 auto', width: '100%' }}>
        <div 
          ref={polaroidRef} 
          className="polaroid"
          style={{ 
            background: settings.frameColor || 'white', 
            color: settings.frameColor === '#1a1a1a' ? '#fff' : '#444',
            display: 'flex',
            flexDirection: settings.photoPlacement === 'top' ? 'column' : 'column',
            justifyContent: 'center',
            minHeight: '400px'
          }}
        >
          <img src={memory.photo_url} alt="Memory" className="polaroid-img" style={{ 
            borderColor: settings.frameColor === '#1a1a1a' ? '#333' : '#f0f0f0',
            order: settings.photoPlacement === 'center' ? 1 : 0 
          }} />
          <div className="polaroid-caption" style={{ 
            order: settings.photoPlacement === 'center' ? 0 : 1,
            marginBottom: settings.photoPlacement === 'center' ? '15px' : '0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '5px 10px'
          }}>
            <p style={{ 
              fontSize: '1.25rem', 
              marginBottom: '15px', 
              color: settings.frameColor === '#1a1a1a' ? '#eee' : '#333', 
              fontFamily: "'Playfair Display', serif", 
              fontStyle: 'italic',
              lineHeight: '1.4',
              textAlign: 'center'
            }}>
              "{order.message.length > 60 ? order.message.substring(0, 60) + '...' : order.message}"
            </p>
            
            <p style={{ 
              color: settings.frameColor === '#1a1a1a' ? '#fff' : 'var(--text-main)', 
              fontWeight: '500', 
              fontSize: '0.9rem',
              letterSpacing: '2px',
              textTransform: 'uppercase',
              marginBottom: '20px'
            }}>
              For {order.receiver_name}
            </p>
            
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              width: '100%',
              paddingTop: '15px', 
              borderTop: `1px solid ${settings.frameColor === '#1a1a1a' ? '#333' : '#eee'}` 
            }}>
              <div style={{ 
                background: settings.frameColor === '#1a1a1a' ? '#333' : 'var(--primary-light)',
                padding: '4px 12px',
                borderRadius: '20px',
                marginBottom: '8px'
              }}>
                <p style={{ 
                  fontSize: '0.75rem', 
                  color: settings.frameColor === '#1a1a1a' ? '#f8c8d8' : 'var(--primary)', 
                  fontWeight: '600', 
                  letterSpacing: '1px',
                  textTransform: 'uppercase'
                }}>
                  Flower Days
                </p>
              </div>
              <p style={{ 
                fontSize: '0.7rem', 
                color: settings.frameColor === '#1a1a1a' ? '#888' : '#aaa', 
                fontFamily: "'Outfit', sans-serif", 
                letterSpacing: '0.5px'
              }}>
                {dateStr}
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', marginTop: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button className="btn" onClick={handleDownload} style={{ width: '100%', background: '#fff', color: 'var(--text-main)' }}>
              <Download size={18} /> Save to Camera Roll
            </button>
            <button className="btn" onClick={handleShare} style={{ width: '100%', background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', color: '#fff' }}>
              <Share2 size={18} /> Share to Story
            </button>
            <button className="btn btn-secondary" onClick={() => window.location.href = '/'} style={{ width: '100%', marginTop: '0.5rem' }}>
              Start a New Experience
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Memory;
