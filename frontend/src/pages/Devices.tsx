import React, { useState, useEffect } from 'react';
import { 
  Laptop, 
  Plus, 
  ShieldBan, 
  Edit3, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Clock, 
  History,
  Activity,
  DownloadCloud
} from 'lucide-react';
import { Device, InstallationEvent } from '../types';
import { api, formatErrorMessage } from '../services/api';

export const Devices: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [events, setEvents] = useState<InstallationEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Register device modal
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [nickname, setNickname] = useState('');
  const [os, setOs] = useState('Windows 11');
  const [appVersion, setAppVersion] = useState('1.0.0');
  const [saving, setSaving] = useState(false);

  // Rename modal
  const [renameDevice, setRenameDevice] = useState<Device | null>(null);
  const [newNickname, setNewNickname] = useState('');

  const fetchDevicesAndEvents = async () => {
    try {
      setLoading(true);
      const [devData, evData] = await Promise.all([
        api.getDevices(),
        api.getEvents()
      ]);
      setDevices(devData);
      setEvents(evData);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch devices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevicesAndEvents();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname) return;
    setSaving(true);
    try {
      await api.registerDevice({
        nickname,
        os,
        app_version: appVersion
      });
      setIsRegisterModalOpen(false);
      setNickname('');
      fetchDevicesAndEvents();
    } catch (err: any) {
      alert(`Registration failed: ${formatErrorMessage(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleRevoke = async (id: string) => {
    if (!window.confirm('Are you sure you want to revoke this device? Revoked devices cannot perform inference.')) return;
    try {
      await api.revokeDevice(id);
      fetchDevicesAndEvents();
    } catch (err: any) {
      alert(`Revocation failed: ${formatErrorMessage(err)}`);
    }
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameDevice || !newNickname) return;
    try {
      await api.updateDevice(renameDevice.id, { nickname: newNickname });
      setRenameDevice(null);
      fetchDevicesAndEvents();
    } catch (err: any) {
      alert(`Rename failed: ${formatErrorMessage(err)}`);
    }
  };

  const activeCount = devices.filter((d) => d.is_active && !d.is_revoked).length;

  return (
    <div className="space-y-8 pb-16 font-sans">
      
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-white/[0.08] relative overflow-hidden bg-[#090D15]/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3 font-display">
              <Laptop className="w-8 h-8 text-[#FF8800]" />
              <span>Registered Devices & Activations</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
              Manage client node credentials with privacy-preserving randomized identifiers (volt-dev-xxxx).
            </p>
          </div>

          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-[#FF8800] to-[#FF6B00] hover:from-[#FFA23A] hover:to-[#FF6B00] text-black font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-[#FF6B00]/25 flex items-center gap-2 transition-all hover:scale-[1.02] border border-orange-200/30 active:scale-[0.98] self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Register Device</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all">
          <span className="text-xs text-slate-400 uppercase font-mono font-semibold">Total Devices</span>
          <div className="mt-2 text-3xl font-extrabold font-mono text-white">{devices.length}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">Associated with your account</span>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all">
          <span className="text-xs text-slate-400 uppercase font-mono font-semibold">Verified Active</span>
          <div className="mt-2 text-3xl font-extrabold font-mono text-emerald-400">{activeCount}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">Active and unrevoked credentials</span>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/[0.08] hover:border-[#FF8800]/30 transition-all">
          <span className="text-xs text-slate-400 uppercase font-mono font-semibold">Activation Events</span>
          <div className="mt-2 text-3xl font-extrabold font-mono text-[#FFA23A]">{events.length}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">Logged downloads & verified installs</span>
        </div>
      </div>

      {/* Device List */}
      <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08]">
        <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4 font-display">
          <Laptop className="w-4 h-4 text-[#FF8800]" />
          <span>Registered Device Credentials</span>
        </h2>

        {devices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase bg-[#06080E] text-slate-400 font-mono">
                <tr>
                  <th className="py-3 px-3.5">Registration ID</th>
                  <th className="py-3 px-3.5">Nickname</th>
                  <th className="py-3 px-3.5">OS & App Version</th>
                  <th className="py-3 px-3.5">First Registered</th>
                  <th className="py-3 px-3.5">Last Seen</th>
                  <th className="py-3 px-3.5">Status</th>
                  <th className="py-3 px-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] font-mono">
                {devices.map((dev) => (
                  <tr key={dev.id} className="hover:bg-[#101625]/30 transition-colors">
                    <td className="py-3 px-3.5 text-[#FFA23A] font-bold">
                      {dev.registration_id}
                    </td>
                    <td className="py-3 px-3.5 text-white font-sans font-semibold">
                      {dev.nickname}
                    </td>
                    <td className="py-3 px-3.5 text-slate-300">
                      {dev.os} (v{dev.app_version})
                    </td>
                    <td className="py-3 px-3.5 text-slate-400">
                      {new Date(dev.first_registered_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3.5 text-slate-400">
                      {new Date(dev.last_seen_at).toLocaleTimeString()}
                    </td>
                    <td className="py-3 px-3.5">
                      {dev.is_revoked ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-rose-500/20 text-rose-400 border border-rose-500/30 font-semibold">
                          REVOKED
                        </span>
                      ) : dev.is_active ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-400 border border-white/10 font-semibold">
                          INACTIVE
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3.5 text-right space-x-2">
                      <button
                        onClick={() => {
                          setRenameDevice(dev);
                          setNewNickname(dev.nickname);
                        }}
                        className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5"
                        title="Rename"
                      >
                        <Edit3 className="w-3.5 h-3.5 inline" />
                      </button>
                      {!dev.is_revoked && (
                        <button
                          onClick={() => handleRevoke(dev.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10"
                          title="Revoke device access"
                        >
                          <ShieldBan className="w-3.5 h-3.5 inline" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-10 text-center text-xs font-mono text-slate-500">
            No devices registered yet. Click 'Register Device' to generate credentials.
          </div>
        )}
      </div>

      {/* Installation & Activation History Log */}
      <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/[0.08]">
        <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4 font-display">
          <History className="w-4 h-4 text-purple-400" />
          <span>Installation & Activation Audit Log</span>
        </h2>

        {events.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase bg-[#06080E] text-slate-400 font-mono">
                <tr>
                  <th className="py-3 px-3.5">Event Type</th>
                  <th className="py-3 px-3.5">Verification Status</th>
                  <th className="py-3 px-3.5">Timestamp</th>
                  <th className="py-3 px-3.5">Audit Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] font-mono">
                {events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[#101625]/30 transition-colors">
                    <td className="py-3 px-3.5 uppercase font-semibold text-slate-200">
                      {ev.event_type}
                    </td>
                    <td className="py-3 px-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        ev.verification_status === 'verified'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {ev.verification_status}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-slate-400">
                      {new Date(ev.created_at).toLocaleString()}
                    </td>
                    <td className="py-3 px-3.5 text-slate-400 text-[11px] max-w-sm truncate">
                      {JSON.stringify(ev.details)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-10 text-center text-xs font-mono text-slate-500">
            No installation events recorded.
          </div>
        )}
      </div>

      {/* Register Device Modal */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md p-6 sm:p-8 rounded-3xl border border-white/10 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2 font-display">
              <Plus className="w-5 h-5 text-[#FF8800]" />
              <span>Register New Client Device</span>
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Generates a privacy-preserving randomized identifier without capturing hardware serials.
            </p>

            <form onSubmit={handleRegister} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Device Nickname</label>
                <input
                  type="text"
                  required
                  placeholder="MacBook Pro Workstation"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF8800]"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Operating System</label>
                <input
                  type="text"
                  value={os}
                  onChange={(e) => setOs(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF8800]"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">VoltInfer App Version</label>
                <input
                  type="text"
                  value={appVersion}
                  onChange={(e) => setAppVersion(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF8800]"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-[#FF8800] to-[#FF6B00] hover:from-[#FFA23A] hover:to-[#FF6B00] disabled:opacity-50"
                >
                  {saving ? 'Registering...' : 'Register Device'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rename Device Modal */}
      {renameDevice && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-sm p-6 rounded-2xl border border-white/10">
            <h2 className="text-base font-bold text-white mb-2 font-display">Rename Device</h2>
            <form onSubmit={handleRename} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">New Nickname</label>
                <input
                  type="text"
                  required
                  value={newNickname}
                  onChange={(e) => setNewNickname(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#FF8800]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setRenameDevice(null)}
                  className="px-3 py-1.5 rounded-lg text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold bg-gradient-to-r from-[#FF8800] to-[#FF6B00] text-black"
                >
                  Save Nickname
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
