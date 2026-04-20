import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../db';
import { motion, AnimatePresence } from 'framer-motion';
import { Flower2, Camera } from 'lucide-react';

const BoothScan = () => {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(0); // 0: welcome, 1: camera, 2: countdown, 3: flash/process
  const [countdown, setCountdown] = useState(3);
  const [isFlashing, setIsFlashing] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    // Welcome screen for 2s
    const t = setTimeout(() => {
      setStep(1);
      startCamera();
    }, 2000);
    return () => clearTimeout(t);
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      alert("Could not access camera. Please allow permissions.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  const startPhotobooth = () => {
    setStep(2);
    setCountdown(3);
    
    // Countdown logic
    let counter = 3;
    const interval = setInterval(() => {
      counter -= 1;
      if (counter > 0) {
        setCountdown(counter);
      } else {
        clearInterval(interval);
        takePhoto();
      }
    }, 1000);
  };

  const takePhoto = () => {
    setIsFlashing(true);
    setStep(3); // Processing state
    
    setTimeout(() => setIsFlashing(false), 800);

    // Capture from video to canvas
    const canvas = document.createElement('canvas');
    if (videoRef.current) {
      const vWidth = videoRef.current.videoWidth;
      const vHeight = videoRef.current.videoHeight;
      const size = Math.min(vWidth, vHeight);
      
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      
      // Calculate crop from center
      const startX = (vWidth - size) / 2;
      const startY = (vHeight - size) / 2;
      
      ctx.drawImage(videoRef.current, startX, startY, size, size, 0, 0, size, size);
      const photoDataUrl = canvas.toDataURL('image/jpeg', 0.9);
      
      stopCamera();
      
      // Save memory and navigate
      db.saveMemory({
        ticket_id: ticketId,
        photo_url: photoDataUrl,
        timestamp: new Date().toISOString()
      });
      db.updateTicket(ticketId, { used_flag: true });
      
      // Simulate processing time for effect
      setTimeout(() => {
        navigate(`/memory/${ticketId}`);
      }, 2500);
    }
  };

  // Cleanup camera on unmount
  useEffect(() => {
    return () => stopCamera();
  }, []);

  return (
    <div className="page" style={{ padding: 0, justifyContent: 'center', background: step > 0 ? '#000' : 'transparent', height: '100vh', overflow: 'hidden' }}>
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="welcome" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.2 }} className="glass-card" style={{ textAlign: 'center', margin: '0 1.5rem' }}>
            <Flower2 size={60} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
            <h2>Welcome to your moment.</h2>
            <p style={{ color: '#666', marginTop: '1rem' }}>Ticket Confirmed.</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Photobooth UI */}
      {(step === 1 || step === 2 || step === 3) && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`photobooth-container ${isFlashing ? 'shake' : ''}`} style={{ position: 'relative', width: '100%', height: '100%' }}>
          
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />

          {/* Vignette & Guide overlay */}
          <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 100px rgba(0,0,0,0.5)', pointerEvents: 'none' }}></div>
          
          <div style={{ position: 'absolute', top: '10%', left: '0', right: '0', textAlign: 'center', color: 'white', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
            <p style={{ fontSize: '1.2rem', fontFamily: "'Playfair Display', serif", letterSpacing: '2px' }}>POSITION YOURSELF</p>
            <div style={{ width: '250px', height: '350px', border: '2px dashed rgba(255,255,255,0.4)', borderRadius: '20px', margin: '2rem auto 0' }}></div>
          </div>

          {/* Flash Overlay */}
          <div className={`flash-overlay ${isFlashing ? 'flash-trigger' : ''}`}></div>

          {step === 1 && (
            <div style={{ position: 'absolute', bottom: '10%', left: '0', right: '0', textAlign: 'center' }}>
              <button 
                onClick={startPhotobooth}
                style={{ 
                  background: 'rgba(255,255,255,0.9)', color: '#000', border: 'none', 
                  padding: '16px 40px', borderRadius: '30px', fontSize: '1.2rem', 
                  fontFamily: "'Outfit', sans-serif", fontWeight: '600', cursor: 'pointer',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
                }}>
                Capture Moment
              </button>
            </div>
          )}

          {step === 2 && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AnimatePresence mode="wait">
                <motion.div 
                  key={countdown}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.5 }}
                  transition={{ duration: 0.4 }}
                  className="heartbeat"
                  style={{ fontSize: '8rem', color: 'white', fontWeight: 'bold', textShadow: '0 0 30px rgba(0,0,0,0.5)' }}
                >
                  {countdown}
                </motion.div>
              </AnimatePresence>
            </div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', color: 'white' }}>
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}>
                <Flower2 size={50} color="#f8c8d8" />
              </motion.div>
              <h2 style={{ marginTop: '2rem', fontFamily: "'Playfair Display', serif" }}>Creating your memory card...</h2>
            </motion.div>
          )}

        </motion.div>
      )}
    </div>
  );
};

export default BoothScan;
