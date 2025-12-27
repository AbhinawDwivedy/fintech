import { useEffect, useRef, useState } from 'react';
import { FaceMesh, Results } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';

export const useMediaPipeGaze = () => {
    const [gaze, setGaze] = useState({ x: 0, y: 0 });
    const [isReady, setIsReady] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [simulate, setSimulate] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const gazeHistory = useRef<{ x: number, y: number }[]>([]);

    useEffect(() => {
        if (!videoRef.current) return;

        const faceMesh = new FaceMesh({
            locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
        });

        faceMesh.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true, // Critical for Iris tracking
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5,
        });

        faceMesh.onResults(onResults);

        const camera = new Camera(videoRef.current, {
            onFrame: async () => {
                if (videoRef.current) {
                    await faceMesh.send({ image: videoRef.current });
                }
            },
            width: 640,
            height: 480,
        });

        try {
            // camera.start may throw if device is in use or permission denied
            const startResult = camera.start();
            // Some implementations return a Promise
            if (startResult && typeof (startResult as Promise<any>).catch === 'function') {
                (startResult as Promise<any>).catch((err: any) => {
                    console.error('Camera start failed:', err);
                    setCameraError(err?.message || String(err));
                    setSimulate(true);
                    setIsReady(true);
                });
            }
        } catch (err: any) {
            console.error('Camera start thrown error:', err);
            setCameraError(err?.message || String(err));
            setSimulate(true);
            setIsReady(true);
        }

        return () => {
            camera.stop();
            faceMesh.close();
        };
    }, []);

    const onResults = (results: Results) => {
        if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
            return;
        }

        const landmarks = results.multiFaceLandmarks[0];

        // Iris Indices: 468 (Left), 473 (Right)
        // Eye Corner Indices (Left Eye): 33 (Inner), 133 (Outer)
        // Eye Corner Indices (Right Eye): 362 (Inner), 263 (Outer)

        // Simplified Logic: Use Right Iris (Indices 473) relative to Right Eye Corners (362, 263)
        // Note: Right Eye on Face Mesh is usually the user's left eye (mirrored)
        // We us average of both eyes for stability

        const leftIris = landmarks[468];
        const rightIris = landmarks[473];

        const leftEyeLeft = landmarks[33];
        const leftEyeRight = landmarks[133];

        // Calculate Ratio for Left Eye
        const leftWidth = leftEyeRight.x - leftEyeLeft.x;
        const leftRatioX = (leftIris.x - leftEyeLeft.x) / leftWidth;
        const leftRatioY = (leftIris.y - leftEyeLeft.y) / (leftEyeRight.y - 33); // Approx height logic simplified

        // Map to Screen
        // Note: This is an estimation. Real calibration maps this ratio to screen coordinates.
        // For this task, we assume a linear mapping with sensitivity multipliers.

        const sensitivity = 3.0; // Multiplier to cover full screen
        const offsetX = 0.5; // Center point
        const offsetY = 0.4; // Center point

        let x = (leftRatioX - offsetX) * sensitivity * window.innerWidth + (window.innerWidth / 2);

        // Ideally we do Y as well, but horizontal gaze is most critical for text sections
        // let y = (leftRatioY - offsetY) * sensitivity * window.innerHeight + (window.innerHeight / 2);

        // Simple Y estimation based on head pitch or just raw iris y vs eye height
        // For now, let's keep Y tracking simple or just center it if unstable.
        // Actually, let's try to map Y similarly.
        const leftEyeTop = landmarks[159];
        const leftEyeBottom = landmarks[145];
        const leftHeight = leftEyeBottom.y - leftEyeTop.y;
        const leftRatioY_Real = (leftIris.y - leftEyeTop.y) / leftHeight;

        let y = (leftRatioY_Real - offsetY) * sensitivity * window.innerHeight + (window.innerHeight / 2);

        // Smoothing
        const HISTORY_SIZE = 10;
        gazeHistory.current.push({ x, y });
        if (gazeHistory.current.length > HISTORY_SIZE) gazeHistory.current.shift();

        const avgX = gazeHistory.current.reduce((a, b) => a + b.x, 0) / gazeHistory.current.length;
        const avgY = gazeHistory.current.reduce((a, b) => a + b.y, 0) / gazeHistory.current.length;

        setGaze({ x: avgX, y: avgY });
        if (!isReady) setIsReady(true);
    };

    // If camera is unavailable, allow mouse-based simulation for testing
    useEffect(() => {
        if (!simulate) return;

        const onMove = (e: MouseEvent) => {
            const x = e.clientX;
            const y = e.clientY;

            gazeHistory.current.push({ x, y });
            if (gazeHistory.current.length > 10) gazeHistory.current.shift();

            const avgX = gazeHistory.current.reduce((a, b) => a + b.x, 0) / gazeHistory.current.length;
            const avgY = gazeHistory.current.reduce((a, b) => a + b.y, 0) / gazeHistory.current.length;
            setGaze({ x: avgX, y: avgY });
        };

        window.addEventListener('mousemove', onMove);
        // mark ready so trackers using this hook will run
        setIsReady(true);

        return () => window.removeEventListener('mousemove', onMove);
    }, [simulate]);

    return { gaze, isReady, videoRef, cameraError };
};
