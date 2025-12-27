# Voice Agent Code Reference

## Quick Code Examples

### Example 1: Using Voice Agent in Your Component

```typescript
import { useVoiceAgent } from '@/hooks/useVoiceAgent';

export const MyComponent = () => {
    const voiceAgent = useVoiceAgent();
    const [userInput, setUserInput] = useState('');

    // Start listening when user clicks button
    const handleVoiceClick = () => {
        voiceAgent.startListening();
    };

    // Stop listening and get transcript
    const handleVoiceStop = () => {
        voiceAgent.stopListening();
        setTimeout(() => {
            setUserInput(voiceAgent.transcript);
        }, 500);
    };

    // Speak a message
    const handleSpeak = () => {
        voiceAgent.speak("Hello! How can I help you?");
    };

    return (
        <div>
            <button onClick={handleVoiceClick}>
                {voiceAgent.isListening ? "Listening..." : "Start Voice"}
            </button>
            <button onClick={handleVoiceStop}>Stop</button>
            <button onClick={handleSpeak}>Speak</button>
            
            {voiceAgent.transcript && <p>You said: {voiceAgent.transcript}</p>}
            {voiceAgent.isSpeaking && <p>Speaking...</p>}
        </div>
    );
};
```

### Example 2: Auto-Speak on Confusion Detection

```typescript
// In ClarityAssistant.tsx
useEffect(() => {
    if (!isOpen || !activeContext) return;

    let voiceResponse = '';
    switch (activeContext) {
        case 'tax':
            voiceResponse = "That 8% is standard state sales tax...";
            break;
        case 'fee':
            voiceResponse = "The $2.99 platform fee helps keep your payment secure...";
            break;
    }

    if (voiceResponse && voiceAgent.isSupported) {
        const timer = setTimeout(() => {
            voiceAgent.speak(voiceResponse);  // 🔊 Auto-speaks when confusion detected!
        }, 500);
        return () => clearTimeout(timer);
    }
}, [activeContext, isOpen, voiceAgent]);
```

### Example 3: Detecting Confusion Topic from Speech

```typescript
const detectTopic = () => {
    const userSaid = voiceAgent.transcript;
    
    // Automatically detect what user is confused about
    const topic = voiceAgent.detectConfusionTopic(userSaid);
    
    if (topic) {
        console.log(`User is confused about: ${topic}`);
        voiceAgent.speakVoiceResponse(topic);  // Speak relevant response
    }
};

// Example:
// User says: "What is this 2.99 fee?"
// topic = 'fee'
// Response: "The $2.99 platform fee helps us keep your payment 100% secure..."
```

### Example 4: Voice Response Topics

```typescript
// From useVoiceAgent.ts
const VOICE_RESPONSES = {
    'tax': [
        "That 8% is standard state sales tax. It's required by law and goes straight to the government.",
        "Don't worry, taxes are calculated automatically based on your location."
    ],
    'fee': [
        "The $2.99 platform fee helps us keep your payment 100% secure and encrypted.",
        "This small fee ensures we maintain the best security standards."
    ],
    'terms': [
        "You have 30 days from purchase to return this if you don't love it.",
        "We never sell your personal data. Your privacy is completely protected."
    ],
    'total': [
        "The total breaks down into: product cost + sales tax + platform fee.",
        "You're seeing the exact amount. There are no hidden fees."
    ],
    'payment': [
        "Your payment is encrypted with bank-level security. Completely safe.",
        "We use industry-standard encryption to protect your credit card."
    ],
    'shipping': [
        "Standard shipping takes 3-5 business days.",
        "You'll get a tracking number once it ships."
    ]
};
```

### Example 5: Custom Voice Settings

```typescript
// Adjust voice in useVoiceAgent.ts
const speak = useCallback((text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    
    utterance.rate = 0.85;      // Slower speech (0.5-2.0)
    utterance.pitch = 1.1;      // Slightly higher pitch (0.5-2.0)
    utterance.volume = 0.9;     // 90% volume (0-1)
    utterance.lang = 'en-US';   // Language
    
    window.speechSynthesis.speak(utterance);
}, []);
```

### Example 6: Adding New Confusion Topic

**Step 1: Add to VOICE_RESPONSES**
```typescript
const VOICE_RESPONSES = {
    // ... existing topics ...
    'return': [
        "You can return items within 30 days of purchase for any reason.",
        "Just go to your account and click 'Request Return'."
    ]
};
```

