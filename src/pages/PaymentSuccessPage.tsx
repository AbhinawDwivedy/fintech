import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Home, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';

const PaymentSuccessPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const completeSession = async () => {
      const sessionId = localStorage.getItem('clarity_session_id');
      if (sessionId && import.meta.env.VITE_SUPABASE_URL !== "https://YOUR_PROJECT_ID.supabase.co") {
        await supabase
          .from('sessions')
          .update({ status: 'completed', total_confusion_time: 0 }) // confusion time logic could be more complex
          .eq('id', sessionId);

        // Should we clear the session ID? 
        // Maybe keep it for reference or clear it to start new one next time.
        localStorage.removeItem('clarity_session_id');
      }
    };
    completeSession();
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2, stiffness: 200 }}
          className="w-24 h-24 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <CheckCircle className="w-16 h-16 text-success" />
          </motion.div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl font-bold text-foreground mb-4"
        >
          Payment Successful!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-muted-foreground mb-8"
        >
          Thank you for your purchase. Your order has been confirmed and will be shipped shortly.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card rounded-2xl p-6 mb-8"
        >
          <div className="flex items-center justify-center gap-4 mb-4">
            <Package className="w-8 h-8 text-primary" />
            <div className="text-left">
              <p className="text-sm text-muted-foreground">Order Number</p>
              <p className="font-bold text-foreground">#CG-{Date.now().toString().slice(-8)}</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            A confirmation email has been sent to your inbox.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Button
            onClick={() => navigate('/home')}
            className="gradient-primary text-primary-foreground font-semibold rounded-xl px-8 py-6 hover:opacity-90 transition-opacity"
          >
            <Home className="w-5 h-5 mr-2" />
            Return to Home
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default PaymentSuccessPage;
