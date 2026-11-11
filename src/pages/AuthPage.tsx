import React, { useState } from 'react';
import { PageId } from '../types';
import { NfcUser } from '../types/nfc';
import { nfcService } from '../services/nfcService';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { 
  KeyRound, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles,
  QrCode,
  ShieldCheck
} from 'lucide-react';

interface AuthPageProps {
  onNavigate: (page: PageId) => void;
  onLoginSuccess: (user: NfcUser) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onNavigate, onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide your email and password.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      // Clean auth session
      const user: NfcUser = {
        id: `usr-${Date.now()}`,
        email: email.trim().toLowerCase(),
        full_name: fullName.trim() || email.split('@')[0],
        role: 'user',
        created_at: new Date().toISOString()
      };

      nfcService.setCurrentUser(user);
      setLoading(false);
      onLoginSuccess(user);
      onNavigate('dashboard');
    }, 450);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <Badge variant="default" className="py-1 px-3.5 mx-auto">
          <QrCode className="w-3.5 h-3.5 text-[#FF8A33]" />
          <span>NFC SMART BUSINESS PORTAL</span>
        </Badge>
        <h1 className="text-3xl font-black text-white font-['Outfit',sans-serif]">
          {mode === 'login' ? 'Merchant Portal Sign In' : 'Create Merchant Account'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          {mode === 'login' 
            ? 'Manage your NFC business card, Google Review stand, or Smart Ring.' 
            : 'Register to link, customize and analyze your smart NFC hardware.'}
        </p>
      </div>

      {/* Auth Card */}
      <Card glow className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
              {error}
            </div>
          )}

          {mode === 'register' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Full Name / Brand Name</label>
              <div className="relative">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Avi Mistry"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#FF6B00]"
                />
                <User className="w-4 h-4 text-slate-500 absolute right-3.5 top-3" />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Business or Personal Email</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#FF6B00]"
              />
              <Mail className="w-4 h-4 text-slate-500 absolute right-3.5 top-3" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">Password</label>
            </div>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#FF6B00]"
              />
              <Lock className="w-4 h-4 text-slate-500 absolute right-3.5 top-3" />
            </div>
          </div>

          <Button
            type="submit"
            variant="default"
            size="lg"
            className="w-full font-bold shadow-lg shadow-[#FF6B00]/25 mt-4"
            disabled={loading}
          >
            {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In to Dashboard' : 'Create Account & Continue'}
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>

          {/* Mode Switcher */}
          <div className="pt-3 text-center border-t border-white/5">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
              }}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              {mode === 'login' 
                ? "Don't have an account yet? Register here" 
                : 'Already have an account? Sign in'}
            </button>
          </div>
        </form>
      </Card>

      {/* Security notice */}
      <div className="flex items-center justify-center gap-2 text-xs text-slate-500 font-mono">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>Encrypted session • hightechenterprise.xyz platform</span>
      </div>
    </div>
  );
};