**Step 2: Add to CONFUSION_KEYWORDS**
```typescript
const CONFUSION_KEYWORDS = {
    // ... existing keywords ...
    'return': ['return', 'refund', 'money back', 'undo', 'cancel', 'back', 'returnpolicy']
};
```

**Step 3: Add to SmartCheckoutPage confusion detection**
```typescript
const { handleCalibrationComplete, videoRef } = useConfusionTracker({
    targets: [
        { id: 'pricing-policy-zone', contextId: 'pricing-policy' },
        { id: 'total-section', contextId: 'total' },
        { id: 'return-info', contextId: 'return' }  // NEW!
    ],
    onConfusion: (contextId, reason) => {
        setActiveTooltip(contextId);
        setShowHelpChat(true);
    }
});
```

**Step 4: Add corresponding HTML element**
```tsx
<div id="return-info" className="return-policy-section">
    <h3>Returns & Refunds</h3>
    <p>30-day returns on all items</p>
</div>
```

---

## Voice Agent Hook API

### State Properties
```typescript
voiceAgent.isListening    // boolean - true while recording
voiceAgent.isSpeaking     // boolean - true while speaking
voiceAgent.transcript     // string - accumulated voice input
voiceAgent.isSupported    // boolean - browser supports Web Speech API
```

### Methods

#### `startListening()`
Starts recording voice input
```typescript
voiceAgent.startListening();
```

#### `stopListening()`
Stops recording voice input
```typescript
voiceAgent.stopListening();
```

#### `speak(text: string)`
Speaks text using text-to-speech
```typescript
voiceAgent.speak("Hello, how can I help?");
```

#### `speakVoiceResponse(topic: string)`
Speaks pre-configured response for topic
```typescript
voiceAgent.speakVoiceResponse('tax');  // Speaks tax explanation
```

#### `getConfusionResponse(topic: string)`
Gets response text without speaking
```typescript
const responseText = voiceAgent.getConfusionResponse('fee');
```

#### `detectConfusionTopic(text: string)`
Detects which topic user is asking about
```typescript
const topic = voiceAgent.detectConfusionTopic("What's the fee?");
// Returns: 'fee'
```

#### `clearTranscript()`
Clears accumulated transcript
```typescript
voiceAgent.clearTranscript();
```

#### `stopAllAudio()`
Stops all listening and speaking
```typescript
voiceAgent.stopAllAudio();
```

---

## Component Integration Pattern

### In ClarityAssistant.tsx

```typescript
export const ClarityAssistant = ({ isOpen, onClose, activeContext }) => {
    const voiceAgent = useVoiceAgent();

    // Auto-respond when confusion detected
    useEffect(() => {
        if (activeContext && voiceAgent.isSupported) {
            voiceAgent.speak(getVoiceResponseForContext(activeContext));
        }
    }, [activeContext]);

    // Speak all assistant responses
    const handleSendMessage = async () => {
        // ... process message ...
        const reply = await getAIResponse(message);
        
        // Speak the response
        voiceAgent.speak(reply);
    };

    // Voice input handler
    const handleVoiceStart = () => {
        voiceAgent.startListening();
    };

    const handleVoiceStop = () => {
        voiceAgent.stopListening();
        setInputValue(voiceAgent.transcript);
        // Auto-send message
    };

    return (
        // UI with voice button
    );
};
```

---

## Error Handling Examples

### Check Browser Support
```typescript
if (!voiceAgent.isSupported) {
    return <p>Voice not supported in this browser. Use text chat instead.</p>;
}
```

### Handle Microphone Permission Denial
```typescript
const handleVoiceStart = () => {
    voiceAgent.startListening();
    // If permission denied, Web Speech API will automatically error
    // We gracefully hide the voice button if not supported
};
```

### Timeout Handling
```typescript
const handleVoiceStop = () => {
    voiceAgent.stopListening();
    
    // Wait for final transcript
    setTimeout(() => {
        const transcript = voiceAgent.transcript;
        if (!transcript) {
            alert("No speech detected. Please try again.");
            return;
        }
        sendMessage(transcript);
    }, 500);
};
```

---

## Configuration Examples

### Slow, Deep Voice
```typescript
utterance.rate = 0.7;    // Slower
utterance.pitch = 0.6;   // Deeper
```

### Fast, High Voice
```typescript
utterance.rate = 1.3;    // Faster
utterance.pitch = 1.5;   // Higher
```

### Whisper Voice
```typescript
utterance.rate = 0.8;
utterance.volume = 0.4;  // Quieter
```

### Loud Voice
```typescript
utterance.rate = 0.9;
utterance.volume = 1.0;  // Full volume
```

