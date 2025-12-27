import { Eye, EyeOff } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { motion } from 'framer-motion';

const EyeStatusIndicator = () => {
  const { eyeTrackingActive, confusionDetected, setEyeTrackingActive } = useApp();

  const getStatusColor = () => {
    if (!eyeTrackingActive) return 'bg-muted';
    if (confusionDetected) return 'bg-warning';
    return 'bg-success';
  };

  const getStatusText = () => {
    if (!eyeTrackingActive) return 'Paused';
    if (confusionDetected) return 'Confusion Detected';
    return 'Tracking Active';
  };

  return (
    <motion.button
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      onClick={() => setEyeTrackingActive(!eyeTrackingActive)}
      className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-full glass-card glass-card-hover cursor-pointer"
    >
      <div className={`w-2.5 h-2.5 rounded-full ${getStatusColor()} ${eyeTrackingActive && !confusionDetected ? 'animate-pulse-slow' : ''} ${confusionDetected ? 'pulse-warning' : ''}`} />
      {eyeTrackingActive ? (
        <Eye className="w-4 h-4 text-foreground" />
      ) : (
        <EyeOff className="w-4 h-4 text-muted-foreground" />
      )}
      <span className="text-sm font-medium text-foreground hidden sm:inline">{getStatusText()}</span>
    </motion.button>
  );
};

export default EyeStatusIndicator;
