import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, Shield, Check, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

const UserConsentPage = () => {
  const navigate = useNavigate();
  const [consented, setConsented] = useState(false);

  const handleStartShopping = () => {
    if (consented) {
      navigate('/shop');
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl"
      >
        <div className="glass-card rounded-3xl p-8 md:p-12">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-6 glow">
              <Camera className="w-10 h-10 text-primary-foreground" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              Enable Eye Tracking
            </h1>
            <p className="text-muted-foreground">
              We need camera access to provide clarity assistance during checkout
            </p>
          </div>

          {/* Privacy Info */}
          <div className="space-y-4 mb-8">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-secondary/50">
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 text-success" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">100% Private</h3>
                <p className="text-sm text-muted-foreground">
                  Your camera is used only to detect gaze direction. No images or videos are stored or transmitted.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-secondary/50">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Eye className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Local Processing</h3>
                <p className="text-sm text-muted-foreground">
                  All eye tracking analysis happens directly in your browser, never on external servers.
                </p>
              </div>
            </div>
          </div>

          {/* Consent Checkbox */}
          <div className="flex items-start gap-3 p-4 rounded-xl border border-border mb-6">
            <Checkbox
              id="consent"
              checked={consented}
              onCheckedChange={(checked) => setConsented(checked === true)}
              className="mt-0.5"
            />
            <label htmlFor="consent" className="text-sm text-foreground cursor-pointer">
              I consent to eye tracking for clarity assistance during my checkout experience. 
              I understand that no images or video data will be stored.
            </label>
          </div>

          {/* CTA Button */}
          <Button
            onClick={handleStartShopping}
            disabled={!consented}
            className="w-full h-14 gradient-primary text-primary-foreground font-semibold text-lg rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <Check className="w-5 h-5 mr-2" />
            Start Shopping
          </Button>

          <p className="text-xs text-muted-foreground text-center mt-4">
            You can disable eye tracking at any time using the toggle in the top right corner.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default UserConsentPage;
