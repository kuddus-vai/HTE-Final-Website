import React, { useEffect, useState } from 'react';
import { PageId } from '../types';
import { NfcUser } from '../types/nfc';
import {
  isSupabaseConfigured,
  nfcService,
  PRIMARY_ADMIN_EMAIL,
  PRIMARY_ADMIN_NAME,
  sanitizeCardUid,
  SUPABASE_NFC_SCHEMA_SQL,
  supabaseHealth,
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
  KeyRound,
  CheckCircle2,
  Eye,
  EyeOff,
  Database,
  Copy,
  Check,
  AlertTriangle,
} from 'lucide-react';

interface AuthPageProps {
  onNavigate: (page: PageId) => void;
  onLoginSuccess: (user: NfcUser, claimCardUid?: string) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onNavigate, onLoginSuccess }) => {
  const showAdminSetupTab = isSupabaseConfigured || !nfcService.hasInitializedLocalAdmin();
  const startInAdminSetup = !isSupabaseConfigured && !nfcService.hasInitializedLocalAdmin();

  const [needsAdminBootstrap, setNeedsAdminBootstrap] = useState<boolean>(() => showAdminSetupTab);
  const [mode, setMode] = useState<'login' | 'register' | 'init-admin'>(() =>
    startInAdminSetup ? 'init-admin' : 'login'
  );

  const [claimCardUid, setClaimCardUid] = useState('');
  const [email, setEmail] = useState(() => (startInAdminSetup ? PRIMARY_ADMIN_EMAIL : ''));
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState(() => (startInAdminSetup ? PRIMARY_ADMIN_NAME : ''));
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Supabase schema check (prevents chicken-and-egg lock if SQL hasn't been run yet)
  const [missingTables, setMissingTables] = useState<string[]>([]);
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const claim = sanitizeCardUid(params.get('claim') || '');
    if (claim) {
      setClaimCardUid(claim);
      if (mode === 'init-admin') {
        setMode('login');
        setEmail('');
        setFullName('');
      }
    }

    if (isSupabaseConfigured) {
      supabaseHealth.checkTables().then((status) => {
        setMissingTables(status.missingTables);
      });
    }
  }, []);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_NFC_SCHEMA_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 3000);
    } catch {
      setError('Could not copy to clipboard automatically.');
    }
  };

  const switchToAdminSetup = () => {
    setMode('init-admin');
    setEmail(PRIMARY_ADMIN_EMAIL);
    setFullName(PRIMARY_ADMIN_NAME);
    setError('');
    setInfoMsg('');
  };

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
      if (mode === 'init-admin') {
        const res = await nfcService.setupInitialAdmin({
          fullName: fullName.trim() || PRIMARY_ADMIN_NAME,
          email,
          password,
        });
        if (!res.success || !res.user) {
          setError(res.message);
          return;
        }
        if (res.needsEmailConfirm) {
          setInfoMsg(res.message);
          setMode('login');
          return;
        }
        if (!isSupabaseConfigured) {
          setNeedsAdminBootstrap(false);
        }
        onLoginSuccess(res.user, claimCardUid || undefined);
        return;
      }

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

  const isInvalidLoginErr =
    error.toLowerCase().includes('invalid login') ||
    error.toLowerCase().includes('no account found');

  return (
    <div className="max-w-md mx-auto px-4 py-10 space-y-6">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <Badge variant="default" className="py-1 px-3.5 mx-auto">
          <QrCode className="w-3.5 h-3.5 text-[#FF6B00]" />
          <span>NFC SMART BUSINESS PORTAL</span>
        </Badge>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
          {mode === 'init-admin'
            ? 'Create First Admin'
            : mode === 'login'
              ? 'Portal Sign In'
              : 'Create Client Account'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          {mode === 'init-admin'
            ? isSupabaseConfigured
              ? 'Register your primary owner account in Supabase Auth to unlock /admin.'
              : 'Set your private administrator password to unlock /admin in preview mode.'
            : mode === 'login'
              ? 'Admins are routed to /admin. Customers are routed to /dashboard.'
              : 'Create your NFC account to customize your digital card and track scans.'}
        </p>
      </div>

      {/* Supabase Tables Setup Helper (only appears if Supabase is connected AND tables are missing) */}
      {isSupabaseConfigured && missingTables.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <div className="font-bold">Supabase Connected — Database Tables Needed</div>
              <p className="text-[11px] leading-relaxed">
                Missing table(s): <span className="font-mono font-semibold">{missingTables.join(', ')}</span>. Copy the SQL script below and run it once in your <strong>Supabase Dashboard → SQL Editor</strong>.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopySql}
            className="w-full text-xs font-bold border-amber-400 dark:border-amber-500/40"
          >
            {copiedSql ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                Copied Full Supabase SQL + Auto-Admin Trigger!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Supabase SQL Setup Script
              </>
            )}
          </Button>
        </div>
      )}

      {/* Pending Physical Card Claim Banner */}
      {claimCardUid && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Radio className="w-4 h-4 text-amber-600 dark:text-amber-400 animate-pulse shrink-0" />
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
          }}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            mode === 'register'
              ? 'bg-white dark:bg-[#0B0F1A] text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Register
        </button>
        {needsAdminBootstrap && (
          <button
            type="button"
            onClick={switchToAdminSetup}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mode === 'init-admin'
                ? 'bg-[#FF6B00] text-white shadow-xs'
                : 'text-[#D45500] dark:text-[#FF8A33]'
            }`}
          >
            Setup Admin
          </button>
        )}
      </div>

      {/* Auth Card */}
      <Card glow className="p-6 sm:p-8 bg-white dark:bg-[#0C101C] border border-slate-200 dark:border-white/15 shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'init-admin' && (
            <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/30 text-[11px] text-orange-900 dark:text-orange-200 flex items-start gap-2">
              <KeyRound className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
              <span>
                <strong>1-Step First Admin:</strong> <strong>{PRIMARY_ADMIN_EMAIL}</strong> is pre-filled as the primary owner. Enter your chosen password below to create your Admin account {isSupabaseConfigured ? 'directly in Supabase Auth' : 'in preview mode'}.
              </span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs text-red-600 dark:text-red-300 font-medium space-y-2">
              <div>{error}</div>
              {mode === 'login' && isInvalidLoginErr && (
                <button
                  type="button"
                  onClick={switchToAdminSetup}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FF6B00] hover:underline cursor-pointer"
                >
                  First time signing in? Create Admin ({PRIMARY_ADMIN_EMAIL}) →
                </button>
              )}
            </div>
          )}

          {infoMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300 font-medium flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {(mode === 'register' || mode === 'init-admin') && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {mode === 'init-admin' ? 'Admin Full Name' : 'Full Name / Brand Name'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={mode === 'init-admin' ? PRIMARY_ADMIN_NAME : 'e.g. Rahim Ahmed'}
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
                placeholder={mode === 'init-admin' ? PRIMARY_ADMIN_EMAIL : 'name@company.com'}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:border-[#FF6B00]"
              />
              <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute right-3.5 top-3" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Password {mode !== 'login' && <span className="text-slate-400 font-normal">(min 6 chars)</span>}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'init-admin' ? 'Enter your chosen admin password' : '••••••••'}
                required
                minLength={6}
                autoFocus={mode === 'init-admin'}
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
              : mode === 'init-admin'
                ? 'Create Admin & Open /admin'
                : mode === 'login'
                  ? claimCardUid
                    ? `Sign In & Claim ${claimCardUid}`
                    : 'Sign In'
                  : claimCardUid
                    ? `Create Account & Claim ${claimCardUid}`
                    : 'Create Account & Continue'}
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>

          {isSupabaseConfigured && (
            <div className="pt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Database className="w-3.5 h-3.5 text-emerald-500" />
                Supabase Live Connected
              </span>
              <button
                type="button"
                onClick={handleCopySql}
                className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300 hover:text-[#FF6B00] cursor-pointer"
              >
                {copiedSql ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                {copiedSql ? 'SQL Copied' : 'Copy SQL Schema'}
              </button>
            </div>
          )}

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

      {/* Security & Backend Mode Notice */}
      <div className="flex items-center justify-center gap-2 text-xs text-slate-500 font-mono">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>
          {isSupabaseConfigured
            ? 'Supabase Auth & RLS Protected • hightechenterprise.xyz'
            : 'Bcrypt Local Preview Mode • Connect Supabase in /admin'}
        </span>
      </div>
    </div>
  );
};
