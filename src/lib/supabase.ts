
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
    public: {
        Tables: {
            sessions: {
                Row: {
                    id: string;
                    created_at: string;
                    user_id: string | null;
                    status: 'active' | 'completed' | 'abandoned';
                    total_confusion_time: number;
                };
                Insert: {
                    id?: string;
                    created_at?: string;
                    user_id?: string | null;
                    status?: 'active' | 'completed' | 'abandoned';
                    total_confusion_time?: number;
                };
                Update: {
                    id?: string;
                    created_at?: string;
                    user_id?: string | null;
                    status?: 'active' | 'completed' | 'abandoned';
                    total_confusion_time?: number;
                };
            };
            gaze_events: {
                Row: {
                    id: string;
                    session_id: string;
                    zone_name: string;
                    dwell_time_ms: number;
                    revisit_count: number;
                    created_at: string;
                };
                Insert: {
                    id?: string;
                    session_id: string;
                    zone_name: string;
                    dwell_time_ms?: number;
                    revisit_count?: number;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    session_id?: string;
                    zone_name?: string;
                    dwell_time_ms?: number;
                    revisit_count?: number;
                    created_at?: string;
                };
            };
        };
    };
};
