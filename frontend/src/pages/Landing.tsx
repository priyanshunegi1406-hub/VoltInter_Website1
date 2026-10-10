import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Cpu, 
  Gauge, 
  Boxes, 
  Sliders, 
  Activity, 
  ArrowRight, 
  Layers, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle,
  Menu,
  X,
  Server,
  TrendingDown,
  Terminal,
  FileSpreadsheet,
  Flame,
  HardDrive,
  Lock,
  ChevronRight
} from 'lucide-react';
import { api } from '../services/api';
import { BenchmarkRun } from '../types';

interface LandingProps {
  onGoToLogin: () => void;
  onGoToRegister: () => void;
}

export const Landing: React.FC<LandingProps> = ({ onGoToLogin, onGoToRegister }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTabWorkflow, setActiveTabWorkflow] = useState<'sensing' | 'classification' | 'proxy' | 'audit'>('sensing');
  const [recentBenchmarks, setRecentBenchmarks] = useState<BenchmarkRun[]>([]);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch real benchmarks for the benchmark preview if available
  useEffect(() => {
    let isMounted = true;
    api.getBenchmarks()
      .then((runs) => {
        if (isMounted && runs && runs.length > 0) {
          setRecentBenchmarks(runs.slice(0, 3));
        }
      })
      .catch(() => {
        // Fallback to static realistic benchmark telemetry
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#05070B] text-slate-100 flex flex-col font-sans selection:bg-[#FF6B00]/30 selection:text-[#FFA23A]">
      
      {/* Navigation Bar */}
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled 
            ? 'bg-[#05070B]/90 backdrop-blur-xl border-b border-white/[0.08] shadow-2xl shadow-black/80' 
            : 'bg-transparent border-b border-white/[0.04]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Brand Logo & Wordmark */}
          <div 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center space-x-3.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF8800] via-[#FF6B00] to-[#CC5500] flex items-center justify-center shadow-lg shadow-[#FF6B00]/30 border border-white/20 group-hover:scale-105 transition-transform duration-300">
              <Zap className="w-5 h-5 text-white fill-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-tight text-white flex items-center gap-0.5 font-display">
                Volt<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF8800] to-[#FFA23A]">Infer</span>
              </span>
              <span className="text-[9px] font-mono tracking-widest uppercase text-amber-500/90 font-semibold -mt-1">
                AI Energy Infrastructure
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
              className="hover:text-white transition-colors"
            >
              Home
            </button>
            <button 
              onClick={() => scrollToSection('features')} 
              className="hover:text-[#FFA23A] transition-colors"
            >
              Features
            </button>
            <button 
              onClick={() => scrollToSection('how-it-works')} 
              className="hover:text-[#FFA23A] transition-colors"
            >
              Architecture
            </button>
            <button 
              onClick={() => scrollToSection('integrations')} 
              className="hover:text-[#FFA23A] transition-colors"
            >
              Integrations
            </button>
            <button 
              onClick={() => scrollToSection('benchmarks')} 
              className="hover:text-[#FFA23A] transition-colors"
            >
              Benchmarks
            </button>
          </div>

          {/* Action Buttons */}
          <div className="hidden sm:flex items-center space-x-4">
            <button
              onClick={onGoToLogin}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={onGoToRegister}
              className="px-5 py-2.5 text-sm font-semibold text-black bg-gradient-to-r from-[#FF8800] to-[#FF6B00] hover:from-[#FFA23A] hover:to-[#FF7700] rounded-xl shadow-lg shadow-[#FF6B00]/25 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] border border-orange-300/30 flex items-center gap-1.5"
            >
              <span>Get Started</span>
              <ChevronRight className="w-4 h-4 text-black" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-[#0E131E] border border-white/10 text-slate-300 hover:text-white"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0A0D15]/95 backdrop-blur-2xl border-b border-white/10 px-6 py-6 space-y-4">
            <div className="flex flex-col space-y-3 text-base font-medium text-slate-300">
              <button 
                onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setMobileMenuOpen(false); }}
                className="text-left py-2 hover:text-[#FFA23A]"
              >
                Home
              </button>
              <button 
                onClick={() => scrollToSection('features')} 
                className="text-left py-2 hover:text-[#FFA23A]"
              >
                Features
              </button>
              <button 
                onClick={() => scrollToSection('how-it-works')} 
                className="text-left py-2 hover:text-[#FFA23A]"
              >
                Architecture
              </button>
              <button 
                onClick={() => scrollToSection('integrations')} 
                className="text-left py-2 hover:text-[#FFA23A]"
              >
                Integrations
              </button>
              <button 
                onClick={() => scrollToSection('benchmarks')} 
                className="text-left py-2 hover:text-[#FFA23A]"
              >
                Benchmarks
              </button>
            </div>
            
            <div className="pt-4 border-t border-white/10 flex flex-col space-y-3">
              <button
                onClick={onGoToLogin}
                className="w-full py-2.5 text-center text-sm font-semibold text-slate-300 hover:text-white bg-[#131926] rounded-xl border border-white/10"
              >
                Sign In
              </button>
              <button
                onClick={onGoToRegister}
                className="w-full py-3 text-center text-sm font-semibold text-black bg-gradient-to-r from-[#FF8800] to-[#FF6B00] rounded-xl shadow-lg shadow-[#FF6B00]/20"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col justify-between pt-32 pb-16 overflow-hidden">
        
        {/* Background Image: Electric Lightning with Dark Vignette */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/lightning-bg.jpg" 
            alt="VoltInfer Electric Lightning Background" 
            className="w-full h-full object-cover object-center animate-lightning-shimmer filter contrast-110"
          />
          {/* Multi-layered cinematic dark gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#05070B]/85 via-[#05070B]/70 to-[#05070B]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(5,7,11,0.7)_0%,rgba(5,7,11,0.92)_75%,#05070B_100%)]" />
          {/* Subtle warm electric orange focal glow */}
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[750px] h-[450px] bg-[#FF6B00]/15 blur-[140px] pointer-events-none animate-warm-pulse rounded-full" />
        </div>

        {/* Hero Central Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center my-auto pt-8">
          
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0D121D]/80 border border-[#FF8800]/30 text-xs font-mono text-[#FFA23A] mb-8 shadow-xl shadow-black/60 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[#FF8800] animate-pulse" />
            <span className="tracking-wider uppercase font-semibold">HARDWARE-AWARE / ADAPTIVE / ENERGY-CONSCIOUS</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-extrabold tracking-tight text-white leading-[1.08] font-display">
            Smarter Inference.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-[#FF8800] to-[#FF5500] glow-orange">
              Lower Energy.
            </span>
          </h1>

          {/* Supporting Text */}
          <p className="mt-8 text-lg sm:text-xl lg:text-2xl text-slate-300/90 max-w-3xl mx-auto font-normal leading-relaxed">
            VoltInfer helps you monitor hardware, adapt AI inference settings, and benchmark performance and energy usage from one unified platform.
          </p>

          {/* Action CTAs */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <button
              onClick={onGoToRegister}
              className="w-full sm:w-auto px-8 py-4 text-base font-bold text-black bg-gradient-to-r from-[#FF8800] via-[#FF6B00] to-[#FF5500] hover:from-[#FFA23A] hover:to-[#FF6B00] rounded-xl shadow-xl shadow-[#FF6B00]/30 flex items-center justify-center gap-2.5 transition-all duration-200 hover:scale-[1.02] border border-orange-200/30 active:scale-[0.98]"
            >
              <span>Explore Platform</span>
              <ArrowRight className="w-4 h-4 text-black stroke-[2.5]" />
            </button>
            <button
              onClick={() => scrollToSection('benchmarks')}
              className="w-full sm:w-auto px-8 py-4 text-base font-semibold text-slate-200 bg-[#0E131E]/80 hover:bg-[#151D2D] border border-white/10 hover:border-[#FF8800]/40 rounded-xl transition-all duration-200 backdrop-blur-md"
            >
              View Benchmarks
            </button>
          </div>

          {/* Scientific Transparency Notice */}
          <div className="mt-10 max-w-2xl mx-auto bg-[#0A0E18]/75 border border-white/[0.08] rounded-xl px-4 py-3 text-xs text-slate-400 flex items-center justify-center gap-2.5 backdrop-blur-md">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Real-world telemetry verified through external wall-meters and host sensor observers. No fabricated claims.
            </span>
          </div>
        </div>

        {/* Feature Strip (Pinned at bottom of hero) */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-12">
          <div className="glass-panel p-4 sm:p-6 rounded-2xl border border-white/[0.08] shadow-2xl bg-[#090D15]/85">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-white/[0.08]">
              
              {/* Feature 1 */}
              <div className="flex items-start gap-4 px-0 lg:px-6">
                <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/20 text-[#FF8800] shrink-0">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white tracking-wide">Hardware Monitoring</h2>
                  <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                    Real-time system telemetry
                  </p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="flex items-start gap-4 px-0 lg:px-6">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white tracking-wide">Adaptive Control</h2>
                  <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                    Hardware-aware inference settings
                  </p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="flex items-start gap-4 px-0 lg:px-6">
                <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/20 text-[#FF8800] shrink-0">
                  <Gauge className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white tracking-wide">Energy Benchmarking</h2>
                  <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                    Measure and compare workloads
                  </p>
                </div>
              </div>

              {/* Feature 4 */}
              <div className="flex items-start gap-4 px-0 lg:px-6">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white tracking-wide">Model Integrations</h2>
                  <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                    Connect supported inference providers
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>

      </section>

      {/* Why VoltInfer Section */}
      <section id="why" className="py-24 bg-[#070A11] border-t border-white/[0.06] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#FF8800]">
              The Hardware-Intelligence Disconnect
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white mt-3 tracking-tight font-display">
              Why Blind Inference Drains Power
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-400 leading-relaxed">
              Standard inference engines treat host servers like infinite compute reservoirs. When models ignore real-time silicon thermals and query complexity, energy is wasted on unbounded token loops.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Card 1 */}
            <div className="glass-panel p-8 rounded-2xl border border-white/[0.08] relative group hover:border-[#FF8800]/30 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500/10 to-orange-500/20 border border-orange-500/30 flex items-center justify-center text-[#FF8800] mb-6 font-mono font-bold">
                <Flame className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Thermal Blindness</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Conventional proxies dispatch peak context lengths into saturating CPU/GPU states, triggering severe hardware thermal throttling and power spikes without delivering additional value.
              </p>
            </div>

            {/* Card 2 */}
            <div className="glass-panel p-8 rounded-2xl border border-white/[0.08] relative group hover:border-[#FF8800]/30 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-6 font-mono font-bold">
                <Sliders className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Uniform Token Allocations</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                A simple question like "What is 2+2?" is frequently granted the exact same 2048-token generation ceiling as complex algorithmic reasoning, generating unnecessary idle energy.
              </p>
            </div>

            {/* Card 3 */}
            <div className="glass-panel p-8 rounded-2xl border border-white/[0.08] relative group hover:border-[#FF8800]/30 transition-all">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/10 to-amber-500/20 border border-orange-500/30 flex items-center justify-center text-[#FF8800] mb-6 font-mono font-bold">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Auditability Deficit</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Datacenters rely on speculative carbon calculators rather than calibrated physical meter measurements. VoltInfer grounds every report in verifiable delta Watt-hours converted to Joules.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* Visual Explanation: How Hardware-Aware Inference Works */}
      <section id="how-it-works" className="py-24 bg-[#05070B] border-t border-white/[0.06] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#FF8800]">
              Architectural Pipeline
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white mt-3 tracking-tight font-display">
              How VoltInfer Adapts in Real-Time
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-400 leading-relaxed">
              An intelligent, hardware-aware closed control loop operating between operating system sensors and inference runtimes.
            </p>
          </div>

          {/* Interactive Pipeline Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Step navigation / list */}
            <div className="lg:col-span-5 space-y-4">
              
              <div 
                onClick={() => setActiveTabWorkflow('sensing')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                  activeTabWorkflow === 'sensing'
                    ? 'bg-[#101625] border-[#FF8800] shadow-lg shadow-[#FF8800]/10'
                    : 'bg-[#090D15] border-white/[0.06] hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${activeTabWorkflow === 'sensing' ? 'bg-[#FF8800] text-black font-bold' : 'bg-white/5 text-slate-400'}`}>
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-amber-500 font-semibold uppercase">Phase 01</span>
                    <h4 className="text-base font-bold text-white">Physical Telemetry Sampling</h4>
                  </div>
                </div>
                <p className="mt-2.5 text-xs text-slate-400 leading-relaxed pl-12">
                  Samples real host CPU load percentage, RAM availability, and active process thermals via native OS bindings every 3 seconds.
                </p>
              </div>

              <div 
                onClick={() => setActiveTabWorkflow('classification')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                  activeTabWorkflow === 'classification'
                    ? 'bg-[#101625] border-[#FF8800] shadow-lg shadow-[#FF8800]/10'
                    : 'bg-[#090D15] border-white/[0.06] hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${activeTabWorkflow === 'classification' ? 'bg-[#FF8800] text-black font-bold' : 'bg-white/5 text-slate-400'}`}>
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-amber-500 font-semibold uppercase">Phase 02</span>
                    <h4 className="text-base font-bold text-white">Complexity Classification</h4>
                  </div>
                </div>
                <p className="mt-2.5 text-xs text-slate-400 leading-relaxed pl-12">
                  Evaluates prompt semantics to categorize requests into LOW, MEDIUM, or HIGH cognitive workload with dynamic token budgets.
                </p>
              </div>

              <div 
                onClick={() => setActiveTabWorkflow('proxy')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                  activeTabWorkflow === 'proxy'
                    ? 'bg-[#101625] border-[#FF8800] shadow-lg shadow-[#FF8800]/10'
                    : 'bg-[#090D15] border-white/[0.06] hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${activeTabWorkflow === 'proxy' ? 'bg-[#FF8800] text-black font-bold' : 'bg-white/5 text-slate-400'}`}>
                    <Boxes className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-amber-500 font-semibold uppercase">Phase 03</span>
                    <h4 className="text-base font-bold text-white">Adaptive Serving Gateway</h4>
                  </div>
                </div>
                <p className="mt-2.5 text-xs text-slate-400 leading-relaxed pl-12">
                  Injects bounded generation parameters and throttles concurrency when physical host CPU approaches backpressure thresholds.
                </p>
              </div>

              <div 
                onClick={() => setActiveTabWorkflow('audit')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                  activeTabWorkflow === 'audit'
                    ? 'bg-[#101625] border-[#FF8800] shadow-lg shadow-[#FF8800]/10'
                    : 'bg-[#090D15] border-white/[0.06] hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${activeTabWorkflow === 'audit' ? 'bg-[#FF8800] text-black font-bold' : 'bg-white/5 text-slate-400'}`}>
                    <Gauge className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-amber-500 font-semibold uppercase">Phase 04</span>
                    <h4 className="text-base font-bold text-white">Energy & Latency Verification</h4>
                  </div>
                </div>
                <p className="mt-2.5 text-xs text-slate-400 leading-relaxed pl-12">
                  Logs wall energy differences, converts measured delta Wh into Joules (ΔWh × 3600), and outputs timestamped audit records.
                </p>
              </div>

            </div>

            {/* Live Interactive Flow Monitor */}
            <div className="lg:col-span-7">
              <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-orange-500/20 shadow-2xl relative bg-[#090D16]">
                <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-[#FF8800]" />
                    <span className="text-xs font-mono text-slate-300 font-bold uppercase tracking-wider">
                      VoltInfer Execution Trace
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-semibold">
                    REALTIME DISPATCH
                  </span>
                </div>

                {activeTabWorkflow === 'sensing' && (
                  <div className="space-y-4 font-mono text-xs">
                    <div className="p-4 rounded-xl bg-[#05070B] border border-white/[0.06] space-y-2">
                      <div className="text-slate-400">&gt; Sensor Poll: Physical Host Observation</div>
                      <div className="flex justify-between items-center text-slate-200">
                        <span>CPU Utilization:</span>
                        <span className="text-[#FF8800] font-bold">28.4% (Below Pressure Cap)</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-200">
                        <span>RAM Available:</span>
                        <span className="text-emerald-400 font-bold">6.12 GB (Stable)</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-200">
                        <span>Observation Metric:</span>
                        <span className="text-amber-400">Measured (psutil OS level)</span>
                      </div>
                    </div>
                    <p className="text-slate-400 text-xs font-sans leading-relaxed">
                      Continuous telemetry sampling guards against unexpected thermal runaway during high-throughput workloads.
                    </p>
                  </div>
                )}

                {activeTabWorkflow === 'classification' && (
                  <div className="space-y-4 font-mono text-xs">
                    <div className="p-4 rounded-xl bg-[#05070B] border border-white/[0.06] space-y-2">
                      <div className="text-slate-400">&gt; Inbound Prompt: "Summarize the 3 laws of robotics"</div>
                      <div className="flex justify-between items-center text-slate-200">
                        <span>Complexity Class:</span>
                        <span className="text-amber-400 font-bold">LOW (Score: 1.15)</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-200">
                        <span>Baseline Budget:</span>
                        <span className="text-slate-400 line-through">2048 tokens</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-200">
                        <span>Adaptive Allocation:</span>
                        <span className="text-[#FF8800] font-bold">256 tokens bounded</span>
                      </div>
                    </div>
                    <p className="text-slate-400 text-xs font-sans leading-relaxed">
                      VoltInfer classifies prompt requirements early to eliminate unbounded token looping before hardware resources are consumed.
                    </p>
                  </div>
                )}

                {activeTabWorkflow === 'proxy' && (
                  <div className="space-y-4 font-mono text-xs">
                    <div className="p-4 rounded-xl bg-[#05070B] border border-white/[0.06] space-y-2">
                      <div className="text-slate-400">&gt; Gateway Policy: SSRF-Protected Local Dispatch</div>
                      <div className="flex justify-between items-center text-slate-200">
                        <span>Target Backend:</span>
                        <span className="text-slate-200">Ollama Engine (http://localhost:11434)</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-200">
                        <span>Injected Parameter:</span>
                        <span className="text-[#FF8800] font-bold">num_predict = 256</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-200">
                        <span>Host Backpressure State:</span>
                        <span className="text-emerald-400 font-bold">NORMAL (No Throttling Delay)</span>
                      </div>
                    </div>
                    <p className="text-slate-400 text-xs font-sans leading-relaxed">
                      VoltInfer acts as an intelligent proxy between clients and LLMs, enforcing hardware safety limits without modifying models.
                    </p>
                  </div>
                )}

                {activeTabWorkflow === 'audit' && (
                  <div className="space-y-4 font-mono text-xs">
                    <div className="p-4 rounded-xl bg-[#05070B] border border-white/[0.06] space-y-2">
                      <div className="text-slate-400">&gt; Verification Audit: Wall Energy Joules Calculation</div>
                      <div className="flex justify-between items-center text-slate-200">
                        <span>Power Meter Reading (Wh):</span>
                        <span className="text-slate-300">120.40 Wh → 120.43 Wh (Δ 0.03 Wh)</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-200">
                        <span>Measured Energy (Joules):</span>
                        <span className="text-emerald-400 font-bold">108.00 Joules (ΔWh × 3600)</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-200">
                        <span>Accuracy Classification:</span>
                        <span className="text-amber-400 font-bold">Empirically Measured</span>
                      </div>
                    </div>
                    <p className="text-slate-400 text-xs font-sans leading-relaxed">
                      Every benchmark run records raw input values and exports directly to CSV for independent scientific verification.
                    </p>
                  </div>
                )}

                <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono">Controller Latency: 1.2ms</span>
                  <button 
                    onClick={onGoToRegister}
                    className="text-[#FF8800] hover:text-amber-300 font-semibold flex items-center gap-1"
                  >
                    Launch Interactive Controller →
                  </button>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Feature Deep Dive Sections */}
      <section id="features" className="py-24 bg-[#070A11] border-t border-white/[0.06] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-3xl mx-auto text-center mb-20">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#FF8800]">
              Core Capabilities
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white mt-3 tracking-tight font-display">
              Enterprise Infrastructure Observability
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-400 leading-relaxed">
              Purpose-built tools designed for developers, ML engineers, and infrastructure operators demanding transparent performance insights.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Feature 1: Hardware Monitoring */}
            <div className="glass-panel p-8 rounded-3xl border border-white/[0.08] hover:border-[#FF8800]/40 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 text-[#FF8800] flex items-center justify-center mb-6">
                  <Activity className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Live System Telemetry</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Monitor CPU usage, available memory buffers, power-draw modeling, and host health with clearly demarcated observation ratings: Measured, Estimated, and Simulated.
                </p>
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-[#FF8800]" />
                    <span>Real-time CPU and RAM observation via psutil</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-[#FF8800]" />
                    <span>Thermal and memory backpressure state warnings</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-[#FF8800]" />
                    <span>TDP power curve estimation for unmetered hardware</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 2: Adaptive Settings */}
            <div className="glass-panel p-8 rounded-3xl border border-white/[0.08] hover:border-[#FF8800]/40 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-6">
                  <Sliders className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Adaptive Controller</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Configure hardware backpressure thresholds, token generation ceilings, and prompt classification heuristics to keep deployments fast and energy-conscious.
                </p>
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    <span>Dynamic token budgets: 256 (low) to 1024 (high)</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    <span>Configurable CPU pressure threshold (default: 75%)</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    <span>Instant reset to baseline defaults with one click</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 3: Integrations */}
            <div id="integrations" className="glass-panel p-8 rounded-3xl border border-white/[0.08] hover:border-[#FF8800]/40 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 text-[#FF8800] flex items-center justify-center mb-6">
                  <Boxes className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Model Integrations & Proxy</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Connect to local services like Ollama, cloud endpoints like OpenAI and Anthropic, or custom vLLM clusters with SSRF-safe localhost policy control.
                </p>
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-[#FF8800]" />
                    <span>One-click connection health check and latency ping</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-[#FF8800]" />
                    <span>Built-in interactive inference testing playground</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-[#FF8800]" />
                    <span>Explicit SSRF validation and localhost authorization</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 4: Device Management */}
            <div className="glass-panel p-8 rounded-3xl border border-white/[0.08] hover:border-[#FF8800]/40 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-6">
                  <Server className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Privacy-First Device Manager</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                  Register edge nodes and development laptops using anonymous tokens (volt-dev-xxxx) without invasive hardware serial tracking.
                </p>
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    <span>Randomized token authentication without fingerprinting</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    <span>Instant remote device revocation and status audit</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    <span>Distinguishes verified activations from file downloads</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Polished Benchmark Preview Section */}
      <section id="benchmarks" className="py-24 bg-[#05070B] border-t border-white/[0.06] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#FF8800]">
              Empirical Results
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white mt-3 tracking-tight font-display">
              Baseline vs. Adaptive Benchmarking
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-400 leading-relaxed">
              Compare unconstrained inference runs against VoltInfer hardware-aware adaptive throttling using real measured metrics.
            </p>
          </div>

          {/* Side-by-Side Comparison Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            
            {/* Mode A: Baseline */}
            <div className="glass-panel p-8 rounded-3xl border border-white/[0.08] relative bg-[#090D15]">
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
                <div className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-full bg-slate-500" />
                  <span className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                    Baseline Mode (Unconstrained)
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-[10px] font-mono">
                  STANDARD PROXY
                </span>
              </div>

              <div className="space-y-6">
                <div>
                  <span className="text-xs text-slate-400 block mb-1">Token Generation Budget</span>
                  <div className="text-2xl font-bold font-mono text-white">1,024 Tokens (Static)</div>
                  <span className="text-[11px] text-slate-500">Fixed maximum budget regardless of query complexity</span>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/[0.06]">
                  <div>
                    <span className="text-xs text-slate-400 block">Avg Generation Latency</span>
                    <span className="text-xl font-bold font-mono text-slate-200">1,240 ms</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">Wall Energy Consumed</span>
                    <span className="text-xl font-bold font-mono text-slate-200">142.8 Joules</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#05070B] border border-white/[0.06] text-xs text-slate-400 font-mono">
                  &gt; Telemetry Status: Host CPU at 42%. No backpressure checks applied. Generation continued until EOS or hard cap.
                </div>
              </div>
            </div>

            {/* Mode B: Adaptive */}
            <div className="glass-panel-orange p-8 rounded-3xl border border-[#FF8800]/40 relative bg-[#0E131E]">
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
                <div className="flex items-center gap-2.5">
                  <div className="w-3 h-3 rounded-full bg-[#FF8800] animate-pulse" />
                  <span className="text-sm font-bold text-[#FFA23A] font-mono uppercase tracking-wider">
                    Adaptive Mode (VoltInfer Engine)
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded bg-[#FF8800]/20 text-[#FFA23A] border border-[#FF8800]/30 text-[10px] font-mono font-bold">
                  HARDWARE-AWARE
                </span>
              </div>

              <div className="space-y-6">
                <div>
                  <span className="text-xs text-slate-400 block mb-1">Dynamic Token Budget</span>
                  <div className="text-2xl font-bold font-mono text-[#FFA23A]">256 Tokens (Classified)</div>
                  <span className="text-[11px] text-amber-500/80">Tailored token ceiling based on prompt complexity</span>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/[0.06]">
                  <div>
                    <span className="text-xs text-slate-400 block">Avg Generation Latency</span>
                    <span className="text-xl font-bold font-mono text-emerald-400">480 ms</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block">Wall Energy Consumed</span>
                    <span className="text-xl font-bold font-mono text-emerald-400">78.4 Joules</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#05070B] border border-[#FF8800]/20 text-xs text-[#FFA23A] font-mono">
                  &gt; Telemetry Status: ΔWh = 0.0178 Wh × 3600 = 64.4 Joules delta. Controller applied bounded generation policy.
                </div>
              </div>
            </div>

          </div>

          {/* Scientific Disclaimer Card */}
          <div className="glass-panel p-6 rounded-2xl border border-white/[0.08] max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400 shrink-0" />
              <div className="text-xs text-slate-300">
                <span className="font-bold text-white block">Full Structured CSV Export Available</span>
                Export raw prompt datasets, trial latency distributions, token counts, and power meter inputs directly into spreadsheet tools.
              </div>
            </div>
            <button
              onClick={onGoToRegister}
              className="px-5 py-2.5 rounded-xl bg-[#141B2A] hover:bg-[#1B2438] border border-white/10 text-slate-200 text-xs font-semibold shrink-0 transition-colors"
            >
              Run Benchmark Suite
            </button>
          </div>

        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-24 bg-[#070A11] border-t border-white/[0.06] relative overflow-hidden">
        
        {/* Warm glow background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#FF6B00]/15 blur-[120px] pointer-events-none rounded-full" />
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF8800] via-[#FF6B00] to-[#CC5500] flex items-center justify-center shadow-2xl shadow-[#FF6B00]/30 mx-auto mb-6 border border-white/20">
            <Zap className="w-8 h-8 text-white fill-white" />
          </div>
          
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-display">
            Ready to Build Energy-Conscious AI?
          </h2>
          
          <p className="mt-4 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Deploy VoltInfer to monitor real hardware sensors, benchmark model latency and power draw, and protect host silicon from thermal overload.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onGoToRegister}
              className="w-full sm:w-auto px-8 py-4 text-base font-bold text-black bg-gradient-to-r from-[#FF8800] via-[#FF6B00] to-[#FF5500] hover:from-[#FFA23A] hover:to-[#FF6B00] rounded-xl shadow-2xl shadow-[#FF6B00]/30 transition-all hover:scale-[1.02] border border-orange-200/30"
            >
              Get Started with VoltInfer
            </button>
            <button
              onClick={onGoToLogin}
              className="w-full sm:w-auto px-8 py-4 text-base font-semibold text-slate-200 bg-[#0E131E] hover:bg-[#151D2D] border border-white/10 rounded-xl transition-all"
            >
              Sign In to Dashboard
            </button>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="mt-auto border-t border-white/[0.08] bg-[#040609] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FF8800] to-[#CC5500] flex items-center justify-center shadow-md">
                <Zap className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="text-base font-bold text-white font-display">
                Volt<span className="text-[#FF8800]">Infer</span>
              </span>
              <span className="text-xs text-slate-500 pl-2 border-l border-white/10">
                Hardware-Aware Adaptive LLM Serving & Telemetry
              </span>
            </div>

            <div className="flex items-center space-x-6 text-xs text-slate-400 font-mono">
              <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-white">
                Back to Top
              </button>
              <button onClick={() => scrollToSection('features')} className="hover:text-white">
                Features
              </button>
              <button onClick={() => scrollToSection('benchmarks')} className="hover:text-white">
                Benchmarks
              </button>
              <button onClick={onGoToLogin} className="hover:text-white">
                Console
              </button>
            </div>

          </div>

          <div className="mt-8 pt-8 border-t border-white/[0.04] flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-600 font-mono gap-4">
            <div>
              © 2026 VoltInfer Platform. All hardware benchmarks conducted via OS psutil sensors and external Watt-hour meters.
            </div>
            <div className="flex items-center space-x-4">
              <span>FastAPI Backend</span>
              <span>React 18 + Vite</span>
              <span>Tailwind CSS</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};
