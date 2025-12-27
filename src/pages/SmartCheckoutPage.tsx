import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, HelpCircle, Lock, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { useApp } from '@/contexts/AppContext';
import { ClarityAssistant } from '@/components/ClarityAssistant';
import { CalibrationModal } from '@/components/CalibrationModal';
import { useConfusionTracker } from '@/hooks/useConfusionTracker';

interface ConfusionZone {
  id: string;
  hoverTime: number;
  isConfused: boolean;
}

const SmartCheckoutPage = () => {
  const navigate = useNavigate();
  const { cart, cartTotal, setConfusionDetected, clearCart } = useApp();

  const [isAppBlurred, setIsAppBlurred] = useState(true);

  // Gaze Tracking Integration
  const { handleCalibrationComplete, handleBotDetected, videoRef } = useConfusionTracker({
    targets: [
      { id: 'pricing-policy-zone', contextId: 'pricing-policy' },
      { id: 'total-section', contextId: 'total' }
    ],
    onConfusion: (contextId, reason) => {
      console.log("Confusion detected:", contextId, reason);
      setActiveTooltip(contextId);
      setShowHelpChat(true);
      // Auto-expand tax and fee when pricing/policy confusion detected
      if (contextId === 'pricing-policy') {
        setTaxExpanded(true);
        setFeeExpanded(true);
      }
    }
  });

  const onCalibrateDone = () => {
    setIsAppBlurred(false);
    handleCalibrationComplete();
  };

  const onBotFlagged = (reason: string) => {
    alert("Bot Detected: " + reason);
  };

  const [taxExpanded, setTaxExpanded] = useState(false);
  const [feeExpanded, setFeeExpanded] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showHelpChat, setShowHelpChat] = useState(false);
  const [confusionZones, setConfusionZones] = useState<Record<string, ConfusionZone>>({
    'pricing-policy': { id: 'pricing-policy', hoverTime: 0, isConfused: false },
    total: { id: 'total', hoverTime: 0, isConfused: false },
    pay: { id: 'pay', hoverTime: 0, isConfused: false },
  });
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const hoverTimers = useRef<Record<string, NodeJS.Timeout>>({});

  const tax = cartTotal * 0.08;
  const platformFee = 2.99;
  const total = cartTotal + tax + platformFee;

  const handleZoneEnter = (zoneId: string) => {
    hoverTimers.current[zoneId] = setTimeout(() => {
      setConfusionZones(prev => ({
        ...prev,
        [zoneId]: { ...prev[zoneId], isConfused: true },
      }));
      setConfusionDetected(true);
      setActiveTooltip(zoneId);

      // Auto-expand combined pricing policy
      if (zoneId === 'pricing-policy') {
        setTaxExpanded(true);
        setFeeExpanded(true);
      }
    }, 4000);
  };

  const handleZoneLeave = (zoneId: string) => {
    if (hoverTimers.current[zoneId]) {
      clearTimeout(hoverTimers.current[zoneId]);
    }
  };

  useEffect(() => {
    const hasConfusion = Object.values(confusionZones).some(z => z.isConfused);
    if (hasConfusion) {
      const timer = setTimeout(() => {
        setShowHelpChat(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [confusionZones]);

  const handlePayment = () => {
    clearCart();
    setConfusionDetected(false);
    navigate('/success');
  };

  const getZoneClasses = (zoneId: string) => {
    const zone = confusionZones[zoneId];
    if (zone?.isConfused) {
      return 'border-2 border-warning rounded-lg pulse-warning';
    }
    return 'border-2 border-transparent';
  };

  return (
    <>
      {/* Hidden Video for MediaPipe */}
      <video ref={videoRef} style={{ display: 'none' }} />

      {isAppBlurred && (
        <CalibrationModal
          onComplete={onCalibrateDone}
          onBotDetected={onBotFlagged}
        />
      )}

      <div className={`min-h-screen bg-background py-8 px-4 pb-24 transition-all duration-500 ${isAppBlurred ? 'blur-md pointer-events-none' : ''}`}>
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-3xl font-bold text-foreground mb-2">Secure Checkout</h1>
            <p className="text-muted-foreground">Complete your purchase securely</p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Order Summary - Left Side */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-foreground mb-6">Order Summary</h2>

              {/* Cart Items */}
              <div className="space-y-4 mb-6">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground text-sm">{item.name}</h3>
                      <p className="text-muted-foreground text-sm">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-foreground font-medium">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="h-px bg-border mb-4" />

              {/* Pricing Breakdown */}
              <div className="space-y-3">
                <div className="flex justify-between text-foreground">
                  <span>Subtotal</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>

                {/* Combined Pricing & Policy Zone (Subtotal, Tax, Platform Fee) */}
                <div
                  id="pricing-policy-zone"
                  className={`transition-all duration-300 p-2 -mx-2 ${getZoneClasses('pricing-policy')}`}
                  onMouseEnter={() => handleZoneEnter('pricing-policy')}
                  onMouseLeave={() => handleZoneLeave('pricing-policy')}
                >
                  <div className="w-full">
                    <div className="w-full flex items-center justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>

                    <button
                      onClick={() => setTaxExpanded(!taxExpanded)}
                      className="w-full mt-2 flex items-center justify-between text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        Tax (8%)
                        {confusionZones['pricing-policy'].isConfused && (
                          <HelpCircle className="w-4 h-4 text-warning" />
                        )}
                      </span>
                      <span className="flex items-center gap-2">
                        ${tax.toFixed(2)}
                        {taxExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </button>
                    <AnimatePresence>
                      {taxExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <p className="text-sm text-muted-foreground mt-2 p-2 bg-secondary/50 rounded-lg">
                            Sales tax calculated based on your shipping address. This is a standard state tax rate.
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <button
                      onClick={() => setFeeExpanded(!feeExpanded)}
                      className="w-full mt-2 flex items-center justify-between text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        Platform Fee
                        {confusionZones['pricing-policy'].isConfused && (
                          <HelpCircle className="w-4 h-4 text-warning" />
                        )}
                      </span>
                      <span className="flex items-center gap-2">
                        ${platformFee.toFixed(2)}
                        {feeExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </button>
                    <AnimatePresence>
                      {feeExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <p className="text-sm text-muted-foreground mt-2 p-2 bg-secondary/50 rounded-lg">
                            A small fee that covers secure payment processing, fraud protection, and 24/7 customer support.
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {activeTooltip === 'pricing-policy' && confusionZones['pricing-policy'].isConfused && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2 p-3 bg-warning/10 border border-warning/20 rounded-lg text-sm text-foreground"
                      >
                        💡 Questions about subtotal, tax, or platform fee? Tap the chat for details.
                      </motion.div>
                    )}
                  </div>
                </div>

                <div className="h-px bg-border" />

                {/* Total Zone */}
                <div
                  id="total-section"
                  className={`transition-all duration-300 p-2 -mx-2 ${getZoneClasses('total')}`}
                  onMouseEnter={() => handleZoneEnter('total')}
                  onMouseLeave={() => handleZoneLeave('total')}
                >
                  <div className="flex justify-between text-xl font-bold text-foreground">
                    <span>Total</span>
                    <span className="text-gradient">${total.toFixed(2)}</span>
                  </div>
                  {confusionZones.total.isConfused && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-2 p-3 bg-warning/10 border border-warning/20 rounded-lg text-sm text-foreground"
                    >
                      💡 This is your final amount including all taxes and fees. No hidden charges!
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Payment Form - Right Side */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                <Lock className="w-5 h-5 text-success" />
                Payment Details
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Card Number</label>
                  <Input
                    placeholder="1234 5678 9012 3456"
                    className="h-12 bg-secondary/50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Expiry</label>
                    <Input
                      placeholder="MM/YY"
                      className="h-12 bg-secondary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">CVV</label>
                    <Input
                      placeholder="123"
                      className="h-12 bg-secondary/50"
                    />
                  </div>
                </div>

                {/* Terms (no individual tracking) */}
                <div className="transition-all duration-300 p-3 -mx-1">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="terms"
                      checked={termsAccepted}
                      onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                    />
                    <label htmlFor="terms" className="text-sm text-muted-foreground cursor-pointer">
                      I agree to the Terms & Conditions and Privacy Policy
                    </label>
                  </div>
                  {activeTooltip === 'pricing-policy' && confusionZones['pricing-policy'].isConfused && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-2 p-3 bg-warning/10 border border-warning/20 rounded-lg text-sm text-foreground"
                    >
                      💡 This ensures your purchase is protected by our guarantee.
                    </motion.div>
                  )}
                </div>

                {/* Pay Button Zone */}
                <div
                  className={`transition-all duration-300 ${getZoneClasses('pay')}`}
                  onMouseEnter={() => handleZoneEnter('pay')}
                  onMouseLeave={() => handleZoneLeave('pay')}
                >
                  <Button
                    onClick={handlePayment}
                    disabled={!termsAccepted}
                    className="w-full h-14 gradient-primary text-primary-foreground font-semibold text-lg rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    Pay ${total.toFixed(2)}
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  Your payment is secured with 256-bit encryption
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Persistent Chat Toggle Button */}
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowHelpChat(true)}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full gradient-primary shadow-lg flex items-center justify-center text-primary-foreground hover:shadow-xl transition-shadow"
        >
          <MessageCircle className="w-8 h-8" />
        </motion.button>

        <AnimatePresence>
          {showHelpChat && (
            <ClarityAssistant
              isOpen={showHelpChat}
              onClose={() => setShowHelpChat(false)}
              activeContext={activeTooltip}
            />
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default SmartCheckoutPage;
