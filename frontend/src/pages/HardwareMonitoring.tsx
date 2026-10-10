import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Cpu, 
  HardDrive, 
  Flame, 
  Zap, 
  Layers, 
  Clock, 
  RefreshCw,
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { HardwareTelemetry } from '../types';
import { api } from '../services/api';

export const HardwareMonitoring: React.FC = () => {
  const [telemetry, setTelemetry] = useState<HardwareTelemetry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTelemetry = async () => {
    try {
      const data = await api.getTelemetry();
      setTelemetry(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to poll telemetry sensors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 3000);
    return () => clearInterval(interval);
  }, []);

  const getBadgeStyle = (type: string) => {
    switch (type) {
      case 'Measured':
        return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
      case 'Estimated':
        return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
      case 'Simulated':
        return 'bg-purple-500/20 text-purple-400 border border-purple-500/30';
      default:
        return 'bg-slate-800 text-slate-400 border border-white/10';
    }
  };

  return (
    <div className="space-y-8 pb-16 font-sans">
      
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-white/[0.08] relative overflow-hidden bg-[#090D15]/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3 font-display">
              <Activity className="w-8 h-8 text-[#FF8800]" />
              <span>Real-Time Hardware Telemetry</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
              Physical host sensor observation, thermal modeling, and verified accuracy ratings.
            </p>
          </div>

          <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#06080E] border border-white/10 self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-[#FF8800] animate-pulse" />
            <span className="text-xs font-mono text-slate-300 font-semibold">Sensor sampling: 3s</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Sensor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* CPU Utilization */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5 text-white font-bold text-base font-display">
                <Cpu className="w-5 h-5 text-[#FF8800]" />
                <span>CPU Utilization</span>
              </div>
              <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-semibold uppercase ${getBadgeStyle(telemetry?.cpu_percent.reading_type || 'Unavailable')}`}>
                {telemetry?.cpu_percent.reading_type || 'Unavailable'}
              </span>
            </div>

            <div className="text-4xl font-extrabold font-mono text-white mb-3">
              {telemetry?.cpu_percent.value !== null && telemetry?.cpu_percent.value !== undefined
                ? `${telemetry.cpu_percent.value}%`
                : 'Unavailable'}
            </div>

            <div className="w-full bg-[#06080E] h-2.5 rounded-full overflow-hidden border border-white/[0.06]">
              <div
                className="h-full bg-gradient-to-r from-[#FF8800] to-[#FF5500] rounded-full transition-all duration-500 shadow-[0_0_10px_#FF8800]"
                style={{ width: `${Math.min(100, telemetry?.cpu_percent.value || 0)}%` }}
              />
            </div>
          </div>

          <p className="mt-5 text-[11px] text-slate-400 leading-relaxed font-sans">
            {telemetry?.cpu_percent.notes || 'Operating system processor load across logical threads.'}
          </p>
        </div>

        {/* Physical RAM */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5 text-white font-bold text-base font-display">
                <HardDrive className="w-5 h-5 text-amber-400" />
                <span>Physical Memory</span>
              </div>
              <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-semibold uppercase ${getBadgeStyle(telemetry?.ram_percent.reading_type || 'Unavailable')}`}>
                {telemetry?.ram_percent.reading_type || 'Unavailable'}
              </span>
            </div>

            <div className="text-4xl font-extrabold font-mono text-white mb-3">
              {telemetry?.ram_available_gb.value !== null && telemetry?.ram_available_gb.value !== undefined
                ? `${telemetry.ram_available_gb.value} GB`
                : 'Unavailable'}
            </div>

            <div className="w-full bg-[#06080E] h-2.5 rounded-full overflow-hidden border border-white/[0.06]">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-500 shadow-[0_0_10px_#F59E0B]"
                style={{ width: `${Math.min(100, telemetry?.ram_percent.value || 0)}%` }}
              />
            </div>
          </div>

          <div className="mt-5 flex justify-between text-[11px] text-slate-400 font-mono">
            <span>Used: {telemetry?.ram_percent.value}%</span>
            <span>Total: {telemetry?.ram_total_gb.value} GB</span>
          </div>
        </div>

        {/* Power Model */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5 text-white font-bold text-base font-display">
                <Zap className="w-5 h-5 text-[#FFA23A]" />
                <span>Host Power Draw</span>
              </div>
              <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-semibold uppercase ${getBadgeStyle(telemetry?.power_watts.reading_type || 'Unavailable')}`}>
                {telemetry?.power_watts.reading_type || 'Unavailable'}
              </span>
            </div>

            <div className="text-4xl font-extrabold font-mono text-[#FFA23A] mb-3">
              {telemetry?.power_watts.value !== null && telemetry?.power_watts.value !== undefined
                ? `${telemetry.power_watts.value} W`
                : 'Unavailable'}
            </div>

            <div className="w-full bg-[#06080E] h-2.5 rounded-full overflow-hidden border border-white/[0.06]">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-[#FF8800] to-[#FF5500] rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, ((telemetry?.power_watts.value || 15) / 65) * 100)}%` }}
              />
            </div>
          </div>

          <p className="mt-5 text-[11px] text-slate-400 leading-relaxed font-sans">
            {telemetry?.power_watts.notes}
          </p>
        </div>

        {/* Dedicated GPU */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5 text-white font-bold text-base font-display">
                <Layers className="w-5 h-5 text-purple-400" />
                <span>Discrete GPU</span>
              </div>
              <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-semibold uppercase ${getBadgeStyle(telemetry?.gpu_percent.reading_type || 'Unavailable')}`}>
                {telemetry?.gpu_percent.reading_type || 'Unavailable'}
              </span>
            </div>

            <div className="text-4xl font-extrabold font-mono text-slate-400 mb-3">
              {telemetry?.gpu_percent.value !== null && telemetry?.gpu_percent.value !== undefined
                ? `${telemetry.gpu_percent.value}%`
                : 'Unavailable'}
            </div>
          </div>

          <p className="mt-5 text-[11px] text-slate-400 leading-relaxed font-sans">
            {telemetry?.gpu_percent.notes}
          </p>
        </div>

        {/* Temperature */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5 text-white font-bold text-base font-display">
                <Flame className="w-5 h-5 text-rose-400" />
                <span>Package Thermal</span>
              </div>
              <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-semibold uppercase ${getBadgeStyle(telemetry?.temperature_celsius.reading_type || 'Unavailable')}`}>
                {telemetry?.temperature_celsius.reading_type || 'Unavailable'}
              </span>
            </div>

            <div className="text-4xl font-extrabold font-mono text-slate-300 mb-3">
              {telemetry?.temperature_celsius.value !== null && telemetry?.temperature_celsius.value !== undefined
                ? `${telemetry.temperature_celsius.value} °C`
                : 'Unavailable'}
            </div>
          </div>

          <p className="mt-5 text-[11px] text-slate-400 leading-relaxed font-sans">
            {telemetry?.temperature_celsius.notes}
          </p>
        </div>

        {/* In-Flight Concurrency */}
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5 text-white font-bold text-base font-display">
                <Clock className="w-5 h-5 text-emerald-400" />
                <span>Inference Concurrency</span>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold">
                ACTIVE
              </span>
            </div>

            <div className="text-4xl font-extrabold font-mono text-white mb-3">
              {telemetry?.active_requests ?? 0} active
            </div>
          </div>

          <div className="mt-5 flex justify-between text-[11px] text-slate-400 font-mono">
            <span>Queue depth: {telemetry?.queue_length ?? 0}</span>
            <span>State: {telemetry?.system_pressure_state ?? 'Normal'}</span>
          </div>
        </div>

      </div>

      {/* Educational Accuracy Classification Card */}
      <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08]">
        <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4 font-display">
          <HelpCircle className="w-4 h-4 text-[#FF8800]" />
          <span>Telemetry Accuracy Classification Guide</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-4 rounded-2xl bg-[#06080E] border border-emerald-500/30">
            <span className="text-emerald-400 font-bold block mb-1">MEASURED</span>
            <p className="text-slate-400 text-[11px] font-sans leading-relaxed">
              Direct physical sensor or OS kernel sampling (e.g., psutil CPU/RAM metrics or wall power-meter readings).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#06080E] border border-amber-500/30">
            <span className="text-amber-400 font-bold block mb-1">ESTIMATED</span>
            <p className="text-slate-400 text-[11px] font-sans leading-relaxed">
              Mathematical thermal/power models derived from measured CPU load and TDP curves.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#06080E] border border-purple-500/30">
            <span className="text-purple-400 font-bold block mb-1">SIMULATED</span>
            <p className="text-slate-400 text-[11px] font-sans leading-relaxed">
              Synthetic mock workloads executed for offline deterministic evaluation.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#06080E] border border-white/10">
            <span className="text-slate-400 font-bold block mb-1">UNAVAILABLE</span>
            <p className="text-slate-500 text-[11px] font-sans leading-relaxed">
              Physical sensor is absent, unpowered, or restricted by OS driver permissions. Never fabricated as zero.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
