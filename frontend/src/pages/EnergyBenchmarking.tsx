import React, { useState, useEffect } from 'react';
import { 
  Gauge, 
  Play, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Zap, 
  Clock, 
  Sliders, 
  RefreshCw,
  FileSpreadsheet
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { BenchmarkRun, BenchmarkResult, Integration } from '../types';
import { api } from '../services/api';

const PRESET_DATASETS = {
  general_qa: [
    "What is the speed of light in vacuum?",
    "Why does ice float on liquid water?",
    "List the three primary laws of thermodynamics."
  ],
  complex_reasoning: [
    "Explain in detail how attention mechanisms operate in Transformer models step by step.",
    "Compare and contrast optimistic concurrency control with pessimistic locking in distributed databases.",
    "Analyze the energy trade-offs between dense neural networks and mixture-of-experts architectures."
  ],
  code_generation: [
    "Implement an algorithm in Python to compute the shortest path in a weighted directed graph using Dijkstra.",
    "Write a SQL query to calculate a 7-day moving average of transaction volumes with window functions."
  ]
};

export const EnergyBenchmarking: React.FC = () => {
  const [runs, setRuns] = useState<BenchmarkRun[]>([]);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [selectedRun, setSelectedRun] = useState<BenchmarkRun | null>(null);
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form controls
  const [selectedIntegId, setSelectedIntegId] = useState<string>('');
  const [modelName, setModelName] = useState('default');
  const [mode, setMode] = useState<'adaptive' | 'baseline'>('adaptive');
  const [datasetPreset, setDatasetPreset] = useState<'general_qa' | 'complex_reasoning' | 'code_generation'>('complex_reasoning');
  const [trialCount, setTrialCount] = useState<number>(2);
  const [warmupCount, setWarmupCount] = useState<number>(1);
  const [meterStartWh, setMeterStartWh] = useState<string>('120.40');
  const [meterEndWh, setMeterEndWh] = useState<string>('120.48');

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const [runsData, integData] = await Promise.all([
        api.getBenchmarks(),
        api.getIntegrations()
      ]);
      setRuns(runsData);
      setIntegrations(integData);
      if (runsData.length > 0 && !selectedRun) {
        setSelectedRun(runsData[0]);
        loadRunResults(runsData[0].id);
      }
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load benchmarks.');
    } finally {
      setLoading(false);
    }
  };

  const loadRunResults = async (runId: string) => {
    try {
      const res = await api.getBenchmarkResults(runId);
      setResults(res);
    } catch {
      setResults([]);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleStartBenchmark = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    setError(null);

    const prompts = PRESET_DATASETS[datasetPreset];
    const startWhNum = meterStartWh ? parseFloat(meterStartWh) : undefined;
    const endWhNum = meterEndWh ? parseFloat(meterEndWh) : undefined;

    const savedSettings = localStorage.getItem('voltinfer_controller_settings');
    let controllerSettings: any = undefined;
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        controllerSettings = {
          cpu_pressure_threshold: Number(parsed.cpu_pressure_threshold) || 75.0,
          min_ram_gb: Number(parsed.min_ram_gb) || 2.0,
          max_concurrent_requests: Number(parsed.max_concurrent_requests) || 4,
          token_budget: Number(parsed.token_budget) || 1024,
          request_timeout_seconds: Number(parsed.request_timeout_seconds) || 30.0
        };
      } catch {}
    }

    try {
      const newRun = await api.runBenchmark({
        integration_id: selectedIntegId || undefined,
        model_name: modelName,
        mode,
        trial_count: trialCount,
        warmup_count: warmupCount,
        prompts,
        meter_start_wh: startWhNum,
        meter_end_wh: endWhNum,
        controller_settings: controllerSettings
      });
      setSelectedRun(newRun);
      await fetchHistory();
      await loadRunResults(newRun.id);
    } catch (err: any) {
      setError(err.message || 'Benchmark execution failed.');
    } finally {
      setRunning(false);
    }
  };

  // Prepare chart comparison data
  const chartData = results.map((r) => ({
    name: `T${r.trial_number} (${r.prompt_id})`,
    latency: r.latency_ms,
    joules: r.energy_joules ?? 0,
    idleAdjusted: r.idle_adjusted_joules ?? 0,
    tokens: r.output_tokens
  }));

  return (
    <div className="space-y-8 pb-16 font-sans">
      
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-white/[0.08] relative overflow-hidden bg-[#090D15]/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3 font-display">
              <Gauge className="w-8 h-8 text-[#FF8800]" />
              <span>Energy & Latency Benchmarking Suite</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1.5 leading-relaxed max-w-2xl">
              Execute comparative trials between Baseline (unconstrained) and Adaptive (hardware-aware) inference pipelines with physical Watt-hour logging.
            </p>
          </div>
          <button
            onClick={fetchHistory}
            className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-[#101625] border border-white/10 text-slate-300 text-xs font-mono flex items-center gap-2 hover:bg-[#161F33] hover:text-white transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#FF8800]" />
            <span>Refresh History</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Configuration & Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Form Column */}
        <div className="lg:col-span-1 glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08] relative">
          <h2 className="text-base font-bold text-white flex items-center gap-2 mb-5 font-display">
            <Sliders className="w-4 h-4 text-[#FF8800]" />
            <span>Configure Benchmark Run</span>
          </h2>

          <form onSubmit={handleStartBenchmark} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Target Integration</label>
              <select
                value={selectedIntegId}
                onChange={(e) => setSelectedIntegId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF8800]"
              >
                <option value="">VoltInfer Built-in Local Engine</option>
                {integrations.map((i) => (
                  <option key={i.id} value={i.id}>{i.name} ({i.integration_type})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Inference Execution Mode</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMode('adaptive')}
                  className={`py-2.5 px-3 rounded-xl font-mono text-xs font-bold transition-all ${
                    mode === 'adaptive'
                      ? 'bg-gradient-to-r from-[#FF8800] to-[#FF6B00] text-black shadow-md shadow-[#FF6B00]/25'
                      : 'bg-[#06080E] text-slate-400 border border-white/10 hover:border-white/20'
                  }`}
                >
                  Adaptive Mode
                </button>
                <button
                  type="button"
                  onClick={() => setMode('baseline')}
                  className={`py-2.5 px-3 rounded-xl font-mono text-xs font-bold transition-all ${
                    mode === 'baseline'
                      ? 'bg-[#1C2333] text-white border border-white/20 shadow-md'
                      : 'bg-[#06080E] text-slate-400 border border-white/10 hover:border-white/20'
                  }`}
                >
                  Baseline Mode
                </button>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Prompt Dataset</label>
              <select
                value={datasetPreset}
                onChange={(e) => setDatasetPreset(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF8800]"
              >
                <option value="complex_reasoning">Complex Reasoning (High Cognitive)</option>
                <option value="code_generation">Code & Architecture Tasks</option>
                <option value="general_qa">General Knowledge QA (Low / Medium)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Trials per Prompt</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={trialCount}
                  onChange={(e) => setTrialCount(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 bg-[#06080E] border border-white/10 rounded-xl text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1.5">Warmup Passes</label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  value={warmupCount}
                  onChange={(e) => setWarmupCount(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-[#06080E] border border-white/10 rounded-xl text-white font-mono"
                />
              </div>
            </div>

            {/* External Power-Meter Readings */}
            <div className="pt-3 border-t border-white/[0.08]">
              <span className="block font-semibold text-amber-400 mb-1">External Power Meter Readings (Wh)</span>
              <p className="text-[10px] text-slate-400 mb-2.5 leading-snug">
                Enter accumulated watt-hours from your wall power-meter to calculate exact measured Joules (ΔWh × 3600).
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 text-[10px] mb-1">Start (Wh)</label>
                  <input
                    type="number"
                    step="0.001"
                    placeholder="120.40"
                    value={meterStartWh}
                    onChange={(e) => setMeterStartWh(e.target.value)}
                    className="w-full px-3 py-2 bg-[#06080E] border border-white/10 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-[#FF8800]"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-[10px] mb-1">End (Wh)</label>
                  <input
                    type="number"
                    step="0.001"
                    placeholder="120.48"
                    value={meterEndWh}
                    onChange={(e) => setMeterEndWh(e.target.value)}
                    className="w-full px-3 py-2 bg-[#06080E] border border-white/10 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-[#FF8800]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={running}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF8800] via-[#FF6B00] to-[#FF5500] hover:from-[#FFA23A] hover:to-[#FF6B00] text-black font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-[#FF6B00]/25 transition-all disabled:opacity-50 mt-5 border border-orange-200/30 active:scale-[0.98]"
            >
              {running ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Running Trials...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-black fill-black" />
                  <span>Execute Benchmark</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Visualizations & Trial Breakdown */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Chart Card */}
          <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08] relative">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-white flex items-center gap-2 font-display">
                <Zap className="w-4 h-4 text-[#FF8800]" />
                <span>Trial Energy & Latency Distribution</span>
              </h2>
              {selectedRun && (
                <span className={`text-[11px] font-mono px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
                  selectedRun.mode === 'adaptive'
                    ? 'bg-[#FF8800]/20 text-[#FFA23A] border border-[#FF8800]/40'
                    : 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                }`}>
                  {selectedRun.mode} Mode
                </span>
              )}
            </div>

            {chartData.length > 0 ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                    <YAxis yAxisId="left" stroke="#FF8800" fontSize={11} label={{ value: 'Joules (J)', angle: -90, position: 'insideLeft', fill: '#FF8800', fontSize: 10 }} />
                    <YAxis yAxisId="right" orientation="right" stroke="#A855F7" fontSize={11} label={{ value: 'Latency (ms)', angle: 90, position: 'insideRight', fill: '#A855F7', fontSize: 10 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#090D16', borderColor: 'rgba(255,107,0,0.3)', borderRadius: '12px', fontSize: '11px', color: '#fff' }} />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Bar yAxisId="left" dataKey="joules" name="Wall Energy (J)" fill="#FF6B00" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="left" dataKey="idleAdjusted" name="Idle-Adjusted (J)" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="right" dataKey="latency" name="Latency (ms)" fill="#A855F7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-xs font-mono text-slate-500">
                Run or select a benchmark to view comparative telemetry graphs.
              </div>
            )}
          </div>

          {/* Benchmark History Selector */}
          <div className="glass-panel p-6 rounded-3xl border border-white/[0.08]">
            <h3 className="text-sm font-bold text-white mb-3 font-mono uppercase tracking-wider">
              Recent Benchmark Runs
            </h3>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {runs.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    setSelectedRun(r);
                    loadRunResults(r.id);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono whitespace-nowrap transition-all ${
                    selectedRun?.id === r.id
                      ? 'bg-[#161F33] text-[#FFA23A] border border-[#FF8800]/50 font-bold'
                      : 'bg-[#06080E] text-slate-400 hover:text-white border border-white/[0.06]'
                  }`}
                >
                  <span className="uppercase">{r.mode}</span> | {new Date(r.started_at).toLocaleTimeString()}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Run Summary & CSV Export */}
          {selectedRun && (
            <div className="glass-panel p-6 rounded-3xl border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 font-mono text-xs">
                <div className="text-white font-bold">
                  Run ID: {selectedRun.id.slice(0, 12)}...
                </div>
                <div className="text-slate-400">
                  Trials: {selectedRun.results_count} completed | Avg Latency: {selectedRun.summary_metrics?.avg_latency_ms ?? 'N/A'} ms
                </div>
                <div className="text-[#FFA23A] font-semibold">
                  Total Energy: {selectedRun.summary_metrics?.total_energy_joules ?? 'N/A'} J ({selectedRun.summary_metrics?.energy_measurement_type ?? 'Estimated'})
                </div>
              </div>

              <a
                href={api.exportBenchmarkCsvUrl(selectedRun.id)}
                download={`voltinfer_benchmark_${selectedRun.id}.csv`}
                className="px-4 py-2.5 rounded-xl bg-[#101625] hover:bg-[#161F33] border border-[#FF8800]/40 text-[#FFA23A] font-semibold text-xs flex items-center gap-2 transition-all self-start sm:self-auto shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV Dataset</span>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Trial Results Detailed Table */}
      {results.length > 0 && (
        <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08]">
          <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4 font-display">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Trial Records & Controller Audit</span>
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase bg-[#06080E] text-slate-400 font-mono">
                <tr>
                  <th className="py-3 px-3.5">Trial</th>
                  <th className="py-3 px-3.5">Latency</th>
                  <th className="py-3 px-3.5">Tokens (In/Out)</th>
                  <th className="py-3 px-3.5">Wall Energy</th>
                  <th className="py-3 px-3.5">Reading Type</th>
                  <th className="py-3 px-3.5">Controller Decision & Explanation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] font-mono">
                {results.map((res) => (
                  <tr key={res.id} className="hover:bg-[#101625]/30 transition-colors">
                    <td className="py-3 px-3.5 font-semibold text-slate-200">
                      T{res.trial_number} ({res.prompt_id})
                    </td>
                    <td className="py-3 px-3.5 text-amber-400 font-bold">
                      {res.latency_ms} ms
                    </td>
                    <td className="py-3 px-3.5 text-slate-300">
                      {res.input_tokens} / {res.output_tokens}
                    </td>
                    <td className="py-3 px-3.5 text-[#FF8800] font-bold">
                      {res.energy_joules !== null ? `${res.energy_joules} J` : 'N/A'}
                    </td>
                    <td className="py-3 px-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        res.energy_reading_type === 'Measured'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-orange-500/20 text-[#FFA23A] border border-orange-500/30'
                      }`}>
                        {res.energy_reading_type}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-[11px] text-slate-300 max-w-md font-sans">
                      {res.controller_decision?.explanation || 'Direct execution'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
