import React, { useState } from 'react';
import { User, Lock, Mail, Check, AlertCircle } from 'lucide-react';
import { User as UserType } from '../types';
import { api, formatErrorMessage } from '../services/api';

interface ProfileProps {
  user: UserType | null;
  onUserUpdated: (u: UserType) => void;
}

export const Profile: React.FC<ProfileProps> = ({ user, onUserUpdated }) => {
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSaving(true);
    try {
      const updated = await api.updateProfile({ full_name: fullName, email });
      onUserUpdated(updated);
      localStorage.setItem('voltinfer_user', JSON.stringify(updated));
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 2500);
    } catch (err: any) {
      setProfileError(formatErrorMessage(err));
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    if (newPassword !== newPasswordConfirm) {
      setPwError('New passwords do not match.');
      return;
    }
    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }

    setPwSaving(true);
    try {
      await api.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirm: newPasswordConfirm
      });
      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirm('');
      setPwSuccess(true);
      setTimeout(() => setPwSuccess(false), 2500);
    } catch (err: any) {
      setPwError(formatErrorMessage(err));
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-16 max-w-3xl mx-auto font-sans">
      
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-white/[0.08] relative overflow-hidden bg-[#090D15]/80">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3 font-display">
          <User className="w-8 h-8 text-[#FF8800]" />
          <span>My Account & Security</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
          Manage your personal details, verified email address, and Argon2id security credentials.
        </p>
      </div>

      {/* Profile Form */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/[0.08]">
        <h2 className="text-base font-bold text-white flex items-center gap-2 mb-5 pb-4 border-b border-white/[0.06] font-display">
          <Mail className="w-4 h-4 text-[#FF8800]" />
          <span>Profile Details</span>
        </h2>

        {profileSuccess && (
          <div className="mb-4 p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Profile details updated successfully.</span>
          </div>
        )}

        {profileError && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <span>{profileError}</span>
          </div>
        )}

        <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-medium mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#FF8800]"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-medium mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#FF8800]"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={profileSaving}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF8800] to-[#FF6B00] hover:from-[#FFA23A] hover:to-[#FF6B00] text-black font-bold text-xs disabled:opacity-50 transition-all shadow-md shadow-[#FF6B00]/20"
            >
              {profileSaving ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Password Change Form */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/[0.08]">
        <h2 className="text-base font-bold text-white flex items-center gap-2 mb-5 pb-4 border-b border-white/[0.06] font-display">
          <Lock className="w-4 h-4 text-amber-400" />
          <span>Change Password</span>
        </h2>

        {pwSuccess && (
          <div className="mb-4 p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Password updated securely with Argon2id.</span>
          </div>
        )}

        {pwError && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <span>{pwError}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-medium mb-1.5">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#FF8800]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-medium mb-1.5">New Password (min 8 chars)</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#FF8800]"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Confirm New Password</label>
              <input
                type="password"
                required
                value={newPasswordConfirm}
                onChange={(e) => setNewPasswordConfirm(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#06080E] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#FF8800]"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={pwSaving}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF8800] to-[#FF6B00] hover:from-[#FFA23A] hover:to-[#FF6B00] text-black font-bold text-xs disabled:opacity-50 transition-all shadow-md shadow-[#FF6B00]/20"
            >
              {pwSaving ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};
