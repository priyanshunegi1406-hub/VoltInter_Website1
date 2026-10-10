import React, { useState } from 'react';
import { Sliders, ShieldCheck, Cpu, HardDrive, Zap, Info, RotateCcw, Check } from 'lucide-react';

const DEFAULT_SETTINGS = {
  mode: 'adaptive',
  cpu_pressure_threshold: 75.0,
  min_ram_gb: 2.0,
  max_concurrent_requests: 4,
  token_budget: 1024,
  request_timeout_seconds: 30.0,
  enable_prompt_classification: true,
  benchmark_repetitions: 2
};

export const AdaptiveSettings: React.FC = () => {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('voltinfer_controller_settings');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return DEFAULT_SETTINGS;
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('voltinfer_controller_settings', JSON.stringify(settings));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem('voltinfer_controller_settings', JSON.stringify(DEFAULT_SETTINGS));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-8 pb-16 max-w-4xl mx-auto font-sans">
      
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-white/[0.08] relative overflow-hidden bg-[#090D15]/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3 font-display">
              <Sliders className="w-8 h-8 text-[#FF8800]" />
              <span>Adaptive Controller Configuration</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
              Fine-tune hardware backpressure limits, token allocation ceilings, and prompt classification heuristics.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="px-4 py-2.5 rounded-xl bg-[#06080E] hover:bg-[#101625] border border-white/10 text-slate-300 text-xs font-semibold flex items-center gap-2 transition-colors self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-3">
          <Check className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>Controller configuration saved and applied to active inference proxy pipelines.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Core Strategy */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/[0.08] space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 pb-4 border-b border-white/[0.06] font-display">
            <Zap className="w-4 h-4 text-[#FF8800]" />
            <span>Serving Strategy & Mode</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              onClick={() => setSettings({ ...settings, mode: 'adaptive' })}
              className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                settings.mode === 'adaptive'
                  ? 'bg-[#101625] border-[#FF8800] shadow-xl shadow-[#FF8800]/10'
                  : 'bg-[#06080E] border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-[#FFA23A]">Adaptive Mode</span>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#FF8800]/20 text-[#FFA23A] font-bold">RECOMMENDED</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Dynamically tunes generation token budgets based on prompt complexity and thermal/memory backpressure metrics.
              </p>
            </div>

            <div
              onClick={() => setSettings({ ...settings, mode: 'baseline' })}
              className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                settings.mode === 'baseline'
                  ? 'bg-[#151C2C] border-purple-400/80 shadow-xl shadow-purple-500/10'
                  : 'bg-[#06080E] border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-purple-300">Baseline Mode</span>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-400 font-bold">STATIC</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Applies static maximal token buffers without hardware pressure evaluation or cognitive complexity budgeting.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#06080E] border border-white/[0.06]">
            <input
              type="checkbox"
              id="enable_classifier"
              checked={settings.enable_prompt_classification}
              onChange={(e) => setSettings({ ...settings, enable_prompt_classification: e.target.checked })}
              className="w-4 h-4 text-[#FF8800] rounded focus:ring-0 accent-[#FF8800]"
            />
            <label htmlFor="enable_classifier" className="text-xs text-slate-300 cursor-pointer">
              <span className="font-semibold text-white block">Enable Multi-Tier Prompt Complexity Classifier</span>
              <span className="block text-[11px] text-slate-400 mt-0.5">
                Classifies queries into LOW (256 tokens), MEDIUM (768 tokens), or HIGH (1536 tokens).
              </span>
            </label>
          </div>
        </div>

        {/* Hardware Pressure Thresholds */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/[0.08] space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 pb-4 border-b border-white/[0.06] font-display">
            <Cpu className="w-4 h-4 text-[#FF8800]" />
            <span>Hardware Telemetry Thresholds</span>
          </h2>

          <div className="space-y-5">
            <div>
              <div className="flex justify-between items-center text-xs font-medium text-slate-300 mb-2">
                <span>CPU Pressure Throttle Threshold (%)</span>
                <span className="font-mono text-[#FFA23A] font-bold text-sm">{settings.cpu_pressure_threshold}%</span>
              </div>
              <input
                type="range"
                min="20"
                max="95"
                step="5"
                value={settings.cpu_pressure_threshold}
                onChange={(e) => setSettings({ ...settings, cpu_pressure_threshold: parseFloat(e.target.value) })}
                className="w-full h-2 bg-[#06080E] rounded-lg appearance-none cursor-pointer accent-[#FF8800]"
              />
              <span className="text-[10px] text-slate-500 block mt-1.5">
                When measured CPU load exceeds this value, inference max tokens are throttled by 25%.
              </span>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs font-medium text-slate-300 mb-2">
                <span>Minimum Available RAM Threshold (GB)</span>
                <span className="font-mono text-[#FFA23A] font-bold text-sm">{settings.min_ram_gb} GB</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="16.0"
                step="0.5"
                value={settings.min_ram_gb}
                onChange={(e) => setSettings({ ...settings, min_ram_gb: parseFloat(e.target.value) })}
                className="w-full h-2 bg-[#06080E] rounded-lg appearance-none cursor-pointer accent-[#FF8800]"
              />
              <span className="text-[10px] text-slate-500 block mt-1.5">
                If free physical RAM falls below this limit, memory backpressure mitigations engage.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Max Generation Token Budget
                </label>
                <input
                  type="number"
                  min="64"
                  max="4096"
                  step="64"
                  value={settings.token_budget}
                  onChange={(e) => setSettings({ ...settings, token_budget: parseInt(e.target.value) || 1024 })}
                  className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-[#FF8800]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Max Concurrent Requests
                </label>
                <input
                  type="number"
                  min="1"
                  max="16"
                  value={settings.max_concurrent_requests}
                  onChange={(e) => setSettings({ ...settings, max_concurrent_requests: parseInt(e.target.value) || 4 })}
                  className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-sm text-white font-mono focus:outline-none focus:border-[#FF8800]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Feature Transparency Card */}
        <div className="p-4 rounded-2xl bg-[#090D16] border border-white/[0.08] text-xs text-slate-400 flex items-start gap-3">
          <Info className="w-4 h-4 text-[#FF8800] shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-semibold text-slate-200 block mb-0.5">Hardware Capability Notice:</span>
            VoltInfer intentionally exposes only settings supported by the host runtime. Advanced GPU-specific features like dynamic tensor parallel sharding require NVML hardware acceleration and are safely bypassed on CPU installations.
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#FF8800] via-[#FF6B00] to-[#FF5500] hover:from-[#FFA23A] hover:to-[#FF6B00] text-black font-bold text-sm shadow-xl shadow-[#FF6B00]/25 transition-all hover:scale-[1.01] active:scale-[0.98] border border-orange-200/30"
          >
            Apply Controller Configuration
          </button>
        </div>
      </form>
    </div>
  );
};
