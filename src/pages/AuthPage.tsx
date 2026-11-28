import React, { useEffect, useState } from 'react';
import { PageId } from '../types';
import { NfcUser } from '../types/nfc';
import {
  isSupabaseConfigured,
  nfcService,
  sanitizeCardUid,
} from '../services/nfcService';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  Mail,
  User,
  ArrowRight,
  QrCode,
  ShieldCheck,
  Radio,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';

interface AuthPageProps {
  onNavigate: (page: PageId) => void;
  onLoginSuccess: (user: NfcUser, claimCardUid?: string) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onNavigate, onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [claimCardUid, setClaimCardUid] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const claim = sanitizeCardUid(params.get('claim') || '');
    if (claim) {
      setClaimCardUid(claim);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await nfcService.registerUser({
          fullName: fullName.trim() || email.split('@')[0],
          email,
          password,
        });
        if (!res.success) {
          setError(res.message);
          return;
        }
        if (res.needsEmailConfirm || !res.user) {
          setInfoMsg(res.message);
          setMode('login');
          return;
        }
        onLoginSuccess(res.user, claimCardUid || undefined);
        return;
      }

      // Sign In
      const res = await nfcService.authenticateUser(email, password);
      if (!res.success || !res.user) {
        setError(res.message);
        return;
      }
      onLoginSuccess(res.user, claimCardUid || undefined);
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10 space-y-6">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <Badge variant="default" className="py-1 px-3.5 mx-auto">
          <QrCode className="w-3.5 h-3.5 text-[#FF6B00]" />
          <span>NFC SMART BUSINESS PORTAL</span>
        </Badge>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
          {mode === 'login' ? 'Portal Sign In' : 'Create Client Account'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          {mode === 'login'
            ? 'Sign in to manage your digital NFC profile, themes, and scan analytics.'
            : 'Create your NFC account to customize your digital card and track scans.'}
        </p>
      </div>

      {/* Pending Physical Card Claim Banner */}
      {claimCardUid && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Radio className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                Card Claim Ready
              </div>
              <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300">
                Sign in or register to bind <strong>{claimCardUid}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Auth Mode Switcher Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
            setInfoMsg('');
          }}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            mode === 'login'
              ? 'bg-white dark:bg-[#0B0F1A] text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
            setInfoMsg('');
          }}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            mode === 'register'
              ? 'bg-white dark:bg-[#0B0F1A] text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Register
        </button>
      </div>

      {/* Auth Card */}
      <Card glow className="p-6 sm:p-8 bg-white dark:bg-[#0C101C] border border-slate-200 dark:border-white/15 shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs text-red-600 dark:text-red-300 font-medium">
              {error}
            </div>
          )}

          {infoMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300 font-medium flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {mode === 'register' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Full Name / Brand Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rahim Ahmed"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:border-[#FF6B00]"
                />
                <User className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3.5 top-3" />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:border-[#FF6B00]"
              />
              <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3.5 top-3" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Password {mode === 'register' && <span className="text-slate-400 font-normal">(min 6 chars)</span>}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full px-4 py-2.5 pr-11 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:border-[#FF6B00]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="default"
            size="lg"
            className="w-full font-bold shadow-lg shadow-[#FF6B00]/25 mt-2"
            disabled={loading}
          >
            {loading
              ? 'Verifying...'
              : mode === 'login'
                ? claimCardUid
                  ? `Sign In & Claim ${claimCardUid}`
                  : 'Sign In'
                : claimCardUid
                  ? `Create Account & Claim ${claimCardUid}`
                  : 'Create Account & Continue'}
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>

          <div className="pt-3 text-center border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => onNavigate('setup')}
              className="text-[#FF6B00] hover:underline font-semibold cursor-pointer"
            >
              Have a new NFC Box? Use /setup →
            </button>
            <button
              type="button"
              onClick={() => onNavigate('nfc')}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              NFC Info
            </button>
          </div>
        </form>
      </Card>

      {/* Security Notice */}
      <div className="flex items-center justify-center gap-2 text-xs text-slate-500 font-mono">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>
          {isSupabaseConfigured
            ? 'Encrypted Auth & Role-Based Access • hightechenterprise.xyz'
            : 'Encrypted Portal Session • hightechenterprise.xyz'}
        </span>
      </div>
    </div>
  );
};
