import { Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const PrivacyBadge = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-full glass-card"
    >
      <Shield className="w-4 h-4 text-success" />
      <span className="text-xs text-muted-foreground">
        All processing happens locally on your device
      </span>
    </motion.div>
  );
};

export default PrivacyBadge;
