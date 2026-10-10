import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Integrations } from './pages/Integrations';
import { EnergyBenchmarking } from './pages/EnergyBenchmarking';
import { HardwareMonitoring } from './pages/HardwareMonitoring';
import { AdaptiveSettings } from './pages/AdaptiveSettings';
import { Devices } from './pages/Devices';
import { AdminPanel } from './pages/AdminPanel';
import { Profile } from './pages/Profile';
import { User } from './types';
import { getAuthToken, clearAuthToken, api } from './services/api';

export function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('voltinfer_user');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return null;
  });

  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [authView, setAuthView] = useState<'landing' | 'login' | 'register'>('landing');

  // Verify auth on mount
  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      api.getMe()
        .then((u) => {
          setUser(u);
          localStorage.setItem('voltinfer_user', JSON.stringify(u));
        })
        .catch(() => {
          clearAuthToken();
          setUser(null);
        });
    }
  }, []);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    setCurrentTab('dashboard');
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {}
    clearAuthToken();
    setUser(null);
    setAuthView('landing');
  };

  // If not logged in, show Landing / Login / Register
  if (!user) {
    if (authView === 'login') {
      return (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onGoToRegister={() => setAuthView('register')}
          onGoToLanding={() => setAuthView('landing')}
        />
      );
    }
    if (authView === 'register') {
      return (
        <Register
          onRegisterSuccess={handleLoginSuccess}
          onGoToLogin={() => setAuthView('login')}
          onGoToLanding={() => setAuthView('landing')}
        />
      );
    }
    return (
      <Landing
        onGoToLogin={() => setAuthView('login')}
        onGoToRegister={() => setAuthView('register')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#05070B] text-slate-100 flex flex-col font-sans selection:bg-[#FF6B00]/30 selection:text-[#FFA23A]">
      {/* Top Header & Navigation */}
      <Navigation
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        user={user}
        onLogout={handleLogout}
      />

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {currentTab === 'dashboard' && <Dashboard onNavigate={setCurrentTab} />}
        {currentTab === 'benchmarks' && <EnergyBenchmarking />}
        {currentTab === 'integrations' && <Integrations />}
        {currentTab === 'hardware' && <HardwareMonitoring />}
        {currentTab === 'controller' && <AdaptiveSettings />}
        {currentTab === 'devices' && <Devices />}
        {currentTab === 'admin' && user.role === 'admin' && <AdminPanel />}
        {currentTab === 'profile' && <Profile user={user} onUserUpdated={setUser} />}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-white/[0.08] bg-[#040609] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF8800] shadow-[0_0_8px_#FF8800]" />
            <span className="text-slate-400">VoltInfer Platform — Hardware-Aware Adaptive LLM Serving & Telemetry</span>
          </div>
          <div className="flex items-center space-x-6 text-[11px] font-mono text-slate-500">
            <span>Client: React + Vite + Tailwind</span>
            <span>API: FastAPI + SQLite</span>
            <span>Engine: Adaptive Proxy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