---

## Testing Code Snippets

### Test Voice Recognition in Console
```javascript
// Open browser DevTools (F12)
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();
recognition.start();
console.log("Listening... speak now!");
```

### Test Text-to-Speech in Console
```javascript
const utterance = new SpeechSynthesisUtterance("Voice is working!");
utterance.rate = 0.95;
window.speechSynthesis.speak(utterance);
```

### Test Confusion Detection
```typescript
// In React component
const topic = voiceAgent.detectConfusionTopic("What about the platform fee?");
console.log(topic); // Output: 'fee'
```

### Simulate User Speech
```typescript
// Mock transcript (for testing without microphone)
voiceAgent.transcript = "What about taxes?";
const topic = voiceAgent.detectConfusionTopic(voiceAgent.transcript);
// Will detect: 'tax'
```

---

## Common Patterns

### Pattern 1: Press-to-Talk with Auto-Send
```typescript
const [isVoiceActive, setIsVoiceActive] = useState(false);

const handleVoiceStart = () => {
    setIsVoiceActive(true);
    voiceAgent.startListening();
};

const handleVoiceStop = async () => {
    voiceAgent.stopListening();
    setIsVoiceActive(false);
    
    // Auto-send message
    setTimeout(() => {
        const message = voiceAgent.transcript;
        if (message) {
            setInputValue(message);
            handleSendMessage(); // Trigger send
        }
    }, 500);
};

// UI
<button onClick={handleVoiceStart}>🎤 Voice</button>
{isVoiceActive && <button onClick={handleVoiceStop}>Stop & Send</button>}
```

### Pattern 2: Auto-Response on Confusion
```typescript
useEffect(() => {
    if (!isOpen || !activeContext) return;

    const response = voiceAgent.getConfusionResponse(activeContext);
    setMessages(prev => [
        ...prev,
        { role: 'assistant', content: response }
    ]);
    
    voiceAgent.speak(response); // Auto-speak
}, [activeContext, isOpen]);
```

### Pattern 3: Voice + Text Hybrid
```typescript
const handleVoiceResult = (transcript: string) => {
    // Auto-detect topic from user's voice input
    const topic = voiceAgent.detectConfusionTopic(transcript);
    
    if (topic) {
        // Automatically provide relevant help
        voiceAgent.speakVoiceResponse(topic);
    }
    
    // Also send to AI for full response
    sendToAI(transcript);
};
```

---

## Performance Optimization

### Debounce Transcript Updates
```typescript
import { useMemo } from 'react';

const debouncedTranscript = useMemo(() => {
    return voiceAgent.transcript;
}, [voiceAgent.transcript]);
// Use debouncedTranscript in render to reduce re-renders
```

### Lazy Load Voice Features
```typescript
const [voiceReady, setVoiceReady] = useState(false);

useEffect(() => {
    setTimeout(() => {
        if (voiceAgent.isSupported) {
            setVoiceReady(true);
        }
    }, 100);
}, []);

{voiceReady && <VoiceButton />}
```

### Cancel Ongoing Speech
```typescript
const handleNewMessage = (message: string) => {
    window.speechSynthesis.cancel(); // Stop current speech
    voiceAgent.speak(message);        // Speak new message
};
```

---

## Browser Polyfills (if needed)

```typescript
// Add to your app initialization
declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
        speechSynthesis: SpeechSynthesis;
    }
}

// Ensure fallback
if (!window.SpeechRecognition && !window.webkitSpeechRecognition) {
    console.warn('Speech Recognition not supported');
}
```

---

## Summary of Key Functions

| Function | Input | Output | Use Case |
|----------|-------|--------|----------|
| `startListening()` | none | void | User clicks voice button |
| `stopListening()` | none | void | User finishes speaking |
| `speak(text)` | string | void | Play audio response |
| `speakVoiceResponse(topic)` | string | void | Speak pre-made response |
| `detectConfusionTopic(text)` | string | string\|null | Analyze user's question |
| `getConfusionResponse(topic)` | string | string | Get response without speaking |
| `clearTranscript()` | none | void | Reset between recordings |
| `stopAllAudio()` | none | void | Cleanup/reset all audio |

---

## Next Steps

1. **Review** these code examples
2. **Test** using VOICE_AGENT_TESTS.md
3. **Customize** voice responses for your brand
4. **Deploy** following the checklist in IMPLEMENTATION_SUMMARY.md
5. **Monitor** customer feedback on voice helpfulness
6. **Iterate** on responses based on usage data

Good luck with your voice-powered checkout! 🎤
