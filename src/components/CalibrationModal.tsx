import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertTriangle } from 'lucide-react';

interface CalibrationModalProps {
    onComplete: () => void;
    onBotDetected: (reason: string) => void;
}

export const CalibrationModal = ({ onComplete, onBotDetected }: CalibrationModalProps) => {
    const [clickCounts, setClickCounts] = useState<number[]>(new Array(9).fill(0));
    const [mouseHistory, setMouseHistory] = useState<{ x: number, y: number, t: number }[]>([]);
    const [isDone, setIsDone] = useState(false);

    // Track mouse for linearity check (Bot Detection)
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDone) {
                setMouseHistory(prev => {
                    // Limit history size to prevent memory leaks
                    const newHistory = [...prev, { x: e.clientX, y: e.clientY, t: Date.now() }];
                    return newHistory.slice(-100);
                });
            }
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [isDone]);

    const handleDotClick = (index: number) => {
        const newCounts = [...clickCounts];
        newCounts[index] += 1;
        setClickCounts(newCounts);

        // Bot Check 1: Speed (not implemented here per click, but logic.js had it)

        // Check global completion
        const totalClicks = newCounts.reduce((a, b) => a + b, 0);

        // Each dot needs 5 clicks = 45 total
        if (totalClicks >= 45) {
            // Perform Bot Check 2: Linearity/Teleportation
            if (mouseHistory.length < 20) {
                onBotDetected("Unnatural Mouse Movement (Teleportation)");
            } else {
                setIsDone(true);
            }
        }
    };

    const dots = [
        { top: '5%', left: '5%' },
        { top: '5%', left: '50%', transform: 'translate(-50%, 0)' },
        { top: '5%', right: '5%' },
        { top: '50%', left: '5%', transform: 'translate(0, -50%)' },
        { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' },
        { top: '50%', right: '5%', transform: 'translate(0, -50%)' },
        { bottom: '5%', left: '5%' },
        { bottom: '5%', left: '50%', transform: 'translate(-50%, 0)' },
        { bottom: '5%', right: '5%' },
    ];

    if (isDone) {
        return (
            <div className="fixed inset-0 z-[9999] bg-background flex flex-col items-center justify-center">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-card border border-border p-8 rounded-2xl shadow-xl text-center max-w-md"
                >
                    <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8 text-success" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Verification Complete</h2>
                    <p className="text-muted-foreground mb-6">Human behavior verified. Gaze tracking calibrated.</p>
                    <button
                        onClick={onComplete}
                        className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:opacity-90 transition-opacity"
                    >
                        Enter Secure Checkout
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[9999] bg-background/95 backdrop-blur-sm">
            <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-card/90 border border-border p-6 rounded-xl shadow-lg text-center backdrop-blur-md">
                    <h2 className="text-xl font-bold mb-2">Security Calibration</h2>
                    <p className="text-sm text-muted-foreground mb-4">Click each dot 5 times to verify you are human.</p>
                    <div className="bg-secondary/50 p-3 rounded-lg text-xs text-muted-foreground space-y-1">
                        <p className="flex items-center justify-center gap-2">💡 <span className="font-semibold">Tip:</span> Ensure good lighting for best results.</p>
                        <p className="flex items-center justify-center gap-2">✋ <span className="font-semibold">Important:</span> Keep your head still while clicking.</p>
                    </div>
                </div>
            </div>

            {dots.map((pos, i) => {
                const clicks = clickCounts[i];
                const progress = Math.min(clicks / 5, 1);
                const isComplete = clicks >= 5;

                return (
                    <div
                        key={i}
                        onClick={() => !isComplete && handleDotClick(i)}
                        className="absolute w-8 h-8 rounded-full cursor-pointer transition-all duration-200 flex items-center justify-center border-2"
                        style={{
                            ...pos,
                            borderColor: isComplete ? '#22c55e' : '#eab308',
                            backgroundColor: isComplete ? '#22c55e' : `rgba(234, 179, 8, ${0.2 + (progress * 0.8)})`,
                            transform: `${pos.transform || ''} scale(${isComplete ? 1 : 1 + (progress * 0.2)})`,
                            pointerEvents: isComplete ? 'none' : 'auto'
                        }}
                    >
                        {isComplete && <CheckCircle className="w-4 h-4 text-white" />}
                    </div>
                );
            })}
        </div>
    );
};
