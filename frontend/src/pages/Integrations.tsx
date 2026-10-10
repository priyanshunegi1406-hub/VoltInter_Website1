import React, { useState, useEffect } from 'react';
import { 
  Boxes, 
  Plus, 
  Trash2, 
  Play, 
  Activity, 
  ExternalLink, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  ShieldCheck, 
  Lock, 
  Globe, 
  Sparkles,
  Terminal,
  Zap
} from 'lucide-react';
import { Integration } from '../types';
import { api, formatErrorMessage } from '../services/api';

export const Integrations: React.FC = () => {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'llm_inference',
    integration_type: 'local_service',
    url: '',
    description: '',
    is_enabled: true,
    allow_localhost: false,
    api_key: ''
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Test connection state
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<Record<string, any>>({});

  // Test inference modal state
  const [inferenceModalOpen, setInferenceModalOpen] = useState(false);
  const [selectedInteg, setSelectedInteg] = useState<Integration | null>(null);
  const [inferPrompt, setInferPrompt] = useState('Explain why energy-aware LLM inference reduces datacenter operating costs.');
  const [inferMode, setInferMode] = useState<'adaptive' | 'baseline'>('adaptive');
  const [inferLoading, setInferLoading] = useState(false);
  const [inferResult, setInferResult] = useState<any | null>(null);

  const fetchIntegrations = async () => {
    try {
      setLoading(true);
      const data = await api.getIntegrations();
      setIntegrations(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load software integrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!formData.name || !formData.url) {
      setFormError('Please provide both name and endpoint URL.');
      return;
    }

    setSaving(true);
    try {
      await api.createIntegration(formData);
      setIsModalOpen(false);
      setFormData({
        name: '',
        category: 'llm_inference',
        integration_type: 'local_service',
        url: '',
        description: '',
        is_enabled: true,
        allow_localhost: false,
        api_key: ''
      });
      fetchIntegrations();
    } catch (err: any) {
      setFormError(err.message || 'Failed to register integration.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this software integration?')) return;
    try {
      await api.deleteIntegration(id);
      fetchIntegrations();
    } catch (err: any) {
      alert(`Error deleting integration: ${err.message}`);
    }
  };

  const handleTestConnection = async (id: string) => {
    setTestingId(id);
    try {
      const res = await api.testIntegration(id);
      setTestResult((prev) => ({ ...prev, [id]: res }));
    } catch (err: any) {
      setTestResult((prev) => ({
        ...prev,
        [id]: { success: false, message: err.message || 'Connection test failed.' }
      }));
    } finally {
      setTestingId(null);
    }
  };

  const handleOpenInferenceModal = (integ: Integration) => {
    setSelectedInteg(integ);
    setInferResult(null);
    setInferenceModalOpen(true);
  };

  const handleRunInference = async () => {
    if (!selectedInteg || !inferPrompt) return;
    setInferLoading(true);
    try {
      const savedSettings = localStorage.getItem('voltinfer_controller_settings');
      let customSettings: any = undefined;
      if (savedSettings) {
        try { customSettings = JSON.parse(savedSettings); } catch {}
      }

      const res = await api.runTestInference(selectedInteg.id, {
        prompt: inferPrompt,
        mode: inferMode,
        max_tokens: 1024,
        temperature: 0.7,
        custom_settings: customSettings
      });
      setInferResult(res);
    } catch (err: any) {
      alert(`Inference failed: ${formatErrorMessage(err)}`);
    } finally {
      setInferLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-16 font-sans">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-6 sm:p-8 rounded-3xl glass-panel border border-white/[0.08] relative overflow-hidden bg-[#090D15]/80">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3 font-display">
            <Boxes className="w-8 h-8 text-[#FF8800]" />
            <span>Software & Integration Manager</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
            Register local inference services (Ollama), OpenAI-compatible endpoints, or remote clusters with SSRF protection.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-gradient-to-r from-[#FF8800] to-[#FF6B00] hover:from-[#FFA23A] hover:to-[#FF6B00] text-black font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-[#FF6B00]/25 flex items-center gap-2 transition-all hover:scale-[1.02] border border-orange-200/30 active:scale-[0.98] self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add Integration</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Integration List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {integrations.map((integ) => {
          const test = testResult[integ.id];
          return (
            <div
              key={integ.id}
              className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2 font-display">
                      <span>{integ.name}</span>
                      {integ.allow_localhost && (
                        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/30 text-[#FFA23A]">
                          Localhost Safe
                        </span>
                      )}
                    </h2>
                    <span className="text-xs text-slate-400 font-mono capitalize block mt-0.5">
                      {integ.category.replace('_', ' ')} • {integ.integration_type.replace('_', ' ')}
                    </span>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                    integ.is_enabled
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border border-white/10'
                  }`}>
                    {integ.is_enabled ? 'ENABLED' : 'DISABLED'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#06080E] border border-white/[0.06] text-xs font-mono text-slate-300 break-all mb-3 flex items-center justify-between">
                  <span>{integ.url}</span>
                  {integ.has_api_key && (
                    <span className="flex items-center gap-1 text-[10px] text-amber-400 shrink-0 pl-2">
                      <Lock className="w-3 h-3" /> Key Stored
                    </span>
                  )}
                </div>

                {integ.description && (
                  <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                    {integ.description}
                  </p>
                )}

                {/* Test Feedback Notice */}
                {test && (
                  <div className={`p-3 rounded-xl text-xs font-mono mb-4 flex items-center gap-2 ${
                    test.success
                      ? 'bg-emerald-950/30 border border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-950/30 border border-rose-500/30 text-rose-300'
                  }`}>
                    {test.success ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" /> : <XCircle className="w-4 h-4 shrink-0 text-rose-400" />}
                    <span>{test.message || (test.success ? 'Endpoint responding normally.' : 'Connection check failed.')}</span>
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleTestConnection(integ.id)}
                    disabled={testingId === integ.id}
                    className="px-3.5 py-2 rounded-xl bg-[#06080E] hover:bg-[#101625] border border-white/10 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <Activity className={`w-3.5 h-3.5 text-[#FF8800] ${testingId === integ.id ? 'animate-spin' : ''}`} />
                    <span>{testingId === integ.id ? 'Testing...' : 'Check Ping'}</span>
                  </button>

                  <button
                    onClick={() => handleOpenInferenceModal(integ)}
                    className="px-3.5 py-2 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-[#FFA23A] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Test Prompt</span>
                  </button>
                </div>

                <button
                  onClick={() => handleDelete(integ.id)}
                  className="p-2 text-slate-500 hover:text-rose-400 hover:bg-[#101625] rounded-xl transition-colors"
                  title="Remove Integration"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {integrations.length === 0 && !loading && (
          <div className="col-span-2 py-16 text-center glass-panel rounded-3xl border border-white/[0.08]">
            <Boxes className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-white mb-1">No Software Integrations Registered</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
              Add your Ollama local service, OpenAI proxy, or private model endpoint to begin adaptive benchmarking.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-[#FF8800] to-[#FF6B00] text-black font-bold text-xs rounded-xl"
            >
              Add First Integration
            </button>
          </div>
        )}
      </div>

      {/* Add Integration Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-lg p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl relative">
            <h2 className="text-lg font-bold text-white mb-1 font-display">Register Inference Software</h2>
            <p className="text-xs text-slate-400 mb-6">
              Connect local model daemons or authenticated cloud inference gateways.
            </p>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Local Ollama Mistral"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF8800]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF8800]"
                  >
                    <option value="llm_inference">LLM Inference</option>
                    <option value="cloud_provider">Cloud Provider</option>
                    <option value="monitoring_agent">Monitoring Agent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Type</label>
                  <select
                    value={formData.integration_type}
                    onChange={(e) => setFormData({ ...formData, integration_type: e.target.value })}
                    className="w-full px-3 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF8800]"
                  >
                    <option value="local_service">Local Service</option>
                    <option value="rest_api">REST API</option>
                    <option value="openai_compatible">OpenAI Compatible</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Endpoint URL</label>
                <input
                  type="url"
                  required
                  placeholder="http://localhost:11434"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-white font-mono focus:outline-none focus:border-[#FF8800]"
                />
              </div>

              <div className="p-3 rounded-xl bg-[#06080E] border border-white/[0.06] flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-200 block text-xs">Allow Localhost Access</span>
                  <span className="text-[10px] text-slate-400">Permit connection to 127.0.0.1 or private IP ranges</span>
                </div>
                <input
                  type="checkbox"
                  checked={formData.allow_localhost}
                  onChange={(e) => setFormData({ ...formData, allow_localhost: e.target.checked })}
                  className="w-4 h-4 rounded text-[#FF8800] focus:ring-0"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">API Key / Token (Optional)</label>
                <input
                  type="password"
                  placeholder="sk-••••••••••••••••"
                  value={formData.api_key}
                  onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF8800]"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Primary local model runner for latency tests"
                  className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF8800]"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-[#FF8800] to-[#FF6B00] hover:from-[#FFA23A] hover:to-[#FF6B00] disabled:opacity-50"
                >
                  {saving ? 'Validating...' : 'Save Integration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Run Test Inference Modal */}
      {inferenceModalOpen && selectedInteg && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-2xl p-6 sm:p-8 rounded-3xl border border-[#FF8800]/30 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2 font-display">
              <Play className="w-5 h-5 text-[#FF8800]" />
              <span>Test Inference Through VoltInfer Proxy</span>
            </h2>
            <p className="text-xs text-slate-400 mb-5 font-mono">
              Target: {selectedInteg.name} ({selectedInteg.url})
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Test Prompt</label>
                <textarea
                  rows={3}
                  value={inferPrompt}
                  onChange={(e) => setInferPrompt(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-[#FF8800]"
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="text-xs font-medium text-slate-300">Execution Mode:</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setInferMode('adaptive')}
                    className={`px-3 py-1 rounded-xl text-xs font-mono font-bold ${
                      inferMode === 'adaptive'
                        ? 'bg-gradient-to-r from-[#FF8800] to-[#FF6B00] text-black'
                        : 'bg-[#06080E] text-slate-400 border border-white/10'
                    }`}
                  >
                    Adaptive Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => setInferMode('baseline')}
                    className={`px-3 py-1 rounded-xl text-xs font-mono font-bold ${
                      inferMode === 'baseline'
                        ? 'bg-[#1C2333] text-white border border-white/20'
                        : 'bg-[#06080E] text-slate-400 border border-white/10'
                    }`}
                  >
                    Baseline Mode
                  </button>
                </div>
              </div>

              <button
                onClick={handleRunInference}
                disabled={inferLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF8800] via-[#FF6B00] to-[#FF5500] hover:from-[#FFA23A] hover:to-[#FF6B00] text-black font-bold text-xs sm:text-sm disabled:opacity-50 shadow-lg shadow-[#FF6B00]/25"
              >
                {inferLoading ? 'Executing Inference Through Controller...' : 'Send Request'}
              </button>

              {inferResult && (
                <div className="mt-4 p-4 rounded-2xl bg-[#06080E] border border-white/[0.08] space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                    <span className="text-[#FFA23A] font-bold">Latency: {inferResult.latency_ms} ms</span>
                    <span className="text-slate-300">
                      Tokens: {inferResult.prompt_tokens} in / {inferResult.completion_tokens} out
                    </span>
                  </div>

                  <div>
                    <span className="text-amber-400 block font-semibold mb-1">Controller Decision:</span>
                    <p className="text-slate-300 text-[11px] leading-relaxed bg-[#0A0E18] p-3 rounded-xl border border-white/[0.06] font-sans">
                      {inferResult.controller_decision?.explanation}
                    </p>
                  </div>

                  <div>
                    <span className="text-emerald-400 block font-semibold mb-1">Model Output:</span>
                    <div className="text-slate-200 text-xs leading-relaxed bg-[#0A0E18] p-3.5 rounded-xl border border-white/[0.06] max-h-48 overflow-y-auto whitespace-pre-wrap font-sans">
                      {inferResult.response_text}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-white/[0.06] flex justify-end">
              <button
                onClick={() => setInferenceModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
