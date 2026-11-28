import React, { useState, useEffect, useMemo } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { NfcProfile } from '../types/nfc';
import { nfcService, isSupabaseConfigured, AnalyticsScanEntry } from '../services/nfcService';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  BarChart3, 
  TrendingUp, 
  Smartphone, 
  Monitor, 
  Calendar, 
  RefreshCw, 
  Database, 
  Zap, 
  Sparkles,
  Layers,
  ArrowUpRight
} from 'lucide-react';

interface DashboardWidgetProps {
  profiles: NfcProfile[];
  activeProfileId?: string;
  onProfileSelect?: (profileId: string) => void;
}

interface DailyAggregatedPoint {
  dateKey: string;
  displayDate: string;
  total: number;
  mobile: number;
  desktop: number;
}

export const DashboardWidget: React.FC<DashboardWidgetProps> = ({
  profiles,
  activeProfileId,
  onProfileSelect
}) => {
  const [selectedProfileScope, setSelectedProfileScope] = useState<string>(activeProfileId || 'all');
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [rawScans, setRawScans] = useState<AnalyticsScanEntry[]>([]);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Sync with prop when activeProfileId changes externally
  useEffect(() => {
    if (activeProfileId) {
      setSelectedProfileScope(activeProfileId);
    }
  }, [activeProfileId]);

  // Load 30-day analytics data from Supabase / nfcService
  const loadAnalytics = async () => {
    setIsRefreshing(true);
    try {
      const targetIds = selectedProfileScope === 'all' 
        ? profiles.map(p => p.id) 
        : [selectedProfileScope];

      const data = await nfcService.getAnalyticsLast30Days(targetIds);
      setRawScans(data);
    } catch (err) {
      console.warn('Failed to fetch 30-day analytics:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [selectedProfileScope, profiles]);

  // Listen to real-time antenna scan events
  useEffect(() => {
    const handleUpdate = () => {
      loadAnalytics();
    };
    window.addEventListener('htc_nfc_update', handleUpdate);
    return () => window.removeEventListener('htc_nfc_update', handleUpdate);
  }, [selectedProfileScope, profiles]);

  // Aggregate raw scans into 30 consecutive calendar days
  const chartData: DailyAggregatedPoint[] = useMemo(() => {
    const points: DailyAggregatedPoint[] = [];
    const now = new Date();

    // Build map of the last 30 days
    const dayMap = new Map<string, { mobile: number; desktop: number }>();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dayMap.set(key, { mobile: 0, desktop: 0 });
    }

    // Bucket raw scans
    rawScans.forEach(scan => {
      if (!scan.scanned_at) return;
      const scanDateKey = scan.scanned_at.split('T')[0];
      if (dayMap.has(scanDateKey)) {
        const current = dayMap.get(scanDateKey)!;
        if (scan.device_type === 'desktop') {
          current.desktop += 1;
        } else {
          current.mobile += 1;
        }
      }
    });

    // Convert map to sorted recharts array
    dayMap.forEach((counts, dateKey) => {
      const parts = dateKey.split('-');
      // Format as "Nov 3" or "03 Nov"
      const dateObj = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      const displayDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      points.push({
        dateKey,
        displayDate,
        total: counts.mobile + counts.desktop,
        mobile: counts.mobile,
        desktop: counts.desktop,
      });
    });

    return points;
  }, [rawScans]);

  // Key KPI metrics computed over the last 30 days
  const metrics = useMemo(() => {
    let totalScans = 0;
    let mobileTaps = 0;
    let desktopScans = 0;
    let peakDayTotal = 0;
    let peakDayDate = '';
    let activeDaysCount = 0;

    chartData.forEach(p => {
      totalScans += p.total;
      mobileTaps += p.mobile;
      desktopScans += p.desktop;
      if (p.total > peakDayTotal) {
        peakDayTotal = p.total;
        peakDayDate = p.displayDate;
      }
      if (p.total > 0) activeDaysCount++;
    });

    const mobileRatio = totalScans > 0 ? Math.round((mobileTaps / totalScans) * 100) : 92;
    const dailyAverage = (totalScans / 30).toFixed(1);

    return {
      totalScans,
      mobileTaps,
      desktopScans,
      mobileRatio,
      dailyAverage,
      peakDayTotal,
      peakDayDate: peakDayDate || 'Recent',
      activeDaysCount
    };
  }, [chartData]);

  // Current scope profile name
  const currentProfileName = useMemo(() => {
    if (selectedProfileScope === 'all') return 'All User Profiles';
    const prof = profiles.find(p => p.id === selectedProfileScope);
    return prof ? `${prof.full_name} (/${prof.slug})` : 'Selected Profile';
  }, [selectedProfileScope, profiles]);

  // Active theme color
  const activeColor = useMemo(() => {
    if (selectedProfileScope === 'all') return '#FF6B00';
    const prof = profiles.find(p => p.id === selectedProfileScope);
    return prof?.theme_color || '#FF6B00';
  }, [selectedProfileScope, profiles]);

  // Custom Recharts Tooltip (Theme-aware)
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as DailyAggregatedPoint;
      return (
        <div className="bg-white/95 dark:bg-[#090D18]/95 border border-slate-200 dark:border-white/20 p-3 rounded-2xl shadow-xl backdrop-blur-md text-xs space-y-2">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-1.5">
            <span className="font-bold text-slate-900 dark:text-white font-mono">{data.displayDate}</span>
            <Badge variant="outline" className="text-[10px] border-[#FF6B00]/40 text-[#D45500] dark:text-[#FFA149]">
              {data.total} {data.total === 1 ? 'tap' : 'taps'}
            </Badge>
          </div>
          <div className="space-y-1 font-mono text-[11px]">
            <div className="flex items-center justify-between gap-3 text-emerald-600 dark:text-emerald-400">
              <span className="flex items-center gap-1">
                <Smartphone className="w-3 h-3" />
                <span>Mobile NFC:</span>
              </span>
              <span className="font-bold">{data.mobile}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-cyan-600 dark:text-cyan-400">
              <span className="flex items-center gap-1">
                <Monitor className="w-3 h-3" />
                <span>Desktop QR:</span>
              </span>
              <span className="font-bold">{data.desktop}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card glow className="p-5 sm:p-7 space-y-6 bg-white/95 dark:bg-[#090D18]/90 border border-slate-200 dark:border-white/10 rounded-3xl">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="w-9 h-9 rounded-xl bg-[#FF6B00]/10 dark:bg-[#FF6B00]/15 border border-[#FF6B00]/30 flex items-center justify-center text-[#FF6B00] dark:text-[#FF8A33]">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                30-Day NFC Scan Frequency
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Live antenna tap &amp; QR telemetry from Supabase <span className="text-[#D45500] dark:text-[#FF8A33] font-mono">analytics</span> table.
              </p>
            </div>
          </div>
        </div>

        {/* Controls: Profile Scope Selector & View Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Profile Dropdown */}
          <div className="relative">
            <select
              value={selectedProfileScope}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedProfileScope(val);
                if (onProfileSelect && val !== 'all') onProfileSelect(val);
              }}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#111726] hover:bg-slate-50 dark:hover:bg-[#182035] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white text-xs font-medium cursor-pointer focus:border-[#FF6B00] focus:outline-hidden shadow-xs"
            >
              <option value="all" className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white">All User Profiles ({profiles.length})</option>
              {profiles.map(p => (
                <option key={p.id} value={p.id} className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white">
                  {p.full_name} (/{p.slug})
                </option>
              ))}
            </select>
          </div>

          {/* Chart Type Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-xs">
            <button
              type="button"
              onClick={() => setChartType('area')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                chartType === 'area'
                  ? 'bg-[#FF6B00] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Area Wave
            </button>
            <button
              type="button"
              onClick={() => setChartType('bar')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                chartType === 'bar'
                  ? 'bg-[#FF6B00] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Daily Bar
            </button>
          </div>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={loadAnalytics}
            disabled={isRefreshing}
            className="p-2 rounded-xl bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer disabled:opacity-50"
            title="Refresh 30-Day Telemetry"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#FF6B00]' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Stat Ribbons */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span>30-Day Scans</span>
            <TrendingUp className="w-3.5 h-3.5 text-[#FF6B00]" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono">
            {metrics.totalScans}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1 flex items-center gap-1">
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{metrics.dailyAverage}</span>
            <span>daily avg volume</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span>Mobile NFC Tap</span>
            <Smartphone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
            {metrics.mobileRatio}%
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1">
            {metrics.mobileTaps} smartphone antenna taps
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span>Peak Activity</span>
            <Zap className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-300 font-mono">
            {metrics.peakDayTotal} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">taps</span>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-1">
            Recorded on {metrics.peakDayDate}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span>Scope &amp; Source</span>
            <Database className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white truncate font-mono mt-1">
            {currentProfileName}
          </div>
          <div className="text-[10px] font-mono mt-1 flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${isSupabaseConfigured ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
            <span className="text-slate-500 dark:text-slate-400">
              {isSupabaseConfigured ? 'Supabase Table Live' : 'Supabase Schema Parity'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Recharts Chart View */}
      <div className="pt-2">
        <div className="h-72 sm:h-80 w-full">
          {isLoading ? (
            <div className="w-full h-full flex flex-col items-center justify-center space-y-3">
              <RefreshCw className="w-8 h-8 text-[#FF6B00] animate-spin" />
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">Querying Supabase 30-day analytics...</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'area' ? (
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="nfcWaveGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={activeColor} stopOpacity={0.45} />
                      <stop offset="95%" stopColor={activeColor} stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="mobileGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" vertical={false} />
                  <XAxis 
                    dataKey="displayDate" 
                    stroke="#64748b" 
                    fontSize={10}
                    tickLine={false}
                    interval={3}
                  />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={10} 
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Total Taps"
                    stroke={activeColor}
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#nfcWaveGradient)"
                    activeDot={{ r: 5, fill: '#fff', stroke: activeColor, strokeWidth: 2 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="mobile"
                    name="Mobile Antenna"
                    stroke="#10B981"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    fillOpacity={1}
                    fill="url(#mobileGrad)"
                  />
                </AreaChart>
              ) : (
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" vertical={false} />
                  <XAxis 
                    dataKey="displayDate" 
                    stroke="#64748b" 
                    fontSize={10}
                    tickLine={false}
                    interval={3}
                  />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={10} 
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    wrapperStyle={{ fontSize: 11, paddingTop: 10 }} 
                    formatter={(val) => <span className="text-slate-700 dark:text-slate-300 font-mono text-xs">{val}</span>} 
                  />
                  <Bar dataKey="mobile" name="Mobile NFC Tap" fill="#10B981" radius={[4, 4, 0, 0]} stackId="a" />
                  <Bar dataKey="desktop" name="Desktop QR Scan" fill="#06B6D4" radius={[4, 4, 0, 0]} stackId="a" />
                </BarChart>
              )}
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Legend & Telemetry Insights Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-white/10 text-xs font-mono text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: activeColor }} />
            <span>Total Scan Volume</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Mobile NFC Tap</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
            <span>Desktop QR Scan</span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>Last 30 Calendar Days Tracking</span>
        </div>
      </div>
    </Card>
  );
};

export default DashboardWidget;
