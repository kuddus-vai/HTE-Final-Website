import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { PageId } from '../types';
import { NfcUser, NfcProfile, NfcProductType, NfcProfileThemeId, NfcProfileThemeMode } from '../types/nfc';
import {
  DEFAULT_PROFILE_THEME_ID,
  DEFAULT_PROFILE_THEME_MODE,
  getSignatureColorForTheme,
} from '../data/nfcProfileThemes';
import { nfcService, sanitizeCardUid } from '../services/nfcService';
import { supabaseStorage } from '../services/supabaseClient';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { MobileProfilePreview } from '../components/MobileProfilePreview';
import { ProfileThemePicker } from '../components/ProfileThemePicker';
import { 
  QrCode, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  CreditCard, 
  Radio, 
  ArrowRight, 
  ArrowLeft, 
  Upload, 
  User, 
  Mail, 
  Phone, 
  Building2, 
  Briefcase, 
  Globe, 
  Lock, 
  ExternalLink,
  Smartphone,
  Eye,
  Check
} from 'lucide-react';

interface SetupPageProps {
  onNavigate: (page: PageId) => void;
  onLoginSuccess?: (user: NfcUser) => void;
}

export const SetupPage: React.FC<SetupPageProps> = ({ onNavigate, onLoginSuccess }) => {
  // Query param check (e.g., /setup?claim=HTC-BLANK-1001)
  const [claimCardUid, setClaimCardUid] = useState<string>('');
  
  // Wizard steps: 1 = Account, 2 = Profile Builder, 3 = Bind Card, 4 = Success
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // User session
  const [currentUser, setCurrentUser] = useState<NfcUser | null>(() => nfcService.getCurrentUser());

  // Step 1: Auth form
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Step 2: Profile Builder form
  const [profileDesignation, setProfileDesignation] = useState('Founder & CEO');
  const [profileCompany, setProfileCompany] = useState('High-Tech Enterprise');
  const [profilePhone, setProfilePhone] = useState('+880 1996-921149');
  const [profileWebsite, setProfileWebsite] = useState('https://hightechenterprise.xyz');
  const [profileBio, setProfileBio] = useState('Passionate about digital transformation, AI systems, and next-gen contact networking.');
  const [profileThemeId, setProfileThemeId] = useState<NfcProfileThemeId>(DEFAULT_PROFILE_THEME_ID);
  const [profileThemeMode, setProfileThemeMode] = useState<NfcProfileThemeMode>(DEFAULT_PROFILE_THEME_MODE);
  const [profileTheme, setProfileTheme] = useState(
    getSignatureColorForTheme(DEFAULT_PROFILE_THEME_ID, DEFAULT_PROFILE_THEME_MODE)
  );
  const [profileProductType, setProfileProductType] = useState<NfcProductType>('business_card');
  const [avatarUrl, setAvatarUrl] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [profileSlug, setProfileSlug] = useState('');

  // Step 3: Card Binding
  const [manualCardUid, setManualCardUid] = useState('');
  const [isBinding, setIsBinding] = useState(false);
  const [bindResult, setBindResult] = useState<{ success: boolean; message: string } | null>(null);
  const [createdProfile, setCreatedProfile] = useState<NfcProfile | null>(null);

  // Step 4: Universal packaging QR preview & card-specific unique dynamic QR
  const [packagingQrUrl, setPackagingQrUrl] = useState('');
  const [boundCardQrUrl, setBoundCardQrUrl] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // Parse ?claim= on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const claim = sanitizeCardUid(params.get('claim') || '');
    if (claim) {
      setClaimCardUid(claim);
      setManualCardUid(claim);
    }

    // Generate Universal Packaging QR for documentation / test preview
    QRCode.toDataURL('https://hightechenterprise.xyz/setup', {
      width: 320,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' }
    }).then(setPackagingQrUrl).catch(console.error);

    // If user is already logged in, jump directly to Step 2 or 3
    const user = nfcService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      setFullName(user.full_name || '');
      setEmail(user.email || '');
      setStep(claim ? 3 : 2);
    }
  }, []);

  // Update slug automatically when fullName changes
  useEffect(() => {
    if (fullName) {
      const generated = fullName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
      setProfileSlug(generated || 'my-profile');
    }
  }, [fullName]);

  // Real auth submission handler (Supabase Auth + bcrypt preview fallback)
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!email.trim() || !password) {
      setAuthError('Please provide your email address and password.');
      return;
    }

    setAuthLoading(true);
    try {
      if (authMode === 'register') {
        const res = await nfcService.registerUser({
          fullName: fullName.trim() || email.split('@')[0],
          email,
          password,
        });
        if (!res.success || !res.user) {
          setAuthError(res.message);
          return;
        }
        if (res.needsEmailConfirm) {
          setAuthError(res.message);
          setAuthMode('login');
          return;
        }
        setCurrentUser(res.user);
        if (onLoginSuccess) onLoginSuccess(res.user);
        setStep(claimCardUid ? 3 : 2);
      } else {
        const res = await nfcService.authenticateUser(email, password);
        if (!res.success || !res.user) {
          setAuthError(res.message);
          return;
        }
        setCurrentUser(res.user);
        setFullName(res.user.full_name || fullName);
        if (onLoginSuccess) onLoginSuccess(res.user);
        setStep(claimCardUid ? 3 : 2);
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Avatar upload
  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingAvatar(true);
    try {
      const user = currentUser || nfcService.getCurrentUser();
      const result = await supabaseStorage.uploadAvatar(file, user?.id || 'usr-temp');
      if (result.url) {
        setAvatarUrl(result.url);
      }
    } catch (err) {
      console.warn('Avatar upload fallback to local preview', err);
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setAvatarUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Step 2 to Step 3: Save draft profile
  const handleSaveProfileDraft = async () => {
    const user = currentUser || nfcService.getCurrentUser();
    if (!user) {
      setStep(1);
      return;
    }

    const newProf: NfcProfile = {
      id: `prof-${Date.now()}`,
      user_id: user.id,
      slug: profileSlug || `user-${Date.now().toString().slice(-4)}`,
      product_type: profileProductType,
      full_name: fullName || 'HTE Customer',
      designation: profileDesignation,
      company_name: profileCompany,
      bio: profileBio,
      avatar_url: avatarUrl,
      cover_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
      theme_id: profileThemeId,
      theme_mode: profileThemeMode,
      theme_color: profileTheme,
      phone: profilePhone,
      email: user.email,
      website: profileWebsite,
      address: 'Dhaka, Savar, Bangladesh',
      social_links: [
        { id: 'lnk-1', platform: 'whatsapp', url: `https://wa.me/${profilePhone.replace(/[^0-9]/g, '')}`, title: 'WhatsApp', display_order: 1, is_active: true },
        { id: 'lnk-2', platform: 'website', url: profileWebsite, title: 'Official Website', display_order: 2, is_active: true }
      ],
      total_scans: 0,
      is_unactivated: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const saved = await nfcService.saveProfile(newProf);
    setCreatedProfile(saved);
    setStep(3);
  };

  // Step 3: 1-Click Permanent Card Binding
  const handleBindCard = async () => {
    const targetUid = manualCardUid.trim() || claimCardUid.trim();
    if (!targetUid) {
      setBindResult({ success: false, message: 'Please enter or scan the Card Serial UID printed on your card.' });
      return;
    }

    const user = currentUser || nfcService.getCurrentUser();
    if (!user) {
      setStep(1);
      return;
    }

    setIsBinding(true);
    setBindResult(null);

    try {
      // Find or create profile if not yet in state
      let activeProf = createdProfile;
      if (!activeProf) {
        const existing = await nfcService.getProfiles(user.id);
        if (existing.length > 0) {
          activeProf = existing[0];
        } else {
          // create a quick one
          activeProf = await nfcService.saveProfile({
            id: `prof-${Date.now()}`,
            user_id: user.id,
            slug: profileSlug || `user-${Date.now().toString().slice(-4)}`,
            product_type: profileProductType,
            full_name: fullName || user.full_name || 'HTE Merchant',
            designation: profileDesignation,
            company_name: profileCompany,
            bio: profileBio,
            avatar_url: avatarUrl,
            cover_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
            theme_id: profileThemeId,
            theme_mode: profileThemeMode,
            theme_color: profileTheme,
            phone: profilePhone,
            email: user.email,
            website: profileWebsite,
            address: 'Dhaka, Savar, Bangladesh',
            social_links: [],
            total_scans: 0,
            is_unactivated: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        }
      }

      setCreatedProfile(activeProf);

      // Perform 1-click permanent bind!
      const res = await nfcService.bindCardPermanently(targetUid, activeProf.id, user.id);
      setIsBinding(false);

      if (res.success) {
        try {
          const dynamicUrl = nfcService.getDynamicCardUrl(targetUid);
          const cardQr = await QRCode.toDataURL(dynamicUrl, {
            width: 360,
            margin: 2,
            color: { dark: '#000000', light: '#ffffff' }
          });
          setBoundCardQrUrl(cardQr);
        } catch (qrErr) {
          console.warn('Dynamic card QR generation failed:', qrErr);
        }
        setBindResult({ success: true, message: res.message });
        setStep(4);
      } else {
        setBindResult({ success: false, message: res.message });
      }
    } catch (err: any) {
      setIsBinding(false);
      setBindResult({ success: false, message: err.message || 'An error occurred while binding card.' });
    }
  };

  // Preview profile object for live glassmorphism preview
  const livePreviewProfile: NfcProfile = {
    id: createdProfile?.id || 'preview-id',
    user_id: currentUser?.id || 'usr-preview',
    slug: profileSlug || 'demo-preview',
    product_type: profileProductType,
    full_name: fullName || 'Your Full Name',
    designation: profileDesignation || 'Your Job Title',
    company_name: profileCompany || 'Your Company Ltd',
    bio: profileBio,
    avatar_url: avatarUrl,
    cover_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    theme_id: profileThemeId,
    theme_mode: profileThemeMode,
    theme_color: profileTheme,
    phone: profilePhone,
    email: email || currentUser?.email || 'contact@domain.com',
    website: profileWebsite,
    address: 'Dhaka, Savar, Bangladesh',
    social_links: [
      { id: 'l1', platform: 'whatsapp', url: `https://wa.me/${profilePhone.replace(/[^0-9]/g, '')}`, title: 'WhatsApp Chat', display_order: 1, is_active: true },
      { id: 'l2', platform: 'website', url: profileWebsite, title: 'Visit Website', display_order: 2, is_active: true }
    ],
    card_uid: manualCardUid || claimCardUid || undefined,
    total_scans: 14,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-8">
      
      {/* Top Banner & Progress Header */}
      <div className="text-center space-y-3">
        <Badge variant="default" className="py-1 px-3.5 mx-auto">
          <QrCode className="w-3.5 h-3.5 text-[#FF8A33]" />
          <span>UNIVERSAL PACKAGING ONBOARDING PORTAL</span>
        </Badge>
        
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
          High-Tech Enterprise NFC Activation
        </h1>
        
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          No custom paperwork needed. Complete this 3-step setup to permanently lock your blank NFC smart card to your profile.
        </p>

        {/* 3-Step Wizard Indicator */}
        <div className="flex items-center justify-center gap-2 sm:gap-4 pt-4 max-w-md mx-auto">
          <div className={`flex items-center gap-1.5 text-xs font-bold ${step >= 1 ? 'text-[#FF8A33]' : 'text-slate-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step >= 1 ? 'bg-[#FF6B00] text-white font-bold' : 'bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400'}`}>
              1
            </span>
            <span className="hidden sm:inline">Account</span>
          </div>
          <div className={`h-0.5 w-8 sm:w-12 ${step >= 2 ? 'bg-[#FF6B00]' : 'bg-slate-200 dark:bg-white/10'}`} />
          
          <div className={`flex items-center gap-1.5 text-xs font-bold ${step >= 2 ? 'text-[#FF8A33]' : 'text-slate-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step >= 2 ? 'bg-[#FF6B00] text-white font-bold' : 'bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400'}`}>
              2
            </span>
            <span className="hidden sm:inline">Profile</span>
          </div>
          <div className={`h-0.5 w-8 sm:w-12 ${step >= 3 ? 'bg-[#FF6B00]' : 'bg-slate-200 dark:bg-white/10'}`} />
          
          <div className={`flex items-center gap-1.5 text-xs font-bold ${step >= 3 ? 'text-[#FF8A33]' : 'text-slate-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step >= 3 ? 'bg-[#FF6B00] text-white font-bold' : 'bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400'}`}>
              3
            </span>
            <span className="hidden sm:inline">Bind Card</span>
          </div>
        </div>
      </div>

      {/* Detected Card Alert if ?claim= was passed */}
      {claimCardUid && step < 4 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4 max-w-xl mx-auto">
          <div className="flex items-center gap-3">
            <Radio className="w-5 h-5 text-amber-500 animate-pulse" />
            <div>
              <p className="text-xs font-bold text-amber-700 dark:text-amber-300">Physical Card Tap Detected!</p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 font-mono">Serial: {claimCardUid}</p>
            </div>
          </div>
          <Badge variant="amber" className="text-[10px] font-mono">Ready to Bind</Badge>
        </div>
      )}

      {/* STEP 1: Account Creation or Sign In */}
      {step === 1 && (
        <div className="max-w-md mx-auto space-y-6">
          <Card glow className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                {authMode === 'register' ? 'Create Merchant Account' : 'Sign In to Existing Account'}
              </h2>
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.04] p-1 rounded-lg border border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`text-[11px] px-2.5 py-1 rounded-md font-semibold transition-all ${
                    authMode === 'register' ? 'bg-[#FF6B00] text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`text-[11px] px-2.5 py-1 rounded-md font-semibold transition-all ${
                    authMode === 'login' ? 'bg-[#FF6B00] text-white shadow' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Sign In
                </button>
              </div>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-300">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="e.g. Avi Mistry"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <p className="text-[10px] text-slate-500">
                  You will use this password to edit your NFC profile anytime at /dashboard.
                </p>
              </div>

              <Button
                type="submit"
                variant="default"
                size="lg"
                disabled={authLoading}
                className="w-full font-bold shadow-lg shadow-orange-500/20"
              >
                <span>{authLoading ? 'Setting up session...' : (authMode === 'register' ? 'Next: Build Digital Profile' : 'Sign In & Continue')}</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </form>

            <div className="pt-2 text-center text-xs text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 inline mr-1 text-emerald-400" />
              <span>Zero-trust cryptographic security • High-Tech Enterprise BD</span>
            </div>
          </Card>
        </div>
      )}

      {/* STEP 2: Digital Profile Builder + Real-time Mobile Preview */}
      {step === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Form Column */}
          <div className="lg:col-span-7 space-y-6">
            <Card glow className="p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                    Step 2: Customize Digital Profile
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    This information appears instantly when anyone taps your physical NFC card.
                  </p>
                </div>
                <Badge variant="default" className="text-[10px] font-mono">
                  LIVE PREVIEW
                </Badge>
              </div>

              <div className="space-y-4">
                
                {/* Form factor selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">NFC Hardware Product Type</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'business_card', label: 'Business Card' },
                      { id: 'google_review', label: 'Review Stand' },
                      { id: 'social_share', label: 'Social Share' },
                      { id: 'smart_ring', label: 'Smart Ring' }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setProfileProductType(item.id as NfcProductType)}
                        className={`p-2.5 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                          profileProductType === item.id 
                            ? 'bg-[#FF6B00]/15 border-[#FF6B00] text-[#D45500] dark:text-white shadow-sm' 
                            : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-white/20'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Avatar uploader */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Profile Photo / Logo</label>
                  <div className="flex items-center gap-4">
                    <img 
                      src={avatarUrl} 
                      alt="Avatar" 
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-200 dark:border-white/10" 
                    />
                    <div className="space-y-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-300 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-white/[0.1] cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-[#FF6B00] dark:text-[#FF8A33]" />
                        <span>{isUploadingAvatar ? 'Uploading...' : 'Upload Image'}</span>
                        <input type="file" accept="image/*" onChange={handleAvatarFile} className="hidden" />
                      </label>
                      <p className="text-[10px] text-slate-500">JPG, PNG, WebP supported via Supabase CDN</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Avi Mistry"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Job Title / Designation</label>
                    <input
                      type="text"
                      value={profileDesignation}
                      onChange={(e) => setProfileDesignation(e.target.value)}
                      placeholder="e.g. Managing Director"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Company Name</label>
                    <input
                      type="text"
                      value={profileCompany}
                      onChange={(e) => setProfileCompany(e.target.value)}
                      placeholder="e.g. High-Tech Enterprise"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Phone / WhatsApp Number</label>
                    <input
                      type="text"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      placeholder="+880 1996-921149"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Website URL</label>
                  <input
                    type="url"
                    value={profileWebsite}
                    onChange={(e) => setProfileWebsite(e.target.value)}
                    placeholder="https://hightechenterprise.xyz"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Personal / Brand Bio</label>
                  <textarea
                    rows={2}
                    value={profileBio}
                    onChange={(e) => setProfileBio(e.target.value)}
                    placeholder="Short description for visitors..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>

                <div className="pt-1">
                  <ProfileThemePicker
                    selectedThemeId={profileThemeId}
                    selectedMode={profileThemeMode}
                    compactGrid
                    onSelectTheme={(nextId) => {
                      setProfileThemeId(nextId);
                      setProfileTheme(getSignatureColorForTheme(nextId, profileThemeMode));
                    }}
                    onSelectMode={(nextMode) => {
                      setProfileThemeMode(nextMode);
                      setProfileTheme(getSignatureColorForTheme(profileThemeId, nextMode));
                    }}
                  />
                </div>

                {/* Profile Slug / URL */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-1">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Your Permanent Web Handle:</span>
                  <div className="font-mono text-xs text-[#D45500] dark:text-amber-300 font-semibold break-all">
                    https://hightechenterprise.xyz/{profileSlug}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setStep(1)}
                    className="border-slate-300 dark:border-white/10 text-xs text-slate-700 dark:text-slate-200"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                    <span>Back</span>
                  </Button>

                  <Button
                    type="button"
                    variant="default"
                    size="md"
                    onClick={handleSaveProfileDraft}
                    className="font-bold shadow-lg shadow-orange-500/20 text-xs sm:text-sm"
                  >
                    <span>Next: 1-Click Bind Card</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Real-Time Mobile Profile Preview Column */}
          <div className="lg:col-span-5 sticky top-28">
            <div className="text-center pb-2 text-xs font-mono text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-[#FF6B00] dark:text-[#FF8A33]" />
              <span>Real-Time Live Device Preview</span>
            </div>
            <MobileProfilePreview profile={livePreviewProfile} />
          </div>

        </div>
      )}

      {/* STEP 3: 1-Click Card Binding */}
      {step === 3 && (
        <div className="max-w-xl mx-auto space-y-6">
          <Card glow className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                  Step 3: 1-Click Permanent Card Binding
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Lock your physical NFC hardware card to your new digital profile.
                </p>
              </div>
              <Badge variant="amber" className="text-[10px] font-mono">
                FINAL STEP
              </Badge>
            </div>

            {/* Target Profile Summary */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex items-center gap-3">
              <img 
                src={avatarUrl} 
                alt="Avatar" 
                className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-white/20" 
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{fullName || 'Merchant Profile'}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{profileDesignation} • {profileCompany}</p>
                <p className="text-[10px] font-mono text-[#D45500] dark:text-amber-300">hightechenterprise.xyz/{profileSlug}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStep(2)}
                className="text-[10px] border-slate-300 dark:border-white/10 h-7 text-slate-700 dark:text-slate-200"
              >
                Edit
              </Button>
            </div>

            {bindResult && (
              <div className={`p-4 rounded-2xl text-xs ${
                bindResult.success 
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300' 
                  : 'bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300'
              }`}>
                {bindResult.message}
              </div>
            )}

            {/* Card UID Input / Detection */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Card Serial UID</span>
                  <span className="text-[10px] text-slate-500 font-normal">
                    Printed on back of physical card (e.g. HTC-BLANK-1001)
                  </span>
                </label>
                <div className="relative">
                  <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="HTC-BLANK-1001"
                    value={manualCardUid}
                    onChange={(e) => setManualCardUid(e.target.value.toUpperCase())}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-sm font-mono uppercase tracking-wide placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              {/* Explanatory Guidance */}
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                  <Radio className="w-4 h-4" />
                  <span>How Permanent Binding Works:</span>
                </div>
                <ul className="text-[11px] text-slate-700 dark:text-slate-300 space-y-1 list-disc list-inside">
                  <li>Zero PIN needed: Since you are authenticated, this locks instantly to your profile.</li>
                  <li>Pairs a unique Dynamic QR &amp; NFC antenna route pointing to <code className="font-mono">/{manualCardUid || 'HTC-UID'}</code>.</li>
                  <li>Edit anytime: Update phone number or social links at /dashboard without touching the card.</li>
                </ul>
              </div>

              {/* 1-Click Permanent Claim Button */}
              <Button
                type="button"
                variant="default"
                size="lg"
                disabled={isBinding || !manualCardUid}
                onClick={handleBindCard}
                className="w-full font-bold shadow-xl shadow-orange-500/25 py-3 text-sm"
              >
                <Sparkles className="w-4 h-4 mr-2 text-white" />
                <span>{isBinding ? 'Locking Card to Profile...' : `Claim & Permanently Bind ${manualCardUid || 'Card'} (1-Click)`}</span>
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* STEP 4: Permanent Success & Verification */}
      {step === 4 && (
        <div className="max-w-xl mx-auto space-y-6 text-center">
          <Card glow className="p-8 sm:p-10 space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <Badge variant="success" className="mx-auto font-mono text-[10px]">
                CARD PERMANENTLY BOUND &amp; ACTIVE
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                Your NFC Card &amp; Dynamic QR are Live!
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Card <span className="font-mono text-[#D45500] dark:text-amber-300 font-bold">{manualCardUid}</span> is now permanently connected to <span className="text-slate-900 dark:text-white font-bold">{fullName}</span>.
              </p>
            </div>

            {/* Unique Dynamic QR Code paired with this NFC Hardware Unit */}
            {boundCardQrUrl && (
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex flex-col items-center gap-3">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Unique Dynamic QR for {manualCardUid}
                </span>
                <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-lg">
                  <img src={boundCardQrUrl} alt={`Dynamic QR for ${manualCardUid}`} className="w-40 h-40" />
                </div>
                <a
                  href={boundCardQrUrl}
                  download={`${manualCardUid}-dynamic-qr.png`}
                  className="text-xs font-bold text-[#FF6B00] hover:underline"
                >
                  Download Card Dynamic QR (PNG) ↓
                </a>
              </div>
            )}

            {/* Test Tap Simulator Box */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-left space-y-3">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Public Card Resolution URL:</span>
                <span className="text-emerald-600 dark:text-emerald-400 text-[10px] font-mono">0.02s Ultra-fast CDN</span>
              </div>
              <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-900 font-mono text-xs text-amber-300 break-all select-all border border-slate-700">
                <span>https://hightechenterprise.xyz/{manualCardUid}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(`https://hightechenterprise.xyz/${manualCardUid}`);
                    setCopiedLink(true);
                    setTimeout(() => setCopiedLink(false), 2000);
                  }}
                  className="shrink-0 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[10px] cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : 'Copy'}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                When someone taps your card or scans its unique dynamic QR, it instantly resolves to your live profile anywhere in the world.
              </p>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <Button
                variant="default"
                size="md"
                onClick={() => {
                  window.history.pushState({ page: 'nfc' }, '', `/${manualCardUid}`);
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
                className="font-bold text-xs"
              >
                <Smartphone className="w-4 h-4 mr-1.5" />
                <span>Test Live Tap View</span>
              </Button>

              <Button
                variant="outline"
                size="md"
                onClick={() => onNavigate('dashboard')}
                className="border-slate-300 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <Building2 className="w-4 h-4 mr-1.5 text-[#FF8A33]" />
                <span>Go to Dashboard</span>
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Universal Packaging Specification Banner */}
      <div className="p-6 rounded-3xl bg-white/90 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 shadow-sm max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center sm:text-left">
          <Badge variant="outline" className="text-[10px] font-mono text-amber-600 dark:text-amber-400 border-amber-500/30">
            FOR HTE HARDWARE LOGISTICS
          </Badge>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Universal Packaging QR Standard</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-lg">
            Print this single QR code on the back of all card sleeves. No customer names or unique slips required in shipments.
          </p>
        </div>

        {packagingQrUrl && (
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-white rounded-xl border border-slate-200 shadow-lg">
              <img src={packagingQrUrl} alt="Setup QR" className="w-16 h-16" />
            </div>
            <div className="text-left">
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block">DESTINATION URL:</span>
              <span className="text-xs font-mono text-[#D45500] dark:text-amber-300 font-bold block">hightechenterprise.xyz/setup</span>
              <a
                href={packagingQrUrl}
                download="hte-universal-packaging-qr.png"
                className="text-[11px] text-[#FF6B00] dark:text-[#FF8A33] hover:underline font-semibold block mt-1"
              >
                Download Vector PNG ↓
              </a>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
