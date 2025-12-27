
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Activity, Users, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const MerchantDashboard = () => {
    const [stats, setStats] = useState({
        activeSessions: 0,
        completedSessions: 0,
        abandonedSessions: 0,
        totalConfusionEvents: 0
    });

    const [confusionData, setConfusionData] = useState<any[]>([]);
    const [recentEvents, setRecentEvents] = useState<any[]>([]);

    useEffect(() => {
        // Initial Fetch
        fetchData();

        // Realtime Subscription
        const channel = supabase
            .channel('dashboard-changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'gaze_events' },
                (payload) => {
                    console.log('Realtime update:', payload);
                    // In a real app, you'd smartly merge this. For demo, we just refetch or append.
                    // Let's refetch stats to keep it simple and accurate
                    const event = payload.new as any;

                    setRecentEvents(prev => [event, ...prev].slice(0, 10)); // Keep last 10
                    fetchData(); // Refresh aggregations
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const fetchData = async () => {
        if (import.meta.env.VITE_SUPABASE_URL === "https://YOUR_PROJECT_ID.supabase.co") return; // Skip if no real backend

        // Fetch Sessions Stats
        const { data: sessions } = await supabase.from('sessions').select('status');
        if (sessions) {
            const active = sessions.filter(s => s.status === 'active').length;
            const completed = sessions.filter(s => s.status === 'completed').length;
            const abandoned = sessions.filter(s => s.status === 'abandoned').length;

            setStats(prev => ({ ...prev, activeSessions: active, completedSessions: completed, abandonedSessions: abandoned }));
        }

        // Fetch Confusion Stats
        const { data: events } = await supabase.from('gaze_events').select('*');
        if (events) {
            setStats(prev => ({ ...prev, totalConfusionEvents: events.length }));

            // Aggregation for Bar Chart
            const aggregation: Record<string, number> = {};
            events.forEach(e => {
                aggregation[e.zone_name] = (aggregation[e.zone_name] || 0) + 1;
            });

            const chartData = Object.keys(aggregation).map(key => ({
                name: key,
                count: aggregation[key]
            }));
            setConfusionData(chartData);

            // Set Recent
            setRecentEvents(events.slice(0, 10).reverse()); // Just showing some recent ones
        }
    };

    return (
        <div className="min-h-screen bg-secondary/30 p-8 space-y-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-7xl mx-auto"
            >
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">
                            Merchant Intelligence
                        </h1>
                        <p className="text-muted-foreground mt-2">Real-time checkout analytics & confusion monitoring</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                        <span className="text-sm font-medium text-green-600">Live Connection</span>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <Card className="glass-card border-none shadow-lg">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Active Sessions</p>
                                    <h3 className="text-2xl font-bold mt-2">{stats.activeSessions}</h3>
                                </div>
                                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                                    <Activity className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="glass-card border-none shadow-lg">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Completed Orders</p>
                                    <h3 className="text-2xl font-bold mt-2">{stats.completedSessions}</h3>
                                </div>
                                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
                                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="glass-card border-none shadow-lg">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Confusion Events</p>
                                    <h3 className="text-2xl font-bold mt-2">{stats.totalConfusionEvents}</h3>
                                </div>
                                <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                                    <AlertCircle className="w-6 h-6 text-orange-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="glass-card border-none shadow-lg">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                                    <h3 className="text-2xl font-bold mt-2">
                                        {stats.activeSessions + stats.completedSessions + stats.abandonedSessions}
                                    </h3>
                                </div>
                                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                                    <Users className="w-6 h-6 text-purple-600" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Confusion Bar Chart */}
                    <Card className="glass-card border-none shadow-lg">
                        <CardHeader>
                            <CardTitle>Confusion Zones</CardTitle>
                            <CardDescription>Where users are getting stuck most often</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={confusionData}>
                                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '8px', border: 'none' }}
                                        />
                                        <Bar dataKey="count" fill="#8884d8" radius={[4, 4, 0, 0]}>
                                            {confusionData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Events Feed */}
                    <Card className="glass-card border-none shadow-lg">
                        <CardHeader>
                            <CardTitle>Live Activity Feed</CardTitle>
                            <CardDescription>Real-time updates from user sessions</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                                {recentEvents.length === 0 ? (
                                    <p className="text-muted-foreground text-center py-8">Waiting for live data...</p>
                                ) : (
                                    recentEvents.map((event, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50">
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                                <span className="font-medium">{event.zone_name || "Unknown Zone"}</span>
                                            </div>
                                            <span className="text-xs text-muted-foreground">
                                                {new Date(event.created_at).toLocaleTimeString()}
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </motion.div>
        </div>
    );
};

export default MerchantDashboard;
