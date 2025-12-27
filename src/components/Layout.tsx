import { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import EyeStatusIndicator from './EyeStatusIndicator';
import PrivacyBadge from './PrivacyBadge';
import { useApp } from '@/contexts/AppContext';

interface LayoutProps {
  children: ReactNode;
  showIndicators?: boolean;
}

const Layout = ({ children, showIndicators = true }: LayoutProps) => {
  const { userRole } = useApp();

  return (
    <div className="min-h-screen bg-background">
      <AnimatePresence mode="wait">
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.main>
      </AnimatePresence>
      {showIndicators && userRole && (
        <>
          <EyeStatusIndicator />
          <PrivacyBadge />
        </>
      )}
    </div>
  );
};

export default Layout;
