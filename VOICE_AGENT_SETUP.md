# Voice Agent Setup & Documentation

## Overview

The Voice Agent functionality transforms the Clarity Assistant into an **Alexa-like conversational AI** that:

1. **Detects Confusion via Eye-Tracking** - When users show signs of confusion (staring, rapid scanning, revisits)
2. **Speaks Automatically** - Provides 2-3 hard-coded voice responses explaining confusing topics
3. **Listens to User Voice** - Users can press the voice button and speak instead of typing
4. **Responds with Voice** - All assistant responses are spoken back to the user
5. **Prevents Cart Abandonment** - Eliminates friction by enabling hands-free, voice-first interaction

---

## Features

### 1. **Automatic Voice Responses on Confusion Detection**

When the eye-tracking system detects confusion (e.g., staring at tax section for 5+ seconds), the Clarity Assistant automatically:

- Opens the chat window
- Displays a contextual message
- **Speaks a pre-recorded explanation** about that topic

**Topics Covered:**
- `tax` - Sales tax explanation
- `fee` - Platform fee explanation  
- `terms` - Return policy & data privacy
- `payment` - Payment security
- `shipping` - Delivery timeline
- `total` - Price breakdown

### 2. **Push-to-Talk Voice Input**

Users can press the **"🎤 Voice"** button in the chat to:

- Start continuous voice listening (no need to press again)
- Speak naturally like talking to Alexa
- Press **"Stop & Send"** to complete the message
- See live transcript of what's being recognized
- Automatic message sending after speech stops

### 3. **Voice Response Output**

All assistant messages (both manual input and auto-generated) are spoken back using:

- Web Speech API (native browser speech synthesis)
- Natural speaking rate (0.95x speed)
- High volume for clarity

### 4. **Continuous Conversation Flow**

The voice agent creates a seamless conversation experience:

```
User stares at "taxes" for 5 seconds
    ↓
Eye-tracking detects confusion
    ↓
Chat opens automatically
    ↓
Assistant speaks: "That 8% is standard state sales tax..."
    ↓
User presses voice button and asks "Can I return this?"
    ↓
User stops talking
    ↓
Message sent automatically
    ↓
Assistant responds and speaks the answer
    ↓
Loop continues for natural conversation
```

---

## Implementation Details

### Core Files

#### 1. **[useVoiceAgent Hook](src/hooks/useVoiceAgent.ts)**

Manages all voice I/O functionality:

```typescript
const voiceAgent = useVoiceAgent();

// Start listening (press voice button)
voiceAgent.startListening();

// Stop listening (after user speaks)
voiceAgent.stopListening();

// Speak text
voiceAgent.speak("Hello user!");

// Get voice response for topic
voiceAgent.speakVoiceResponse('tax');

// Detect confusion from speech
const topic = voiceAgent.detectConfusionTopic("What about taxes?");

// Status flags
voiceAgent.isListening  // boolean
voiceAgent.isSpeaking   // boolean
voiceAgent.transcript   // string (live transcript)
voiceAgent.isSupported  // boolean (device support)
```

#### 2. **[ClarityAssistant Component](src/components/ClarityAssistant.tsx)**

Integrates voice agent into the chat UI:

- **Automatic Voice Feedback**: When confusion is detected on `activeContext`, speaks relevant response
- **Voice Button**: Interactive UI for push-to-talk
- **Live Transcript Display**: Shows what the user is saying in real-time
- **Voice Response**: Speaks all assistant messages automatically
- **Status Indicators**: Shows "🎙️ Listening..." and "🔊 Speaking..." states

#### 3. **[SmartCheckoutPage Integration](src/pages/SmartCheckoutPage.tsx)**

Already set up with:
- Eye-tracking confusion detection
- Auto-opens `ClarityAssistant` when confusion detected
- Passes `activeContext` (e.g., 'tax', 'fee') to chat component

---

## Voice Response Configuration

Hard-coded responses are defined in [useVoiceAgent.ts](src/hooks/useVoiceAgent.ts):

```typescript
const VOICE_RESPONSES = {
    'tax': [
        "That 8% is standard state sales tax...",
        "Don't worry, taxes are calculated automatically..."
    ],
    'fee': [
        "The $2.99 platform fee helps us keep your payment...",
        "This small fee ensures we can maintain..."
    ],
    // ... more topics
}
```

**To add/modify responses:**

1. Edit `VOICE_RESPONSES` object in [useVoiceAgent.ts](src/hooks/useVoiceAgent.ts)
2. Add new topic key (e.g., 'return')
3. Add 2-3 friendly explanation sentences

