import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Check } from 'lucide-react';

const CalibrationPage = () => {
  const navigate = useNavigate();
  const [currentDot, setCurrentDot] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [completed, setCompleted] = useState(false);

  const dotPositions = [
    { x: '10%', y: '10%' },
    { x: '50%', y: '10%' },
    { x: '90%', y: '10%' },
    { x: '10%', y: '50%' },
    { x: '50%', y: '50%' },
    { x: '90%', y: '50%' },
    { x: '10%', y: '90%' },
    { x: '50%', y: '90%' },
    { x: '90%', y: '90%' },
  ];

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    if (currentDot < 9) {
      const timer = setTimeout(() => {
        setCurrentDot(prev => prev + 1);
      }, 800);
      return () => clearTimeout(timer);
    } else if (currentDot === 9 && !completed) {
      setCompleted(true);
      setTimeout(() => {
        navigate('/checkout');
      }, 1500);
    }
  }, [currentDot, navigate, completed]);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Simulated Gaze Dot (follows mouse) */}
      <motion.div
        className="fixed w-6 h-6 rounded-full gradient-primary opacity-50 pointer-events-none z-50"
        animate={{
          x: mousePosition.x - 12,
          y: mousePosition.y - 12,
        }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />

      {/* Instructions */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 text-center z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl px-8 py-4"
        >
          <div className="flex items-center gap-3 mb-2">
            <Eye className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-bold text-foreground">Eye Calibration</h1>
          </div>
          <p className="text-muted-foreground">Follow the dots with your eyes</p>
        </motion.div>
      </div>

      {/* Progress Indicator */}
      <div className="absolute top-32 left-1/2 -translate-x-1/2 z-10">
        <div className="flex items-center gap-2">
          {Array.from({ length: 9 }).map((_, i) => (
            <motion.div
              key={i}
              className={`w-3 h-3 rounded-full ${
                i < currentDot ? 'bg-success' : i === currentDot ? 'bg-primary' : 'bg-muted'
              }`}
              animate={i === currentDot ? { scale: [1, 1.2, 1] } : {}}
              transition={{ repeat: Infinity, duration: 0.5 }}
            />
          ))}
        </div>
        <p className="text-center text-sm text-muted-foreground mt-2">
          {currentDot}/9
        </p>
      </div>

      {/* Calibration Dots */}
      <AnimatePresence mode="wait">
        {currentDot < 9 && (
          <motion.div
            key={currentDot}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute"
            style={{
              left: dotPositions[currentDot].x,
              top: dotPositions[currentDot].y,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ repeat: Infinity, duration: 0.8 }}
              className="w-8 h-8 rounded-full gradient-primary glow flex items-center justify-center"
            >
              <div className="w-3 h-3 rounded-full bg-primary-foreground" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completion Animation */}
      <AnimatePresence>
        {completed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-20"
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
                className="w-20 h-20 rounded-full bg-success flex items-center justify-center mx-auto mb-6"
              >
                <Check className="w-10 h-10 text-success-foreground" />
              </motion.div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Calibration Complete!</h2>
              <p className="text-muted-foreground">Proceeding to checkout...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CalibrationPage;
