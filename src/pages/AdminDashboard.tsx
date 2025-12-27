import { motion, AnimatePresence } from 'framer-motion';
import { Clock, AlertTriangle, Eye, TrendingDown, ArrowLeft, Download, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

import { Line, Bar } from 'react-chartjs-2';
import Plot from 'react-plotly.js';
import { useState, useEffect, useRef } from 'react';
import emailjs from '@emailjs/browser';
import h337 from 'heatmap.js';
import { supabase } from '@/lib/supabase';
import { ClarityAssistant } from '@/components/ClarityAssistant';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [showHelpChat, setShowHelpChat] = useState(false);
  const pagePreviewRef = useRef<HTMLDivElement | null>(null);
  const heatmapRef = useRef<any | null>(null);
  const [selectedPage, setSelectedPage] = useState<string>('/checkout');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [loadingHeatmap, setLoadingHeatmap] = useState(false);
  const [hotspots, setHotspots] = useState<{ zone: string; count: number }[]>([]);
  const [consent, setConsent] = useState<boolean>(() => !!localStorage.getItem('clarity_consent'));
  const [sessionDurations, setSessionDurations] = useState<number[]>([]);
  const [scrollDepths, setScrollDepths] = useState<number[]>([]);
  const [funnelData, setFunnelData] = useState({ steps: ['View', 'Add to Cart', 'Begin Checkout', 'Complete'], values: [0, 0, 0, 0] });
  const [plotlyPoints, setPlotlyPoints] = useState<{ x: number[]; y: number[]; z: number[] }>({ x: [], y: [], z: [] });
  const [confusionZones, setConfusionZones] = useState<string[]>([]);
  const [confusionMatrix, setConfusionMatrix] = useState<number[][]>([]);

  useEffect(() => {
    const container = document.getElementById('heatmapContainer');
    if (!container) return;
    heatmapRef.current = h337.create({ container, radius: 36, maxOpacity: 0.7, blur: 0.85 });

    return () => {
      const c = document.getElementById('heatmapContainer');
      if (c) c.innerHTML = '';
      heatmapRef.current = null;
    };
  }, []);

  // initial load of heatmap (manual refresh still available)
  useEffect(() => {
    loadHeatmap(selectedPage, fromDate || undefined, toDate || undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load heatmap points for a page and optional date range
  const loadHeatmap = async (page: string, from?: string, to?: string) => {
    setLoadingHeatmap(true);
    try {
      let query = supabase.from('heatmap_data').select('*').eq('page_path', page);
      if (from) query = query.gte('created_at', from);
      if (to) query = query.lte('created_at', to);
      const { data, error } = await query;
      if (error) {
        console.error('Failed to fetch heatmap data', error);
        setLoadingHeatmap(false);
        return;
      }

      const container = document.getElementById('heatmapContainer');
      if (!container || !data) {
        setLoadingHeatmap(false);
        return;
      }

      const rect = container.getBoundingClientRect();
      const points = (data as any[]).map((d) => ({
        x: (d.x_coordinate / (d.viewport_w || window.innerWidth)) * rect.width,
        y: (d.y_coordinate / (d.viewport_h || window.innerHeight)) * rect.height,
        value: 1,
      }));

      if (heatmapRef.current) {
        heatmapRef.current.setData({ max: Math.max(10, points.length / 5), data: points });
      }

      // compute hotspots from gaze_events (zone_name frequency)
      const { data: gazeRows } = await supabase.from('gaze_events').select('zone_name');
      if (gazeRows) {
        const counts: Record<string, number> = {};
        gazeRows.forEach((r: any) => { counts[r.zone_name] = (counts[r.zone_name] || 0) + 1; });
        const list = Object.entries(counts).map(([zone, count]) => ({ zone, count })).sort((a, b) => b.count - a.count);
        setHotspots(list.slice(0, 6));
      }
    } catch (err) {
      console.error('Heatmap load error', err);
    } finally {
      setLoadingHeatmap(false);
    }
  };

  useEffect(() => {
    // Fetch additional metrics: session durations, scroll depths, funnel counts, and plotly points
    const fetchMetrics = async () => {
      try {
        // Sessions: infer duration from created_at and total_confusion_time or mock
        const { data: sessions } = await supabase.from('sessions').select('id, created_at, total_confusion_time');
        if (sessions) {
          const durations = sessions.map((s: any) => {
            // if total_confusion_time exists, use it as proxy; otherwise random small pivot
            return s.total_confusion_time ? s.total_confusion_time / 1000 : Math.floor(Math.random() * 300);
          });
          setSessionDurations(durations);
        }

        // Scroll depths stored in gaze_events as an example (if you store scroll % there); fallback to random
        const { data: scrolls } = await supabase.from('gaze_events').select('dwell_time_ms');
        if (scrolls) {
          setScrollDepths(scrolls.map((r: any) => (r.dwell_time_ms || 0)));
        }

        // Funnel: use sessions counts to generate funnel steps (this is illustrative)
        const { count: totalSessions } = await supabase.from('sessions').select('*', { count: 'exact', head: true });
        const total = (totalSessions as number) || 120;
        // simple decay funnel
        setFunnelData({ steps: ['View', 'Add to Cart', 'Begin Checkout', 'Complete'], values: [total, Math.floor(total * 0.7), Math.floor(total * 0.45), Math.floor(total * 0.28)] });

        // Confusion Matrix: compute zone→zone transition counts per session
        try {
          const { data: gazeAll } = await supabase.from('gaze_events').select('session_id, zone_name, created_at');
          if (gazeAll && gazeAll.length) {
            // group by session
            const bySession: Record<string, { zone_name: string; created_at: string }[]> = {};
            gazeAll.forEach((r: any) => {
              if (!bySession[r.session_id]) bySession[r.session_id] = [];
              bySession[r.session_id].push({ zone_name: r.zone_name, created_at: r.created_at });
            });

            // collect unique zones
            const zoneSet = new Set<string>();
            Object.values(bySession).forEach(arr => arr.forEach(e => zoneSet.add(e.zone_name)));
            const zones = Array.from(zoneSet).sort();

            const idx: Record<string, number> = {};
            zones.forEach((z, i) => (idx[z] = i));

            const matrix: number[][] = Array.from({ length: zones.length }, () => Array(zones.length).fill(0));

            // for each session, sort by time and count transitions
            Object.values(bySession).forEach(arr => {
              arr.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
              for (let i = 0; i < arr.length - 1; i++) {
                const from = arr[i].zone_name;
                const to = arr[i + 1].zone_name;
                if (from in idx && to in idx) matrix[idx[from]][idx[to]]++;
              }
            });

            setConfusionZones(zones);
            setConfusionMatrix(matrix);
          }
        } catch (err) {
          console.error('Failed to compute confusion matrix', err);
        }

        // Plotly 3D scatter: use heatmap_data x,y,timestamp
        const { data: hdata } = await supabase.from('heatmap_data').select('x_coordinate, y_coordinate, created_at');
        if (hdata && hdata.length) {
          const xs: number[] = [];
          const ys: number[] = [];
          const zs: number[] = [];
          hdata.forEach((row: any) => {
            xs.push(row.x_coordinate || 0);
            ys.push(row.y_coordinate || 0);
            zs.push(new Date(row.created_at).getTime() / 1000);
          });
          setPlotlyPoints({ x: xs, y: ys, z: zs });
        } else {
          // fallback demo points if no heatmap data available
          const demoX: number[] = [];
          const demoY: number[] = [];
          const demoZ: number[] = [];
          for (let i = 0; i < 200; i++) {
            demoX.push(Math.random() * 1280);
            demoY.push(Math.random() * 800);
            demoZ.push(Math.floor(Date.now() / 1000) - Math.floor(Math.random() * 3600));
          }
          setPlotlyPoints({ x: demoX, y: demoY, z: demoZ });
        }
      } catch (err) {
        console.error('Failed to fetch admin metrics', err);
      }
    };

    fetchMetrics();
  }, []);

  const kpis = [
    {
      icon: Clock,
      label: 'Avg Checkout Time',
      value: '2m 34s',
      change: '-18%',
      positive: true,
    },
    {
      icon: AlertTriangle,
      label: 'Confusion Events',
      value: '1,247',
      change: '-32%',
      positive: true,
    },
    {
      icon: Eye,
      label: 'Most Confusing',
      value: 'Tax Section',
      change: '42% of events',
      positive: false,
    },
    {
      icon: TrendingDown,
      label: 'Drop-off Risk',
      value: '12%',
      change: '-8%',
      positive: true,
    },
  ];

  const [sendingEmail, setSendingEmail] = useState(false);

  // Line Chart Data - Confusion Events Over Time
  const lineChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Confusion Events',
        data: [65, 78, 52, 91, 43, 56, 38],
        borderColor: 'hsl(217, 91%, 60%)',
        backgroundColor: 'hsla(217, 91%, 60%, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  // Bar Chart Data - Confusion by Zone
  const barChartData = {
    labels: ['Tax', 'Platform Fee', 'Total', 'Terms', 'Pay Button'],
    datasets: [
      {
        label: 'Confusion Count',
        data: [420, 310, 180, 220, 117],
        backgroundColor: [
          'hsla(0, 84%, 60%, 0.8)',
          'hsla(45, 93%, 47%, 0.8)',
          'hsla(217, 91%, 60%, 0.8)',
          'hsla(280, 65%, 60%, 0.8)',
          'hsla(142, 76%, 36%, 0.8)',
        ],
        borderRadius: 8,
      },
    ],
  };

  // Comparison Chart - Before vs After
  const comparisonChartData = {
    labels: ['Tax Section', 'Fee Section', 'Total Amount', 'Terms', 'Pay Button'],
    datasets: [
      {
        label: 'Before UI Help',
        data: [45, 38, 28, 22, 15],
        backgroundColor: 'hsla(0, 84%, 60%, 0.7)',
        borderRadius: 8,
      },
      {
        label: 'After UI Help',
        data: [18, 12, 8, 10, 5],
        backgroundColor: 'hsla(142, 76%, 36%, 0.7)',
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          font: {
            family: 'Inter',
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'hsla(214, 32%, 91%, 0.5)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  const generateCSVReport = () => {
    // Flatten key metrics into CSV rows
    const rows: string[] = [];
    rows.push(['Metric', 'Value'].join(','));

    // KPIs
    kpis.forEach(k => rows.push([`KPI: ${k.label}`, `${k.value} (${k.change})`].join(',')));

    // Hotspots
    rows.push([] as unknown as string);
    rows.push(['Hotspot Zone', 'Count'].join(','));
    hotspots.forEach(h => rows.push([h.zone, String(h.count)].join(',')));

    // Funnel
    rows.push([] as unknown as string);
    rows.push(['Funnel Step', 'Value'].join(','));
    funnelData.steps.forEach((s, i) => rows.push([s, String(funnelData.values[i] || 0)].join(',')));

    // Session durations summary
    const avg = sessionDurations.length ? Math.round(sessionDurations.reduce((a, b) => a + b, 0) / sessionDurations.length) : 0;
    rows.push([] as unknown as string);
    rows.push(['Session Durations (s) Avg', String(avg)].join(','));

    // Confusion zones summary
    if (confusionZones && confusionZones.length) {
      rows.push([] as unknown as string);
      rows.push(['Confusion Zone', 'Total Transitions'].join(','));
      confusionZones.forEach((z, i) => rows.push([z, String((confusionMatrix[i] || []).reduce((a, b) => a + b, 0))].join(',')));
    }

    return rows.join('\n');
  };

  const downloadCSV = (csv: string, filename = 'clarity-report.csv') => {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExport = () => {
    const csv = generateCSVReport();
    downloadCSV(csv);
  };

  const generateEmailBody = () => {
    let html = `<h2>Clarity Guardian - Daily Analytics</h2>`;
    html += `<h3>KPIs</h3><ul>`;
    kpis.forEach(k => { html += `<li><strong>${k.label}:</strong> ${k.value} (${k.change})</li>`; });
    html += `</ul>`;

    html += `<h3>Top Hotspots</h3><ul>`;
    hotspots.slice(0, 6).forEach(h => { html += `<li>${h.zone} — ${h.count}</li>`; });
    html += `</ul>`;

    html += `<h3>Funnel</h3><ul>`;
    funnelData.steps.forEach((s, i) => { html += `<li>${s}: ${funnelData.values[i] || 0}</li>`; });
    html += `</ul>`;

    const avg = sessionDurations.length ? Math.round(sessionDurations.reduce((a, b) => a + b, 0) / sessionDurations.length) : 0;
    html += `<p><strong>Avg Session Duration (s):</strong> ${avg}</p>`;

    return html;
  };

  const handleSendEmail = async () => {
    // Uses EmailJS client-side SDK. Requires environment variables set in Vite:
    // VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY
    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID as string;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string;

    if (!serviceId || !templateId || !publicKey) {
      alert('EmailJS not configured. Please set VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY');
      return;
    }

    setSendingEmail(true);
    try {
      const templateParams = {
        subject: 'Daily Clarity Analytics',
        message_html: generateEmailBody(),
        // you can add more template variables here (e.g. admin_email)
      } as Record<string, any>;

      await emailjs.send(serviceId, templateId, templateParams, publicKey);
      alert('Email sent successfully');
    } catch (err) {
      console.error('Email send error', err);
      alert('Failed to send email. See console for details.');
    } finally {
      setSendingEmail(false);
    }
  };

  const insights = [
    {
      text: 'Users spent 40% more time on the tax section before tooltip appeared.',
      type: 'warning',
    },
    {
      text: 'UI clarification reduced checkout hesitation by 32%.',
      type: 'success',
    },
    {
      text: 'Platform fee explanations decreased support tickets by 45%.',
      type: 'success',
    },
    {
      text: 'Cart abandonment dropped from 68% to 23% after implementing confusion detection.',
      type: 'success',
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/home')}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-sm text-muted-foreground">Clarity Guardian Analytics</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2" onClick={handleExport}>
              <Download className="w-4 h-4" />
              Export Report
            </Button>
            <Button variant="default" className="gap-2" onClick={handleSendEmail} disabled={sendingEmail}>
              {sendingEmail ? 'Sending...' : 'Send Report'}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* KPI Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {kpis.map((kpi, index) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card glass-card-hover rounded-2xl p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${kpi.positive ? 'bg-success/10' : 'bg-warning/10'
                  }`}>
                  <kpi.icon className={`w-6 h-6 ${kpi.positive ? 'text-success' : 'text-warning'}`} />
                </div>
                <span className={`text-sm font-medium px-2 py-1 rounded-full ${kpi.positive ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                  }`}>
                  {kpi.change}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-1">{kpi.label}</p>
              <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Heatmap Visualization */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card rounded-2xl p-6 mb-8"
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-bold text-foreground">Checkout Heatmap</h2>
              <p className="text-sm text-muted-foreground">Preview of selected page with click heatmap overlay</p>
            </div>
            <div className="flex items-center gap-2">
              <select value={selectedPage} onChange={(e) => setSelectedPage(e.target.value)} className="px-3 py-2 rounded-md border">
                <option value="/checkout">/checkout</option>
                <option value="/shop">/shop</option>
                <option value="/cart">/cart</option>
                <option value="/home">/home</option>
              </select>
              <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="px-2 py-2 rounded-md border" />
              <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="px-2 py-2 rounded-md border" />
              <Button onClick={() => loadHeatmap(selectedPage, fromDate || undefined, toDate || undefined)}>
                {loadingHeatmap ? 'Loading...' : 'Refresh'}
              </Button>
              <div className="flex items-center gap-2 px-3 py-2 rounded-md border">
                <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); if (e.target.checked) localStorage.setItem('clarity_consent', '1'); else localStorage.removeItem('clarity_consent'); }} />
                <span className="text-sm">Consent</span>
              </div>
            </div>
          </div>

          <div ref={pagePreviewRef as any} className="relative rounded-xl overflow-hidden mx-auto bg-secondary/50" style={{ maxWidth: 1100, width: '100%', height: 520 }}>
            {/* Simulated Checkout UI */}
            <div className="absolute inset-0 p-8 flex gap-8">
              <div className="flex-1 bg-card/50 rounded-xl p-4">
                <div className="h-6 w-32 bg-muted rounded mb-4" />
                <div className="space-y-3">
                  <div className="h-12 bg-muted/50 rounded" />
                  <div className="h-12 bg-muted/50 rounded" />
                  {/* Tax - High heat */}
                  <div className="relative h-12 bg-muted/50 rounded overflow-hidden">
                    <div className="absolute inset-0 bg-destructive/40 animate-pulse-slow" />
                    <span className="absolute inset-0 flex items-center justify-center text-xs text-foreground font-medium">
                      Tax Section - High Confusion
                    </span>
                  </div>
                  {/* Fee - Medium heat */}
                  <div className="relative h-12 bg-muted/50 rounded overflow-hidden">
                    <div className="absolute inset-0 bg-warning/40" />
                    <span className="absolute inset-0 flex items-center justify-center text-xs text-foreground font-medium">
                      Platform Fee - Medium
                    </span>
                  </div>
                  <div className="h-16 bg-muted/30 rounded" />
                </div>
              </div>
              <div className="flex-1 bg-card/50 rounded-xl p-4">
                <div className="h-6 w-32 bg-muted rounded mb-4" />
                <div className="space-y-3">
                  <div className="h-12 bg-muted/50 rounded" />
                  <div className="h-12 bg-muted/50 rounded" />
                  <div className="h-12 bg-muted/50 rounded" />
                  {/* Terms - Medium heat */}
                  <div className="relative h-8 bg-muted/50 rounded overflow-hidden">
                    <div className="absolute inset-0 bg-warning/30" />
                  </div>
                  {/* Pay button */}
                  <div className="relative h-14 bg-primary/30 rounded overflow-hidden">
                    <div className="absolute inset-0 bg-success/20" />
                    <span className="absolute inset-0 flex items-center justify-center text-xs text-foreground font-medium">
                      Pay Button - Low
                    </span>
                  </div>
                </div>
              </div>
            </div>
            {/* Legend */}
            <div className="absolute bottom-4 right-4 flex items-center gap-4 bg-card/80 backdrop-blur-sm rounded-lg px-4 py-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-success" />
                <span className="text-xs text-muted-foreground">Low</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-warning" />
                <span className="text-xs text-muted-foreground">Medium</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-destructive" />
                <span className="text-xs text-muted-foreground">High</span>
              </div>
            </div>
                    {/* Heatmap overlay */}
                    <div id="heatmapContainer" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', borderRadius: 12 }} />
          </div>
        </motion.div>

        {/* Charts Grid */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Line Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card rounded-2xl p-6"
          >
            <h3 className="text-lg font-bold text-foreground mb-4">Confusion Events Over Time</h3>
            <div className="h-64">
              <Line data={lineChartData} options={chartOptions} />
            </div>
          </motion.div>

          {/* Bar Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="glass-card rounded-2xl p-6"
          >
            <h3 className="text-lg font-bold text-foreground mb-4">Confusion by Checkout Zone</h3>
            <div className="h-64">
              <Bar data={barChartData} options={chartOptions} />
            </div>
          </motion.div>
        </div>

        {/* Additional Metrics */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Session Duration Histogram */}
          <div className="glass-card rounded-2xl p-6">
            <h4 className="text-md font-bold mb-3">Session Duration (s)</h4>
            <div className="h-48">
              <Plot data={[{ x: sessionDurations, type: 'histogram' }]} layout={{ autosize: true, margin: { t: 10, b: 30 } }} />
            </div>
          </div>

          {/* Scroll Depth Histogram */}
          <div className="glass-card rounded-2xl p-6">
            <h4 className="text-md font-bold mb-3">Scroll / Dwell (ms)</h4>
            <div className="h-48">
              <Plot data={[{ x: scrollDepths, type: 'histogram' }]} layout={{ autosize: true, margin: { t: 10, b: 30 } }} />
            </div>
          </div>

          {/* Funnel */}
          <div className="glass-card rounded-2xl p-6">
            <h4 className="text-md font-bold mb-3">Checkout Funnel</h4>
            <div className="h-48 flex items-center justify-center">
              <Plot
                data={[{ type: 'funnel', y: funnelData.steps, x: funnelData.values }]}
                layout={{ autosize: true, margin: { t: 10, b: 30 } }}
              />
            </div>
          </div>
        </div>

        {/* Confusion Matrix temporarily disabled — seed available at supabase_seed_confusion.sql */}

        {/* 3D Scatter */}
        <motion.div className="glass-card rounded-2xl p-6 mb-8">
          <h3 className="text-lg font-bold text-foreground mb-4 text-center">3D Click Scatter (x,y,time)</h3>
          <div className="flex justify-center">
            <div style={{ width: 900, height: 520 }}>
              <Plot
                data={[
                  {
                    x: plotlyPoints.x,
                    y: plotlyPoints.y,
                    z: plotlyPoints.z,
                    mode: 'markers',
                    marker: { size: 4, color: plotlyPoints.z, colorscale: 'Viridis' },
                    type: 'scatter3d',
                  },
                ]}
                layout={{ width: 900, height: 520, margin: { t: 10, b: 30 } }}
              />
            </div>
          </div>
        </motion.div>

        {/* Comparison Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="glass-card rounded-2xl p-6 mb-8"
        >
          <h3 className="text-lg font-bold text-foreground mb-4">Time to Checkout: Before vs After UI Help (seconds)</h3>
          <div className="h-64">
            <Bar data={comparisonChartData} options={chartOptions} />
          </div>
        </motion.div>

        {/* Insights Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="glass-card rounded-2xl p-6"
        >
          <h3 className="text-lg font-bold text-foreground mb-4">AI-Generated Insights</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {insights.map((insight, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl border ${insight.type === 'success' ? 'bg-success/5 border-success/20' : 'bg-warning/5 border-warning/20'}`}
              >
                <p className="text-sm text-foreground">{insight.text}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </main>

      {/* Persistent Chat Toggle Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowHelpChat(true)}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full gradient-primary shadow-lg flex items-center justify-center text-primary-foreground hover:shadow-xl transition-shadow"
      >
        <MessageCircle className="w-8 h-8" />
      </motion.button>

      <AnimatePresence>
        {showHelpChat && (
          <ClarityAssistant
            isOpen={showHelpChat}
            onClose={() => setShowHelpChat(false)}
            activeContext={null}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
