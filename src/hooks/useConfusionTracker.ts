import { useEffect, useRef, useState } from 'react';
import { useMediaPipeGaze } from './useMediaPipeGaze';
import { supabase } from '@/lib/supabase';

interface ConfusionState {
    isCurrentlyLooking: boolean;
    gazeEnterTime: number;
    lastExitTime: number;
    visits: number[];
    jumps: number[];
    lastGaze: { x: number; y: number };
}

interface TrackerOptions {
    targets: { id: string; contextId: string }[];
    onConfusion: (contextId: string, reason: string) => void;
}

export const useConfusionTracker = ({ targets, onConfusion }: TrackerOptions) => {
    const [isCalibrated, setIsCalibrated] = useState(false);
    const { gaze, isReady, videoRef } = useMediaPipeGaze();
    const sessionIdRef = useRef<string | null>(null);

    // Refs for tracking state
    const stateRef = useRef<Record<string, ConfusionState>>({});
    const isBot = useRef(false);

    // Initialize Session
    useEffect(() => {
        const initSession = async () => {
            if (sessionIdRef.current) return;

            // Try to get existing session from local storage or create new
            const storedSession = localStorage.getItem('clarity_session_id');
            if (storedSession) {
                sessionIdRef.current = storedSession;
                // Verify it exists or just use it? safer to create new one per "session" page load usually
                // But for persistence across refreshes, local storage is key.
                // For now, let's create a NEW session on mount for simplicity of "Sessions" list
                const { data, error } = await supabase
                    .from('sessions')
                    .insert({ status: 'active' })
                    .select()
                    .single();

                if (data) {
                    sessionIdRef.current = data.id;
                    localStorage.setItem('clarity_session_id', data.id);
                } else if (error) {
                    console.error('Error creating session:', error);
                }
            } else {
                const { data, error } = await supabase
                    .from('sessions')
                    .insert({ status: 'active' })
                    .select()
                    .single();

                if (data) {
                    sessionIdRef.current = data.id;
                    localStorage.setItem('clarity_session_id', data.id);
                } else if (error) {
                    console.error('Error creating session:', error);
                }
            }
        };

        if (import.meta.env.VITE_SUPABASE_URL !== "https://YOUR_PROJECT_ID.supabase.co") {
            initSession();
        }
    }, []);


    // Initialize state
    useEffect(() => {
        targets.forEach(t => {
            if (!stateRef.current[t.id]) {
                stateRef.current[t.id] = {
                    isCurrentlyLooking: false,
                    gazeEnterTime: 0,
                    lastExitTime: 0,
                    visits: [],
                    jumps: [],
                    lastGaze: { x: 0, y: 0 }
                };
            }
        });
    }, [targets]);

    // Process Gaze Data whenever MediaPipe updates
    useEffect(() => {
        if (isReady && isCalibrated && !isBot.current) {
            processGazeData(gaze.x, gaze.y);
        }
    }, [gaze, isReady, isCalibrated]);

    const recordConfusionEvent = async (zone: string, reason: string, dwellTime: number = 0) => {
        if (!sessionIdRef.current || import.meta.env.VITE_SUPABASE_URL === "https://YOUR_PROJECT_ID.supabase.co") return;

        try {
            await supabase.from('gaze_events').insert({
                session_id: sessionIdRef.current,
                zone_name: zone,
                dwell_time_ms: dwellTime,
                revisit_count: 1 // Simplified for this event
            });
        } catch (err) {
            console.error('Failed to record confusion event', err);
        }
    };

    const processGazeData = (eyeX: number, eyeY: number) => {
        const now = Date.now();
        const HIT_PADDING = 100; // Increased Buffer
        const DWELL_THRESHOLD = 5000;
        const REVISIT_WINDOW = 10000;
        const REVISIT_THRESHOLD = 3;
        const SACCADE_MIN_DIST = 300;
        const SACCADE_WINDOW = 3000;
        const SACCADE_TRIGGER_COUNT = 5;

        targets.forEach(target => {
            const element = document.getElementById(target.id);
            if (!element) return;
            const rect = element.getBoundingClientRect();
            const state = stateRef.current[target.id];

            // 1. Hit Detection
            const isHit = (
                eyeX >= (rect.left - HIT_PADDING) &&
                eyeX <= (rect.right + HIT_PADDING) &&
                eyeY >= (rect.top - HIT_PADDING) &&
                eyeY <= (rect.bottom + HIT_PADDING)
            );

            // 2. Saccade Detection
            const dist = Math.sqrt(
                Math.pow(eyeX - state.lastGaze.x, 2) +
                Math.pow(eyeY - state.lastGaze.y, 2)
            );
            state.lastGaze = { x: eyeX, y: eyeY };

            if (dist > SACCADE_MIN_DIST) {
                state.jumps.push(now);
            }
            state.jumps = state.jumps.filter(t => (now - t) < SACCADE_WINDOW);
            if (state.jumps.length >= SACCADE_TRIGGER_COUNT) {
                onConfusion(target.contextId, "Panic Scanning Detected");
                recordConfusionEvent(target.contextId, "Panic Scanning Detected");
                state.jumps = []; // Reset
            }

            // 3. Dwell & Revisits
            if (isHit) {
                if (!state.isCurrentlyLooking) {
                    if (now - state.lastExitTime > 500) {
                        state.isCurrentlyLooking = true;
                        state.gazeEnterTime = now;
                        state.visits.push(now);
                    }
                } else {
                    if (now - state.gazeEnterTime > DWELL_THRESHOLD) {
                        onConfusion(target.contextId, "Staring (>5s)");
                        recordConfusionEvent(target.contextId, "Staring (>5s)", DWELL_THRESHOLD);
                        state.gazeEnterTime = now + 5000;
                    }
                }
            } else {
                if (state.isCurrentlyLooking) {
                    state.isCurrentlyLooking = false;
                    state.lastExitTime = now;
                    // Could record exit here for exact dwell time
                }
            }

            // Revisit Check
            state.visits = state.visits.filter(t => (now - t) < REVISIT_WINDOW);
            if (state.visits.length >= REVISIT_THRESHOLD) {
                onConfusion(target.contextId, "Repeated Checking");
                recordConfusionEvent(target.contextId, "Repeated Checking");
                state.visits = [];
            }
        });
    };

    const handleCalibrationComplete = () => {
        setIsCalibrated(true);
    };

    const handleBotDetected = () => {
        isBot.current = true;
    };

    return {
        handleCalibrationComplete,
        handleBotDetected,
        isCalibrated,
        videoRef
    };
};
