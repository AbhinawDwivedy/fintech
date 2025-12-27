import { useEffect } from 'react';

export const useImplicitCalibration = () => {
    useEffect(() => {
        const handleInteraction = (event: MouseEvent) => {
            // Only calibrate if webgazer is already running
            if (window.webgazer && window.webgazer.isReady()) {
                const x = event.clientX;
                const y = event.clientY;

                // This 'trains' the model in the background
                window.webgazer.recordScreenPosition(x, y, 'click');
                // console.log("Implicitly calibrated at:", x, y);
            }
        };

        // Track clicks as ground truth
        window.addEventListener('click', handleInteraction);

        // Optional: Track input focus if needed, but clicks are the strongest signal
        // could add 'focus' listener too if target is input

        return () => window.removeEventListener('click', handleInteraction);
    }, []);
};
