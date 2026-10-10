import React, { useState, useEffect } from 'react';
import { 
  Laptop, 
  Activity, 
  Gauge, 
  Zap, 
  Clock, 
  TrendingDown, 
  Cpu, 
  HardDrive, 
  Sliders, 
  Boxes,
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { DashboardSummary } from '../types';
import { api } from '../services/api';

interface DashboardProps {
  onNavigate: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchSummary = async () => {
      try {
        const data = await api.getDashboardSummary();
        if (isMounted) {
          setSummary(data);
          setError(null);
        }
      } catch (err: any) {
        if (isMounted) setError(err.message || 'Failed to load dashboard metrics.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSummary();
    const interval = setInterval(fetchSummary, 6000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  if (loading && !summary) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-2 border-[#FF8800] border-t-transparent rounded-full animate-spin shadow-lg shadow-[#FF8800]/20" />
          <span className="text-xs font-mono text-amber-500 font-semibold tracking-wider">
            Loading VoltInfer Telemetry...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 font-sans">
      
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 sm:p-8 rounded-3xl glass-panel border border-white/[0.08] relative overflow-hidden bg-[#090D15]/80">
        
        {/* Subtle background glow */}
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#FF6B00]/10 blur-[80px] pointer-events-none rounded-full" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121826] border border-[#FF8800]/30 text-[11px] font-mono text-[#FFA23A] mb-3 shadow-inner">
            <span className="w-2 h-2 rounded-full bg-[#FF8800] animate-pulse" />
            <span className="font-semibold uppercase tracking-wider">TELEMETRY SENSORS ACTIVE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-display">
            Hardware & Energy Overview
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-xl leading-relaxed">
            Real-time inference telemetry, adaptive throttling status, and calibrated wall-energy observations.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <button
            onClick={() => onNavigate('benchmarks')}
            className="px-4 py-2.5 bg-gradient-to-r from-[#FF8800] to-[#FF6B00] hover:from-[#FFA23A] hover:to-[#FF6B00] text-black font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-[#FF6B00]/25 flex items-center gap-2 transition-all hover:scale-[1.02] border border-orange-200/30 active:scale-[0.98]"
          >
            <Gauge className="w-4 h-4 text-black stroke-[2.5]" />
            <span>Launch Benchmark</span>
          </button>
          <button
            onClick={() => onNavigate('integrations')}
            className="px-4 py-2.5 bg-[#101625] hover:bg-[#161F33] border border-white/10 text-slate-200 font-semibold text-xs sm:text-sm rounded-xl transition-all"
          >
            Add Software
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Device Stats */}
        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider font-mono">Registered Devices</span>
            <div className="p-2 rounded-xl bg-orange-500/10 text-[#FF8800] border border-orange-500/20">
              <Laptop className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">
            {summary?.total_devices ?? 0}
          </div>
          <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-400">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
            <span>{summary?.active_devices ?? 0} verified active</span>
          </div>
        </div>

        {/* Benchmark Runs */}
        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider font-mono">Benchmark Runs</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">
            {summary?.total_benchmarks ?? 0}
          </div>
          <div className="mt-2.5 text-xs text-slate-400">
            Comparative baseline vs. adaptive
          </div>
        </div>

        {/* Energy Savings % */}
        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider font-mono">Energy Reduction</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono">
            {summary?.energy_saved_percent !== null && summary?.energy_saved_percent !== undefined ? (
              <span className="text-emerald-400">
                {summary.energy_saved_percent > 0 ? `-${summary.energy_saved_percent}%` : `${summary.energy_saved_percent}%`}
              </span>
            ) : (
              <span className="text-slate-500 text-xl font-normal">Pending</span>
            )}
          </div>
          <div className="mt-2.5 text-xs text-slate-400">
            {summary?.energy_diff_joules !== null && summary?.energy_diff_joules !== undefined ? (
              <span className="text-slate-300 font-medium">Δ {summary.energy_diff_joules} Joules</span>
            ) : (
              <span>Requires dual-mode benchmark</span>
            )}
          </div>
        </div>

        {/* Average Latency */}
        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider font-mono">Average Latency</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">
            {summary?.average_latency_ms !== null && summary?.average_latency_ms !== undefined ? (
              `${summary.average_latency_ms} ms`
            ) : (
              <span className="text-slate-500 text-xl font-normal">Pending</span>
            )}
          </div>
          <div className="mt-2.5 text-xs text-slate-400">
            End-to-end token latency
          </div>
        </div>

      </div>

      {/* Energy Comparison & Live Telemetry Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Cumulative Energy Observations */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08] relative">
          <h2 className="text-base font-bold text-white flex items-center gap-2 mb-5 font-display">
            <Zap className="w-4 h-4 text-[#FF8800]" />
            <span>Cumulative Energy Observations</span>
          </h2>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#06080E] border border-white/[0.06]">
              <span className="text-xs text-slate-400 uppercase font-mono font-medium">Baseline Energy</span>
              <div className="mt-2 text-2xl font-bold font-mono text-slate-300">
                {summary?.baseline_energy_joules !== null && summary?.baseline_energy_joules !== undefined ? (
                  `${summary.baseline_energy_joules.toFixed(1)} J`
                ) : (
                  <span className="text-slate-600 text-sm">No data</span>
                )}
              </div>
              <span className="text-[10px] text-slate-500 block mt-1">Unconstrained token ceiling</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#0E1422] border border-[#FF8800]/30 shadow-inner">
              <span className="text-xs text-amber-500/90 uppercase font-mono font-medium">Adaptive Energy</span>
              <div className="mt-2 text-2xl font-bold font-mono text-[#FFA23A]">
                {summary?.adaptive_energy_joules !== null && summary?.adaptive_energy_joules !== undefined ? (
                  `${summary.adaptive_energy_joules.toFixed(1)} J`
                ) : (
                  <span className="text-slate-600 text-sm">No data</span>
                )}
              </div>
              <span className="text-[10px] text-amber-500/70 block mt-1">Hardware & complexity bounded</span>
            </div>
          </div>

          <div className="mt-5 p-3.5 rounded-2xl bg-[#090D16] border border-white/[0.06] text-xs text-slate-400 leading-relaxed">
            <span className="text-amber-400 font-semibold block mb-0.5">Energy Calculation Formula:</span>
            Joules = ΔWh × 3600. When physical meters are logged, data is classified as <strong className="text-white">Measured</strong>. Host TDP algorithms supply <strong className="text-white">Estimated</strong> values.
          </div>
        </div>

        {/* Current Host Telemetry Status */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08] relative">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-white flex items-center gap-2 font-display">
              <Cpu className="w-4 h-4 text-[#FF8800]" />
              <span>Current Host Telemetry</span>
            </h2>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold">
              {summary?.hardware_status?.system_pressure_state ?? 'Normal'} Pressure
            </span>
          </div>

          {summary?.hardware_status ? (
            <div className="space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#06080E] border border-white/[0.06]">
                <span className="text-slate-400">CPU Load (Measured):</span>
                <span className="text-white font-bold">{summary.hardware_status.cpu_percent.value ?? 'N/A'}%</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#06080E] border border-white/[0.06]">
                <span className="text-slate-400">RAM Available (Measured):</span>
                <span className="text-white font-bold">
                  {summary.hardware_status.ram_available_gb.value ?? 'N/A'} GB / {summary.hardware_status.ram_total_gb.value ?? 'N/A'} GB
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#06080E] border border-white/[0.06]">
                <span className="text-slate-400">Power Draw (Estimated):</span>
                <span className="text-[#FFA23A] font-bold">{summary.hardware_status.power_watts.value ?? 'N/A'} W</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#06080E] border border-white/[0.06]">
                <span className="text-slate-400">In-Flight Inference:</span>
                <span className="text-slate-300 font-semibold">{summary.hardware_status.active_requests} requests</span>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-500 font-mono py-8 text-center">No telemetry signal detected.</div>
          )}

          <div className="mt-5 flex justify-end">
            <button
              onClick={() => onNavigate('hardware')}
              className="text-xs text-[#FF8800] hover:text-amber-300 font-semibold flex items-center gap-1.5 transition-colors"
            >
              <span>View full telemetry details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      {/* Recent Activity Table */}
      <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08]">
        <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4 font-display">
          <Activity className="w-4 h-4 text-purple-400" />
          <span>Recent Activity & Verification Log</span>
        </h2>

        {summary?.recent_activity && summary.recent_activity.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase bg-[#06080E] text-slate-400 font-mono">
                <tr>
                  <th className="py-3 px-4">Event Type</th>
                  <th className="py-3 px-4">Verification Status</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {summary.recent_activity.map((act) => (
                  <tr key={act.id} className="hover:bg-[#101625]/40 transition-colors">
                    <td className="py-3 px-4 font-semibold uppercase text-slate-200">
                      {act.event_type}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                        act.status === 'verified'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {act.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 font-mono">
                      {new Date(act.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-slate-400 font-mono max-w-xs truncate">
                      {JSON.stringify(act.details)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-10 text-center text-xs text-slate-500 font-mono">
            No installation or activation events recorded yet.
          </div>
        )}
      </div>

    </div>
  );
};
