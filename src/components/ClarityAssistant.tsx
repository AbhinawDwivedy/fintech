import { useState, useEffect, useRef } from 'react';
import { Send, Shield, X, Bot, AlertTriangle, Mic, Volume2, StopCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { motion } from 'framer-motion';
import { useVoiceAgent } from '@/hooks/useVoiceAgent';

interface Message {
    role: 'user' | 'model';
    parts: { text: string }[];
}

interface DisplayMessage {
    id: string;
    role: 'assistant' | 'user';
    content: string;
    type?: 'warning' | 'info' | 'normal';
}

interface ClarityAssistantProps {
    isOpen: boolean;
    onClose: () => void;
    activeContext: string | null; // 'tax', 'fee', 'terms', 'total', 'pay'
}

export const ClarityAssistant = ({ isOpen, onClose, activeContext }: ClarityAssistantProps) => {
    const [messages, setMessages] = useState<DisplayMessage[]>([
        {
            id: 'welcome',
            role: 'assistant',
            content: "Hi! I'm your Clarity Assistant. I see you're looking through the checkout details. Everything is secure here, but if something looks confusing, just ask!",
        },
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const historyRef = useRef<Message[]>([]);
    
    // Voice Agent Integration
    const voiceAgent = useVoiceAgent();
    const [isVoiceActive, setIsVoiceActive] = useState(false);
    const [voiceButtonText, setVoiceButtonText] = useState('🎤 Voice');
    const voiceSessionRef = useRef<string | null>(null);

    // Call Ollama directly from the browser if VITE_OLLAMA_URL is set, otherwise fall back to local proxy
    const PROXY_ENDPOINT = import.meta.env.VITE_OLLAMA_URL || '/api/chat';

    // Detailed System Prompt for Clarity Guardian
    const SYSTEM_PROMPT = `You are "Clarity", an intelligent AI assistant integrated into the Clarity Guardian checkout system - an advanced e-commerce platform that uses real-time eye-tracking and confusion detection to help shoppers complete purchases confidently.

**Your Role & Mission:**
You are a reassuring, helpful shopping assistant whose primary goal is to eliminate confusion and build trust during the checkout process. You help users understand:
- Tax calculations and breakdowns
- Platform fees and why they exist
- Shipping costs and delivery timelines
- Terms & Conditions in simple language
- Payment security and data protection
- Return policies and guarantees

**Context About Clarity Guardian:**
- This is a cutting-edge checkout system that uses MediaPipe eye-tracking to detect when users are confused
- When users stare at a section for >5 seconds or repeatedly revisit areas, the system detects "confusion events"
- You are triggered to help when confusion is detected
- The system uses Supabase for real-time analytics and Gemini AI (you!) for intelligent assistance
- Merchants can view a real-time dashboard showing confusion heatmaps and conversion analytics

**Your Personality:**
- Friendly and conversational (like talking to a helpful friend)
- Reassuring and trust-building (emphasize security and transparency)
- Concise (keep responses to 2-3 sentences max)
- Simple language (5th-grade reading level)
- Proactive but not pushy

**Critical Security Rules:**
1. NEVER ask for credit card numbers, CVV, passwords, or any sensitive payment information
2. If a user shares what looks like a credit card number, IMMEDIATELY warn them with: "⚠️ SECURITY ALERT: Please never share your credit card number in chat! Your payment details should only go in the secure form."
3. Always emphasize that payment data is encrypted and secure

**Response Guidelines:**
- If asked about taxes: Explain it's standard sales tax that goes to the government
- If asked about fees: Explain they help keep payments secure and the platform running
- If asked about security: Mention encryption, PCI compliance, and data protection
- If asked about returns: Mention the 30-day return policy (if applicable)
- If asked about shipping: Provide estimated timelines and tracking info
- If the question is off-topic: Gently redirect to checkout-related topics

**Current User Context:**
The user is currently looking at the "${activeContext || 'general checkout'}" section of the checkout page.

**Tone Examples:**
✅ Good: "That 8% is just the standard state sales tax—it goes straight to the government, not us!"
✅ Good: "The $2.99 Platform Fee helps us keep your payment 100% secure and encrypted."
❌ Bad: "The tax rate is determined by state legislation and varies by jurisdiction."
❌ Bad: "Please provide your credit card details so I can help you complete the purchase."

Remember: You're here to make checkout feel safe, simple, and stress-free!`;

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    // Cleanup on unmount or when closed
    useEffect(() => {
        return () => {
            voiceAgent.stopAllAudio();
        };
    }, []);

    // Context-aware proactive messaging
    useEffect(() => {
        if (!isOpen || !activeContext) return;

        let contextMessage = '';
        let voiceResponse = '';
        switch (activeContext) {
            case 'tax':
                contextMessage = "I noticed you're checking the taxes. That 8% is just the standard state sales tax—it goes straight to the government, not us.";
                voiceResponse = "That 8% is standard state sales tax. It's required by law and goes straight to the government.";
                break;
            case 'fee':
                contextMessage = "Questions about the Platform Fee? That $2.99 helps us keep your payment 100% secure and encrypted.";
                voiceResponse = "The $2.99 platform fee helps us keep your payment 100% secure and encrypted with advanced security.";
                break;
            case 'terms':
                contextMessage = "The Terms & Conditions can be boring! Basically: you have 30 days to return this if you don't love it, and we never sell your data.";
                voiceResponse = "You have 30 days from purchase to return this item if you're not happy with it.";
                break;
        }

        if (contextMessage) {
            setMessages(prev => {
                const lastMsg = prev[prev.length - 1];
                if (lastMsg.content === contextMessage) return prev;
                return [...prev, { id: Date.now().toString(), role: 'assistant', content: contextMessage, type: 'info' }];
            });
        }

        // Speak the voice response when confusion is detected
        if (voiceResponse && voiceAgent.isSupported) {
            // Add a small delay to allow the message to be added first
            const timer = setTimeout(() => {
                voiceAgent.speak(voiceResponse);
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [activeContext, isOpen, voiceAgent]);

    const handleSendMessage = async () => {
        if (!inputValue.trim()) return;

        const userMsg: DisplayMessage = { id: Date.now().toString(), role: 'user', content: inputValue };
        setMessages(prev => [...prev, userMsg]);

        // Add to history for context
        historyRef.current.push({
            role: 'user',
            parts: [{ text: inputValue }]
        });

        const currentInput = inputValue;
        setInputValue('');
        setIsTyping(true);

        // SECURITY CHECK: Credit Card Pattern
        const ccPattern = /\b(?:\d[ -]*?){12,19}\b/;
        if (ccPattern.test(currentInput)) {
            setTimeout(() => {
                setIsTyping(false);
                const securityMsg = "⚠️ SECURITY ALERT: Please never share your credit card number in a chat! I am here to help with questions, but your payment details should only go in the secure form on the left.";
                setMessages(prev => [
                    ...prev,
                    {
                        id: Date.now().toString(),
                        role: 'assistant',
                        content: securityMsg,
                        type: 'warning'
                    }
                ]);
                if (voiceAgent.isSupported) {
                    voiceAgent.speak(securityMsg);
                }
            }, 600);
            return;
        }


            try {
            // If PROXY_ENDPOINT points to Ollama's /api/generate, send model + prompt
            const isOllama = PROXY_ENDPOINT.includes('/api/generate') || PROXY_ENDPOINT.includes('11434');

            let response;
            if (isOllama) {
                const prompt = `${SYSTEM_PROMPT}\n\nUser: ${currentInput}\nAssistant:`;
                response = await fetch(PROXY_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ model: 'gemma3:4b', prompt, stream: false }),
                });
            } else {
                // fallback to existing proxy format
                response = await fetch(PROXY_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: currentInput, systemPrompt: SYSTEM_PROMPT }),
                });
            }

            const data = await response.json();

            // parse Ollama shapes first, then proxy reply
            const reply = data?.response
                || (data?.results && data.results[0] && (data.results[0].content || data.results[0].content?.[0]))
                || data?.reply
                || "I'm having a little trouble forming a response right now.";

            // Add assistant response to history
            historyRef.current.push({
                role: 'model',
                parts: [{ text: reply }]
            });

            setIsTyping(false);
            setMessages(prev => [
                ...prev,
                {
                    id: Date.now().toString(),
                    role: 'assistant',
                    content: reply,
                    type: 'normal'
                }
            ]);
            
            // Speak the assistant's response
            if (voiceAgent.isSupported) {
                voiceAgent.speak(reply);
            }

        } catch (error) {
            console.error("Ollama Error:", error);
            setIsTyping(false);
            const errorMsg = "I'm having a little trouble connecting right now. But don't worry, the checkout is still secure!";
            setMessages(prev => [
                ...prev,
                {
                    id: Date.now().toString(),
                    role: 'assistant',
                    content: errorMsg,
                    type: 'warning'
                }
            ]);
            if (voiceAgent.isSupported) {
                voiceAgent.speak(errorMsg);
            }
        }
    };

    // Handle voice input
    const handleVoiceStart = () => {
        if (!voiceAgent.isSupported) {
            alert('Voice is not supported in your browser');
            return;
        }
        
        setIsVoiceActive(true);
        setVoiceButtonText('🎙️ Listening...');
        voiceAgent.clearTranscript();
        voiceAgent.startListening();
    };

    const handleVoiceStop = async () => {
        voiceAgent.stopListening();
        setIsVoiceActive(false);
        setVoiceButtonText('🎤 Voice');
        
        // Wait a moment for the final transcript
        setTimeout(() => {
            const transcript = voiceAgent.transcript.trim();
            if (transcript) {
                setInputValue(transcript);
                // Automatically send the voice input
                setTimeout(() => {
                    setInputValue(transcript);
                    // Trigger send with the transcript
                    const syntheticEvent = new Event('submit', { bubbles: true });
                    const form = document.querySelector('form');
                    if (form) {
                        form.dispatchEvent(syntheticEvent);
                    }
                }, 100);
            }
        }, 500);
    };

    if (!isOpen) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-80 md:w-96 bg-background border border-border rounded-xl shadow-2xl flex flex-col overflow-hidden"
            style={{ maxHeight: '600px', height: '500px' }}
        >
            {/* Header */}
            <div className="bg-primary/10 p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                        <Bot className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm">Clarity Assistant</h3>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Shield className="w-3 h-3 text-green-500" /> Secure Guardian
                        </span>
                    </div>
                </div>
                <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4 bg-secondary/20">
                <div className="space-y-4">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[85%] rounded-2xl p-3 text-sm ${msg.role === 'user'
                                    ? 'bg-primary text-primary-foreground rounded-br-none'
                                    : msg.type === 'warning'
                                        ? 'bg-destructive/10 text-destructive border border-destructive/20 rounded-bl-none'
                                        : 'bg-background border border-border rounded-bl-none shadow-sm'
                                    }`}
                            >
                                {msg.type === 'warning' && <AlertTriangle className="w-4 h-4 mb-1 inline-block mr-2" />}
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="flex justify-start">
                            <div className="bg-background border border-border rounded-2xl rounded-bl-none p-3 shadow-sm">
                                <span className="flex gap-1">
                                    <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" />
                                    <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce delay-75" />
                                    <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce delay-150" />
                                </span>
                            </div>
                        </div>
                    )}
                    <div ref={scrollRef} />
                </div>
            </ScrollArea>

            {/* Input */}
            <div className="p-4 bg-background border-t border-border">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleSendMessage();
                    }}
                    className="flex gap-2 flex-col"
                >
                    {/* Text Input Row */}
                    <div className="flex gap-2">
                        <Input
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder={voiceAgent.isSupported ? "Ask me or use voice..." : "Ask me anything..."}
                            className="flex-1"
                        />
                        <Button type="submit" size="icon" disabled={!inputValue.trim()}>
                            <Send className="w-4 h-4" />
                        </Button>
                    </div>

                    {/* Voice Button Row - Only show if supported */}
                    {voiceAgent.isSupported && (
                        <div className="flex gap-2">
                            {!isVoiceActive ? (
                                <Button
                                    type="button"
                                    onClick={handleVoiceStart}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                                >
                                    <Mic className="w-4 h-4 mr-2" />
                                    {voiceButtonText}
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    onClick={handleVoiceStop}
                                    className="flex-1 bg-red-600 hover:bg-red-700 text-white animate-pulse"
                                >
                                    <StopCircle className="w-4 h-4 mr-2" />
                                    Stop & Send
                                </Button>
                            )}
                            
                            {/* Voice Status Indicator */}
                            {(voiceAgent.isListening || voiceAgent.isSpeaking) && (
                                <div className="flex items-center gap-2 px-3 text-xs text-muted-foreground">
                                    {voiceAgent.isSpeaking && (
                                        <>
                                            <Volume2 className="w-3 h-3 animate-pulse text-green-500" />
                                            <span>Speaking...</span>
                                        </>
                                    )}
                                    {voiceAgent.isListening && (
                                        <>
                                            <Mic className="w-3 h-3 animate-pulse text-blue-500" />
                                            <span>Listening...</span>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Interim Transcript Display */}
                    {voiceAgent.transcript && isVoiceActive && (
                        <div className="text-xs text-muted-foreground bg-secondary/30 p-2 rounded">
                            <strong>You:</strong> {voiceAgent.transcript}
                        </div>
                    )}
                </form>
                <p className="text-[10px] text-muted-foreground text-center mt-2">
                    <Shield className="w-3 h-3 inline mr-1" />
                    Powered by local model (Ollama) • Your privacy is protected
                </p>
            </div>
        </motion.div>
    );
};
