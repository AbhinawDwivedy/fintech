import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { usePostHog } from 'posthog-js/react';

export const useAnalytics = () => {
  const posthog = usePostHog();

  useEffect(() => {
    const handler = async (e: MouseEvent) => {
      try {
        const x = e.clientX;
        const y = e.clientY;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const page_path = window.location.pathname || '/';

        const session_id = localStorage.getItem('clarity_session_id');

        // Insert into Supabase heatmap_data for later rendering
        // If the table has viewport columns they will be populated; otherwise DB will ignore unknown columns
        await supabase.from('heatmap_data').insert({
          session_id: session_id || undefined,
          x_coordinate: x,
          y_coordinate: y,
          page_path,
          viewport_w: vw,
          viewport_h: vh,
        });

        // Send an event to PostHog (if available)
        if (posthog && typeof posthog.capture === 'function') {
          posthog.capture('click', { x, y, vw, vh, page_path });
        }
      } catch (err) {
        // Don't break the app on analytics failures
        // eslint-disable-next-line no-console
        console.error('Analytics click tracking failed', err);
      }
    };

    document.addEventListener('click', handler, { capture: true });
    return () => document.removeEventListener('click', handler, { capture: true } as any);
  }, [posthog]);
};

export default useAnalytics;
