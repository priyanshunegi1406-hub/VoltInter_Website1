import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  LayoutDashboard, 
  Boxes, 
  Sliders, 
  Activity, 
  Gauge, 
  Laptop, 
  ShieldAlert, 
  User as UserIcon, 
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { User, HardwareTelemetry } from '../types';
import { api } from '../services/api';

interface NavigationProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  user: User | null;
  onLogout: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  setCurrentTab,
  user,
  onLogout
}) => {
  const [telemetry, setTelemetry] = useState<HardwareTelemetry | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchTelemetry = async () => {
      try {
        const data = await api.getTelemetry();
        if (isMounted) setTelemetry(data);
      } catch {
        // Ignore unauthenticated or network error on polling
      }
    };

    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 6000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'benchmarks', label: 'Energy Benchmarks', icon: Gauge },
    { id: 'integrations', label: 'Integrations & Proxy', icon: Boxes },
    { id: 'hardware', label: 'Hardware Telemetry', icon: Activity },
    { id: 'controller', label: 'Adaptive Controller', icon: Sliders },
    { id: 'devices', label: 'Device Manager', icon: Laptop },
    { id: 'profile', label: 'My Account', icon: UserIcon },
  ];

  if (user?.role === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin Console', icon: ShieldAlert });
  }

  return (
    <header className="sticky top-0 z-50 bg-[#05070B]/90 backdrop-blur-xl border-b border-white/[0.08] shadow-xl shadow-black/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group" 
            onClick={() => setCurrentTab('dashboard')}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF8800] via-[#FF6B00] to-[#CC5500] flex items-center justify-center shadow-lg shadow-[#FF6B00]/30 border border-white/20 group-hover:scale-105 transition-transform duration-200">
              <Zap className="w-5 h-5 text-white fill-white" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-white flex items-center gap-0.5 font-display">
                Volt<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF8800] to-[#FFA23A]">Infer</span>
              </span>
              <span className="text-[9px] tracking-widest uppercase font-mono text-amber-500/90 font-semibold block -mt-1">
                Hardware-Aware AI
              </span>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#111724] text-[#FFA23A] border border-[#FF8800]/40 shadow-sm shadow-[#FF8800]/15 font-semibold'
                      : 'text-slate-400 hover:text-white hover:bg-[#0D121D]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#FF8800]' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Header: Telemetry pill & User dropdown */}
          <div className="hidden sm:flex items-center space-x-3">
            {telemetry && (
              <div 
                onClick={() => setCurrentTab('hardware')}
                className="cursor-pointer flex items-center space-x-2 px-3 py-1.5 rounded-full bg-[#090D15] border border-white/[0.08] text-xs font-mono hover:border-[#FF8800]/40 transition-colors shadow-inner"
                title="Click to view full hardware telemetry"
              >
                <div className="w-2 h-2 rounded-full bg-[#FF8800] animate-pulse" />
                <span className="text-slate-500">CPU:</span>
                <span className="text-slate-200 font-semibold">{telemetry.cpu_percent.value ?? 'N/A'}%</span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-500">RAM:</span>
                <span className="text-slate-200 font-semibold">{telemetry.ram_available_gb.value ?? 'N/A'} GB</span>
              </div>
            )}

            <div className="flex items-center space-x-2 pl-3 border-l border-white/[0.08]">
              <div className="text-right">
                <div className="text-xs font-semibold text-slate-200">{user?.full_name}</div>
                <div className="text-[10px] text-amber-500 capitalize font-mono">{user?.role}</div>
              </div>
              <button
                onClick={onLogout}
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-[#111724] rounded-lg transition-colors"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile hamburger */}
          <div className="flex lg:hidden items-center space-x-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-[#090D15] border border-white/10 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#070A11] border-b border-white/10 px-4 pt-3 pb-5 space-y-1.5 shadow-2xl">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  isActive
                    ? 'bg-[#111724] text-[#FFA23A] border border-[#FF8800]/40'
                    : 'text-slate-300 hover:bg-[#0D121D]'
                }`}
              >
                <Icon className="w-5 h-5 text-[#FF8800]" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <div className="pt-3 border-t border-white/10 flex items-center justify-between px-2">
            <span className="text-xs text-slate-400 font-mono">{user?.email}</span>
            <button
              onClick={onLogout}
              className="text-xs text-rose-400 font-medium flex items-center gap-1 hover:underline"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
