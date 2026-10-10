import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Laptop, 
  Boxes, 
  Gauge, 
  CheckCircle2, 
  AlertTriangle, 
  UserCheck, 
  UserX,
  RefreshCw,
  Activity
} from 'lucide-react';
import { AdminSummary, User } from '../types';
import { api, formatErrorMessage } from '../services/api';

export const AdminPanel: React.FC = () => {
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [sumData, usersData, logsData] = await Promise.all([
        api.getAdminSummary(),
        api.getAdminUsers(),
        api.getAdminLogs()
      ]);
      setSummary(sumData);
      setUsers(usersData);
      setLogs(logsData);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load administrative console.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleToggleUser = async (userId: string) => {
    try {
      await api.toggleUserStatus(userId);
      fetchAdminData();
    } catch (err: any) {
      alert(`Action failed: ${formatErrorMessage(err)}`);
    }
  };

  return (
    <div className="space-y-8 pb-16 font-sans">
      
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-orange-500/20 relative overflow-hidden bg-[#090D15]/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3 font-display">
              <ShieldAlert className="w-8 h-8 text-[#FF8800]" />
              <span>System Administration & Audit Console</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
              Protected operations, verified installation tracking, and cluster-wide telemetry audit feed.
            </p>
          </div>

          <button
            onClick={fetchAdminData}
            className="px-4 py-2.5 rounded-xl bg-[#06080E] border border-white/10 text-slate-300 text-xs font-mono flex items-center gap-2 hover:bg-[#101625] hover:text-white transition-colors self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#FF8800]" />
            <span>Refresh Audit Feed</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Aggregate KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all">
          <span className="text-xs text-slate-400 uppercase font-mono font-semibold">Total Users</span>
          <div className="mt-2 text-3xl font-extrabold font-mono text-white">{summary?.total_users ?? 0}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">Registered accounts</span>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all">
          <span className="text-xs text-slate-400 uppercase font-mono font-semibold">Total Devices</span>
          <div className="mt-2 text-3xl font-extrabold font-mono text-[#FFA23A]">{summary?.total_devices ?? 0}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">
            {summary?.verified_activations ?? 0} verified activations
          </span>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all">
          <span className="text-xs text-slate-400 uppercase font-mono font-semibold">Integrations</span>
          <div className="mt-2 text-3xl font-extrabold font-mono text-amber-400">{summary?.total_integrations ?? 0}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">Registered software endpoints</span>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all">
          <span className="text-xs text-slate-400 uppercase font-mono font-semibold">Benchmark Runs</span>
          <div className="mt-2 text-3xl font-extrabold font-mono text-purple-400">{summary?.total_benchmarks ?? 0}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">Cluster-wide evaluations</span>
        </div>
      </div>

      {/* User Management Table */}
      <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08]">
        <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4 font-display">
          <Users className="w-4 h-4 text-[#FF8800]" />
          <span>User Accounts & Permissions</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="text-[11px] uppercase bg-[#06080E] text-slate-400 font-mono">
              <tr>
                <th className="py-3 px-3.5">Full Name</th>
                <th className="py-3 px-3.5">Email Address</th>
                <th className="py-3 px-3.5">Role</th>
                <th className="py-3 px-3.5">Status</th>
                <th className="py-3 px-3.5">Registered At</th>
                <th className="py-3 px-3.5 text-right">Account Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04] font-mono">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#101625]/30 transition-colors">
                  <td className="py-3 px-3.5 text-white font-sans font-medium">{u.full_name}</td>
                  <td className="py-3 px-3.5 text-slate-300">{u.email}</td>
                  <td className="py-3 px-3.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold ${
                      u.role === 'admin'
                        ? 'bg-[#FF8800]/20 text-[#FFA23A] border border-[#FF8800]/30'
                        : 'bg-slate-800 text-slate-300 border border-white/10'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-3.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      u.is_active
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}>
                      {u.is_active ? 'ACTIVE' : 'SUSPENDED'}
                    </span>
                  </td>
                  <td className="py-3 px-3.5 text-slate-400">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-3.5 text-right">
                    <button
                      onClick={() => handleToggleUser(u.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-sans font-semibold transition-colors ${
                        u.is_active
                          ? 'bg-rose-950/60 text-rose-400 hover:bg-rose-900 border border-rose-500/30'
                          : 'bg-emerald-950/60 text-emerald-400 hover:bg-emerald-900 border border-emerald-500/30'
                      }`}
                    >
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Audit Logs */}
      <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08]">
        <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4 font-display">
          <Activity className="w-4 h-4 text-purple-400" />
          <span>System Security & Audit Feed</span>
        </h2>

        {logs.length > 0 ? (
          <div className="overflow-x-auto max-h-80">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase bg-[#06080E] text-slate-400 font-mono sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">Level</th>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Message</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] font-mono text-[11px]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#101625]/30">
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-bold ${
                        log.level === 'error'
                          ? 'bg-rose-500/20 text-rose-400'
                          : log.level === 'warn'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-orange-500/20 text-[#FFA23A]'
                      }`}>
                        {log.level}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[#FFA23A] font-semibold">{log.action}</td>
                    <td className="py-2.5 px-3 text-slate-300 font-sans">{log.message}</td>
                    <td className="py-2.5 px-3 text-slate-500">{new Date(log.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-xs text-slate-500 font-mono py-8 text-center">
            No system audit logs found.
          </div>
        )}
      </div>

    </div>
  );
};