**To add confusion detection keywords:**

Edit `CONFUSION_KEYWORDS` object:

```typescript
const CONFUSION_KEYWORDS = {
    'return': ['return', 'refund', 'money back', 'undo', 'cancel']
    // ...
}
```

---

## Browser Compatibility

### Required Features

- **Web Speech API** (Chrome, Edge, Safari, Firefox)
  - Speech Recognition
  - Speech Synthesis

### Browser Support

| Browser | Speech Recognition | Speech Synthesis | Status |
|---------|-------------------|------------------|--------|
| Chrome  | ✅ Full           | ✅ Full          | ✓ Works |
| Edge    | ✅ Full           | ✅ Full          | ✓ Works |
| Safari  | ✅ Full           | ✅ Full          | ✓ Works |
| Firefox | ✅ Partial        | ✅ Full          | ✓ Works |
| Mobile Safari | ⚠️ Limited    | ✅ Full          | ⚠️ Partial |

**Graceful Degradation:**
- If voice not supported, button hidden automatically
- Text-based chat still fully functional
- All core features work without voice

---

## User Experience Flow

### Scenario: Customer confused about taxes

```
1. Customer lands on checkout
2. Eye-tracking calibrates (modal appears)
3. Customer reviews order summary
4. **Customer stares at "Tax: $8.00" for 5+ seconds**
5. ✅ Eye-tracking detects confusion
6. ✅ Clarity Assistant opens automatically
7. ✅ Clarity speaks: "That 8% is standard state sales tax..."
8. 💭 Customer has follow-up question
9. Customer presses "🎤 Voice" button
10. 🎙️ System starts listening
11. Customer speaks: "Is there a way to avoid this tax?"
12. 🔊 Transcript appears in real-time
13. Customer finishes speaking, presses "Stop & Send"
14. Message sent automatically
15. Assistant analyzes question and responds
16. ✅ Assistant speaks the answer
17. **Customer feels confident → Completes purchase ✓**
```

### Scenario: Using voice to ask questions

```
Customer → Presses "🎤 Voice" button
    ↓
System → "🎙️ Listening..." indicator appears
    ↓
Customer → Speaks: "What's the platform fee for?"
    ↓
Transcript → "What's the platform fee for?" appears live
    ↓
Customer → Stops talking
    ↓
System → Stops listening, sends message automatically
    ↓
Assistant → Types response + speaks it
    ↓
System → "🔊 Speaking..." indicator while talking
    ↓
Customer → Hears explanation, ready for next question
```

---

## Technical Architecture

### Voice I/O Flow

```
┌─────────────────────────────────────────┐
│   Confusion Detected                    │
│   (Eye-tracking or manual trigger)      │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│   ClarityAssistant Opens                │
│   activeContext = 'tax'|'fee'|etc       │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│   useVoiceAgent Hook                    │
│   ├─ Detect confusion topic             │
│   ├─ Get voice response                 │
│   └─ Speak response (0.95x speed)       │
└──────────────┬──────────────────────────┘
               │
               ▼
       🔊 User hears explanation
               │
               ▼
┌─────────────────────────────────────────┐
│   User Presses Voice Button             │
│   System starts listening (Web Speech)  │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│   Continuous Recognition                │
│   ├─ Real-time transcript               │
│   ├─ No pressing required               │
│   └─ Live feedback to user              │
└──────────────┬──────────────────────────┘
               │
               ▼
       User speaks naturally
               │
               ▼
┌─────────────────────────────────────────┐
│   User Presses "Stop & Send"            │
│   ├─ Recognition stops                  │
│   ├─ Message auto-sent                  │
│   └─ Chat processes response            │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│   Assistant Response                    │
│   ├─ Generate reply (Ollama/API)        │
│   ├─ Display in chat                    │
│   └─ Speak response (TTS)               │
└──────────────┬──────────────────────────┘
               │
               ▼
       🔊 User hears answer
               │
               ▼
  ✅ Ready for next interaction
```

---

## Customization Guide

### 1. Change Response Text

**File:** [src/hooks/useVoiceAgent.ts](src/hooks/useVoiceAgent.ts)

```typescript
const VOICE_RESPONSES: Record<string, string[]> = {
    'tax': [
        "Your custom tax explanation here",
        "Alternative explanation..."
    ],
    // Add new topics as needed
};
```

### 2. Add New Confusion Topic

1. Add to `VOICE_RESPONSES`:
```typescript
'return': [
    "You can return items within 30 days...",
    "Just log into your account..."
]
```

