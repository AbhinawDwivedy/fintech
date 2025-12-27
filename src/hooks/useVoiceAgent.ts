import { useEffect, useRef, useState, useCallback } from 'react';

// Type declarations for Web Speech API
declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
    }
}

interface VoiceAgentConfig {
    confusionTopic?: string;
}

// Hard-coded voice responses for common confusion topics
const VOICE_RESPONSES: Record<string, string[]> = {
    'tax': [
        "That 8% is standard state sales tax. It's required by law and goes straight to the government.",
        "Don't worry, taxes are calculated automatically based on your location. This is completely normal and transparent."
    ],
    'fee': [
        "The $2.99 platform fee helps us keep your payment 100% secure and encrypted with advanced security.",
        "This small fee ensures we can maintain the best security standards to protect your payment information."
    ],
    'terms': [
        "You have 30 days from purchase to return this item if you're not happy with it. It's that simple.",
        "We never sell your personal data. Your privacy is completely protected at every step."
    ],
    'total': [
        "The total breaks down into product cost, sales tax, and a small platform fee. Everything is transparent.",
        "You're seeing the exact amount you'll be charged. There are no hidden fees."
    ],
    'payment': [
        "Your payment information is encrypted with bank-level security. It's completely safe to proceed.",
        "We use industry-standard encryption, so your credit card information is protected every step of the way."
    ],
    'shipping': [
        "Standard shipping takes 3-5 business days. You'll get a tracking number once it ships.",
        "Your order will be shipped securely and you can track it in real-time."
    ],
    'general': [
        "I'm here to answer any questions about your checkout. Just ask me anything!",
        "Feel free to ask about taxes, fees, shipping, or anything else that's on your mind."
    ]
};

// Confusion detection keywords in user speech
const CONFUSION_KEYWORDS: Record<string, string[]> = {
    'tax': ['tax', 'taxes', 'how much', 'why', 'charge', '8%'],
    'fee': ['fee', 'platform fee', 'extra', 'charge', '$2.99', 'why'],
    'terms': ['terms', 'return', 'policy', 'return policy', 'warranty'],
    'total': ['total', 'price', 'how much', 'cost', 'expensive'],
    'payment': ['payment', 'secure', 'safe', 'credit card', 'card', 'encrypted'],
    'shipping': ['shipping', 'delivery', 'how long', 'days', 'when', 'where']
};

export const useVoiceAgent = () => {
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [isSupported, setIsSupported] = useState(true);
    const recognitionRef = useRef<any>(null);
    const synthesisRef = useRef<SpeechSynthesisUtterance | null>(null);

    // Initialize Web Speech API
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setIsSupported(false);
            console.warn('Speech Recognition not supported in this browser');
            return;
        }

        recognitionRef.current = new SpeechRecognition();
        const recognition = recognitionRef.current;

        // Configure speech recognition
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            setIsListening(true);
            setTranscript('');
        };

        recognition.onresult = (event: any) => {
            let interimTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    setTranscript(prev => prev + transcript);
                } else {
                    interimTranscript += transcript;
                }
            }
        };

        recognition.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);
            if (event.error === 'network') {
                console.warn('Network error in speech recognition');
            }
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
        };
    }, []);

    // Speak text using Web Speech API
    const speak = useCallback((text: string) => {
        if (!('speechSynthesis' in window)) {
            console.warn('Speech Synthesis not supported');
            return;
        }

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.95;
        utterance.pitch = 1;
        utterance.volume = 1;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = (event) => {
            console.error('Speech synthesis error:', event.error);
            setIsSpeaking(false);
        };

        synthesisRef.current = utterance;
        window.speechSynthesis.speak(utterance);
    }, []);

    // Start listening
    const startListening = useCallback(() => {
        if (!recognitionRef.current || !isSupported) return;
        setTranscript('');
        recognitionRef.current.start();
    }, [isSupported]);

    // Stop listening
    const stopListening = useCallback(() => {
        if (!recognitionRef.current) return;
        recognitionRef.current.stop();
    }, []);

    // Detect confusion topic from transcript
    const detectConfusionTopic = useCallback((text: string): string | null => {
        const lowerText = text.toLowerCase();
        
        for (const [topic, keywords] of Object.entries(CONFUSION_KEYWORDS)) {
            if (keywords.some(keyword => lowerText.includes(keyword))) {
                return topic;
            }
        }
        return null;
    }, []);

    // Speak voice response for confusion topic
    const speakVoiceResponse = useCallback((topic: string = 'general') => {
        const responses = VOICE_RESPONSES[topic] || VOICE_RESPONSES['general'];
        // Pick first response (could be randomized if desired)
        const response = responses[0];
        speak(response);
    }, [speak]);

    // Get confusion response text
    const getConfusionResponse = useCallback((topic: string = 'general'): string => {
        const responses = VOICE_RESPONSES[topic] || VOICE_RESPONSES['general'];
        return responses[0];
    }, []);

    // Clear transcript
    const clearTranscript = useCallback(() => {
        setTranscript('');
    }, []);

    // Stop all audio
    const stopAllAudio = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        window.speechSynthesis.cancel();
        setIsListening(false);
        setIsSpeaking(false);
    }, []);

    return {
        isListening,
        isSpeaking,
        transcript,
        isSupported,
        startListening,
        stopListening,
        speak,
        speakVoiceResponse,
        getConfusionResponse,
        detectConfusionTopic,
        clearTranscript,
        stopAllAudio
    };
};
