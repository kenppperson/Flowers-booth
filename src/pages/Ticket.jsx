import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../db';
import { QRCodeSVG } from 'qrcode.react';
import { motion } from 'framer-motion';
import { Ticket as TicketIcon } from 'lucide-react';

const Ticket = () => {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const t = db.getTicket(ticketId);
    if (t) {
      if (t.used_flag) {
        navigate(`/memory/${ticketId}`);
        return;
      }
      setTicket(t);
      setOrder(db.getOrder(t.order_id));
    }
  }, [ticketId, navigate]);

  if (!ticket || !order) return <div className="page" style={{textAlign: 'center'}}>Loading ticket...</div>;

  return (
    <motion.div className="page" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
      <div className="ticket" style={{ margin: '0 auto', maxWidth: '340px' }}>
        <h3 style={{ fontSize: '1.5rem', color: 'var(--primary)' }}>Flower Experience</h3>
        <p style={{ color: '#888', fontSize: '0.9rem', marginTop: '5px' }}>Official Pass</p>
        
        <div className="ticket-divider ticket-cutout"></div>
        
        <div style={{ padding: '1rem 0' }}>
          <p style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#999', letterSpacing: '1px' }}>Admit One</p>
          <h2 style={{ fontSize: '1.8rem', margin: '0.5rem 0' }}>{order.receiver_name}</h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>This is your Flower Experience Ticket. Show this at the booth to complete your moment.</p>
        </div>

        <div style={{ background: '#f9f9f9', padding: '1.5rem', borderRadius: '12px', margin: '1rem 0', display: 'flex', justifyContent: 'center' }}>
          <QRCodeSVG 
            value={`${window.location.origin}/booth-scan/${ticket.ticket_id}`} 
            size={180} 
            bgColor="#f9f9f9" 
            fgColor="#4a4a4a" 
          />
        </div>
        
        <p style={{ fontSize: '0.8rem', color: '#aaa', fontFamily: 'monospace' }}>ID: {ticket.ticket_id.toUpperCase()}</p>
      </div>

      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button className="btn" onClick={() => navigate(`/booth-invite/${ticketId}`)}>
          <TicketIcon size={18} /> View Location
        </button>
      </div>
    </motion.div>
  );
};

export default Ticket;