2. Add to `CONFUSION_KEYWORDS`:
```typescript
'return': ['return', 'refund', 'money back', 'undo']
```

3. Update confusion detection in [SmartCheckoutPage.tsx](src/pages/SmartCheckoutPage.tsx):
```typescript
{ id: 'return-section', contextId: 'return' }
```

### 3. Adjust Speech Rate

**File:** [src/hooks/useVoiceAgent.ts](src/hooks/useVoiceAgent.ts)

```typescript
const utterance = new SpeechSynthesisUtterance(text);
utterance.rate = 0.95;  // Change this (0.5 = slow, 1.0 = normal, 1.5 = fast)
```

### 4. Change Voice Settings

```typescript
utterance.pitch = 1;      // 0.5 (low) to 2.0 (high)
utterance.volume = 1;     // 0 to 1
utterance.lang = 'en-US'; // Change language
```

---

## Testing

### Test Voice Recognition

1. Open SmartCheckoutPage
2. Complete eye-tracking calibration
3. Click "🎤 Voice" button
4. Speak: "Tell me about taxes"
5. Wait for transcript to appear
6. Click "Stop & Send"
7. Verify message sent and response received

### Test Automatic Confusion Response

1. Open SmartCheckoutPage
2. Calibrate eye-tracking
3. Stare at "Tax" section for 5+ seconds
4. Verify chat opens automatically
5. Verify voice response plays
6. Check system volume is on

### Test in Different Browsers

- Chrome/Edge (full support)
- Safari (works, may ask for permission)
- Firefox (works with limitations)
- Mobile browsers (limited support)

---

## Troubleshooting

### "Voice not working"

**Possible causes:**

1. **Microphone permission denied**
   - Check browser permissions (top-right)
   - Reload page and allow microphone access

2. **Browser doesn't support Web Speech API**
   - Use Chrome, Edge, or Safari
   - Voice button should be hidden in unsupported browsers

3. **System volume is muted**
   - Check device speaker volume
   - Unmute application audio

4. **Speech Recognition timeout**
   - Press voice button again
   - Speak clearly and audibly

### "Speech not playing"

**Possible causes:**

1. **Audio output disabled**
   - Check system volume
   - Check browser volume

2. **Browser notification sound blocking**
   - Firefox sometimes blocks audio
   - Check browser sound settings

3. **Desktop notification interference**
   - Mute notifications temporarily
   - Check browser audio permissions

### Voice input not recognized

**Solutions:**

1. Speak clearly and with normal volume
2. Minimize background noise
3. Try a different microphone
4. Test in Chrome first (most stable)

---

## Performance Notes

- Voice recognition runs in browser (no server latency)
- Speech synthesis is device-native (instant)
- No additional API calls for voice features
- Minimal CPU usage (optimized Web Speech API)
- Works offline (except for server-based chat responses)

---

## Future Enhancements

Potential improvements:

1. **Emotion Detection** - Analyze voice tone for frustration
2. **Multi-language Support** - Spanish, Mandarin, French, etc.
3. **Voice Analytics** - Track which topics customers ask about most
4. **Custom Voice** - Upload custom voice model
5. **Wake Word** - "Hey Clarity!" to start listening
6. **Hands-Free Mode** - Always listening, auto-respond to patterns
7. **Voice Feedback Score** - Rate conversation helpfulness by voice

---

## Browser Permissions

Users may see permissions requests for:

- **Microphone Access** - Required for voice input
  - Prompt appears first time user clicks voice button
  - User can "Allow" or "Block"
  - Can be changed in browser settings

- **Audio Output** - Usually automatic
  - Some browsers may ask on first speech output
  - Can be changed in browser sound settings

---

## Security & Privacy

✅ **Privacy-First Design**
- All voice processing happens **in-browser**
- No recordings sent to server (only text transcript)
- No third-party voice services
- GDPR/CCPA compliant
- User has full control over microphone

✅ **Security**
- Web Speech API is standardized and secure
- No API keys needed
- No external dependencies
- Encryption unchanged from existing chat

---

## Summary

The Voice Agent transforms your fintech checkout from a frustrating text-based experience into a conversational, confidence-building journey. By combining:

1. ✅ Eye-tracking confusion detection
2. ✅ Automatic voice explanations
3. ✅ Push-to-talk voice input
4. ✅ Voice response output
5. ✅ Natural conversation flow

You eliminate the #1 reason customers abandon carts: **uncertainty and confusion about pricing**.

**Result:** Higher conversion rates, fewer cart abandonment, happier customers. 🚀
