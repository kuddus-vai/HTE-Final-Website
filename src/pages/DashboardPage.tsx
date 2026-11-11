import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { PageId } from '../types';
import { NfcProfile, NfcCard, NfcUser, NfcProductType } from '../types/nfc';
import { nfcService } from '../services/nfcService';
import { downloadVCard } from '../utils/vcard';
import { DashboardWidget } from '../components/DashboardWidget';
import { MobileProfilePreview } from '../components/MobileProfilePreview';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { 
  CreditCard, 
  QrCode as QrIcon, 
  BarChart3, 
  Settings, 
  Plus, 
  Trash2, 
  Check, 
  Copy, 
  ExternalLink, 
  Sparkles, 
  User, 
  Building2, 
  Phone, 
  Mail, 
  Globe, 
  Share2, 
  Star, 
  ShieldCheck, 
  Save, 
  RefreshCw,
  LogOut,
  Smartphone,
  Eye,
  AlertCircle,
  Radio,
  Upload,
  Zap,
  HelpCircle,
  X,
  Loader2,
  Camera,
  CheckCircle2,
  CloudUpload,
  Download
} from 'lucide-react';

interface DashboardPageProps {
  currentUser: NfcUser | null;
  onNavigate: (page: PageId) => void;
  onLogout: () => void;
}

const AVATAR_PRESETS = [
  { label: 'Executive', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80' },
  { label: 'Tech Lead', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80' },
  { label: 'Consultant', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=500&auto=format&fit=crop&q=80' },
  { label: 'Restaurant', url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=80' },
  { label: 'Creator', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80' }
];

const THEME_COLORS = [
  { label: 'High-Tech Orange', color: '#FF6B00' },
  { label: 'Review Emerald', color: '#10B981' },
  { label: 'Creator Purple', color: '#8B5CF6' },
  { label: 'Cyber Cyan', color: '#06B6D4' },
  { label: 'Gold Amber', color: '#F59E0B' },
  { label: 'Crimson Red', color: '#EF4444' }
];

export const DashboardPage: React.FC<DashboardPageProps> = ({ currentUser, onNavigate, onLogout }) => {
  const [profiles, setProfiles] = useState<NfcProfile[]>([]);
  const [activeProfile, setActiveProfile] = useState<NfcProfile | null>(null);
  const [cards, setCards] = useState<NfcCard[]>([]);
  const [activeTab, setActiveTab] = useState<'profile' | 'links' | 'hardware' | 'analytics' | 'qr'>('profile');
  
  // Card activation form
  const [cardUidInput, setCardUidInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [activationMsg, setActivationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // New link form
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkPlatform, setNewLinkPlatform] = useState<any>('whatsapp');

  // QR Code preview
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [universalPackagingQrUrl, setUniversalPackagingQrUrl] = useState('');
  const [copiedSetupUrl, setCopiedSetupUrl] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedNdef, setCopiedNdef] = useState(false);
  const [isSimulatingTap, setIsSimulatingTap] = useState(false);

  // Pre-assignment modal state
  const [preassignModalOpen, setPreassignModalOpen] = useState(false);
  const [preassignCardUid, setPreassignCardUid] = useState('');
  const [preassignProfileId, setPreassignProfileId] = useState('');
  const [preassignSuccess, setPreassignSuccess] = useState<string | null>(null);

  // Supabase Storage avatar upload state
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarUploadMsg, setAvatarUploadMsg] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
    isRemote?: boolean;
  } | null>(null);

  // New profile creation modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newProfType, setNewProfType] = useState<NfcProductType>('business_card');
  const [newProfName, setNewProfName] = useState('');
  const [newProfCompany, setNewProfCompany] = useState('');
  const [newProfDesignation, setNewProfDesignation] = useState('');
  const [newProfSlug, setNewProfSlug] = useState('');
  const [newProfPhone, setNewProfPhone] = useState('');

  // Initial load
  useEffect(() => {
    async function loadData() {
      const profs = await nfcService.getProfiles();
      setProfiles(profs);
      if (profs.length > 0) {
        setActiveProfile(profs[0]);
      }
      const cds = await nfcService.getCards();
      setCards(cds);
    }
    loadData();

    // Check query params for claim UID (e.g. /dashboard?claim=HTC-BLANK-1001)
    const urlParams = new URLSearchParams(window.location.search);
    const claimUid = urlParams.get('claim');
    if (claimUid) {
      setCardUidInput(claimUid.trim().toUpperCase());
      setActiveTab('hardware');
    }
  }, []);

  // Listen for real-time dynamic sync events
  useEffect(() => {
    const handleUpdate = () => {
      nfcService.getProfiles().then(profs => {
        setProfiles(profs);
        if (activeProfile) {
          const updatedActive = profs.find(p => p.id === activeProfile.id);
          if (updatedActive) setActiveProfile(updatedActive);
        }
      });
      nfcService.getCards().then(setCards);
    };

    window.addEventListener('htc_nfc_update', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('htc_nfc_update', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [activeProfile?.id]);

  // Generate QR Code dynamically whenever the slug changes + Universal Packaging QR
  useEffect(() => {
    if (activeProfile) {
      const fullUrl = `https://hightechenterprise.xyz/${activeProfile.slug}`;
      QRCode.toDataURL(fullUrl, { width: 360, margin: 2, color: { dark: '#000000', light: '#ffffff' } })
        .then(setQrCodeUrl)
        .catch(() => {});
    }

    QRCode.toDataURL('https://hightechenterprise.xyz/setup', { width: 360, margin: 2, color: { dark: '#000000', light: '#ffffff' } })
      .then(setUniversalPackagingQrUrl)
      .catch(() => {});
  }, [activeProfile?.slug]);

  const handleProfileFieldChange = (field: keyof NfcProfile, value: any) => {
    if (!activeProfile) return;
    const updated = { ...activeProfile, [field]: value };
    setActiveProfile(updated);
  };

  const handleSaveProfile = async () => {
    if (!activeProfile) return;
    await nfcService.saveProfile(activeProfile);
    
    // Refresh local list
    const updatedProfiles = await nfcService.getProfiles();
    setProfiles(updatedProfiles);

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleCreateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfName.trim()) return;

    const created = await nfcService.createProfile({
      full_name: newProfName,
      designation: newProfDesignation || 'Professional',
      company_name: newProfCompany || 'Enterprise',
      product_type: newProfType,
      slug: newProfSlug,
      phone: newProfPhone
    });

    const updated = await nfcService.getProfiles();
    setProfiles(updated);
    setActiveProfile(created);
    setShowCreateModal(false);

    // Reset form
    setNewProfName('');
    setNewProfCompany('');
    setNewProfDesignation('');
    setNewProfSlug('');
    setNewProfPhone('');
  };

  const handleDeleteProfile = async () => {
    if (!activeProfile) return;
    if (profiles.length <= 1) {
      alert('You must keep at least one active profile.');
      return;
    }
    if (!confirm(`Are you sure you want to delete profile "/${activeProfile.slug}"?`)) return;

    await nfcService.deleteProfile(activeProfile.id);
    const updated = await nfcService.getProfiles();
    setProfiles(updated);
    if (updated.length > 0) setActiveProfile(updated[0]);
  };

  const handleAddSocialLink = () => {
    if (!activeProfile || !newLinkTitle || !newLinkUrl) return;
    const newLinks = [
      ...activeProfile.social_links,
      {
        id: `link-${Date.now()}`,
        platform: newLinkPlatform,
        title: newLinkTitle.trim(),
        url: newLinkUrl.trim(),
        display_order: activeProfile.social_links.length + 1,
        is_active: true
      }
    ];
    const updated = { ...activeProfile, social_links: newLinks };
    setActiveProfile(updated);
    nfcService.saveProfile(updated);
    setNewLinkTitle('');
    setNewLinkUrl('');
  };

  const handleRemoveSocialLink = (linkId: string) => {
    if (!activeProfile) return;
    const filtered = activeProfile.social_links.filter(l => l.id !== linkId);
    const updated = { ...activeProfile, social_links: filtered };
    setActiveProfile(updated);
    nfcService.saveProfile(updated);
  };

  const handleActivateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfile || !cardUidInput || !pinInput) return;
    setActivationMsg(null);

    const res = await nfcService.activateCard(
      cardUidInput, 
      pinInput, 
      activeProfile.id, 
      currentUser?.id || 'usr-1'
    );

    if (res.success) {
      setActivationMsg({ type: 'success', text: res.message });
      setCardUidInput('');
      setPinInput('');
      const updatedCards = await nfcService.getCards();
      setCards(updatedCards);
      const updatedProfile = { ...activeProfile, card_uid: cardUidInput.trim().toUpperCase() };
      setActiveProfile(updatedProfile);
      nfcService.saveProfile(updatedProfile);
    } else {
      setActivationMsg({ type: 'error', text: res.message });
    }
  };

  const handleGenerateBatchCards = async () => {
    if (!activeProfile) return;
    await nfcService.generateBatchCards(3, activeProfile.product_type);
    const cds = await nfcService.getCards();
    setCards(cds);
  };

  const handlePreassignCard = async (cardUid: string, profileId: string) => {
    const res = await nfcService.bindCardPermanently(cardUid, profileId, currentUser?.id || 'usr-1');
    if (res.success) {
      setPreassignSuccess(res.message);
      const updatedCards = await nfcService.getCards();
      setCards(updatedCards);
      const updatedProfiles = await nfcService.getProfiles();
      setProfiles(updatedProfiles);
      if (activeProfile && activeProfile.id === profileId) {
        setActiveProfile({ ...activeProfile, card_uid: cardUid });
      }
      setTimeout(() => {
        setPreassignModalOpen(false);
        setPreassignSuccess(null);
      }, 1200);
    }
  };

  const handleCopySetupUrl = () => {
    navigator.clipboard.writeText('https://hightechenterprise.xyz/setup');
    setCopiedSetupUrl(true);
    setTimeout(() => setCopiedSetupUrl(false), 2000);
  };

  const handleSimulateTap = async () => {
    if (!activeProfile) return;
    setIsSimulatingTap(true);
    await nfcService.recordScan(activeProfile.slug, 'mobile');
    const updated = await nfcService.getProfiles();
    const curr = updated.find(p => p.id === activeProfile.id);
    if (curr) setActiveProfile(curr);
    setProfiles(updated);
    setTimeout(() => setIsSimulatingTap(false), 2000);
  };

  const handleCopyPublicUrl = () => {
    if (!activeProfile) return;
    const url = `https://hightechenterprise.xyz/${activeProfile.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyNdefPayload = () => {
    if (!activeProfile) return;
    const url = `https://hightechenterprise.xyz/${activeProfile.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedNdef(true);
    setTimeout(() => setCopiedNdef(false), 2000);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeProfile) return;

    // Reset previous feedback message
    setAvatarUploadMsg(null);

    // Validate MIME type (must be image)
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
    if (!validTypes.includes(file.type) && !file.type.startsWith('image/')) {
      setAvatarUploadMsg({
        type: 'error',
        text: 'Invalid file format. Please upload a JPG, PNG, WEBP, or SVG image.'
      });
      return;
    }

    // Validate size (max 5 MB)
    const MAX_SIZE_BYTES = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE_BYTES) {
      setAvatarUploadMsg({
        type: 'error',
        text: `Image exceeds 5 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB). Please select a smaller photo.`
      });
      return;
    }

    try {
      setIsUploadingAvatar(true);
      const result = await nfcService.uploadAvatar(file, activeProfile.id);

      // Instantly update activeProfile state
      handleProfileFieldChange('avatar_url', result.url);

      if (result.isRemote) {
        setAvatarUploadMsg({
          type: 'success',
          text: 'Avatar uploaded to Supabase Storage ("avatars" bucket) and published live!',
          isRemote: true
        });
      } else {
        setAvatarUploadMsg({
          type: 'info',
          text: result.error || 'Avatar updated and previewed locally in your NFC profile.',
          isRemote: false
        });
      }

      // Auto clear success notice after 5 seconds
      setTimeout(() => {
        setAvatarUploadMsg(null);
      }, 5000);
    } catch (err: any) {
      console.error('Avatar upload failed:', err);
      setAvatarUploadMsg({
        type: 'error',
        text: err?.message || 'Failed to upload image. Please try again.'
      });
    } finally {
      setIsUploadingAvatar(false);
      // Reset input element value so same file can be re-selected if user wishes
      e.target.value = '';
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="text-slate-400">Please sign in to access your NFC Dashboard.</p>
        <Button variant="default" onClick={() => onNavigate('login')}>
          Sign In
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Banner / Account Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-[#090D18]/90 border border-white/10 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#FF6B00] to-amber-500 p-0.5 shadow-xl">
            <div className="w-full h-full rounded-[14px] bg-[#07090E] flex items-center justify-center text-[#FF8A33]">
              <CreditCard className="w-7 h-7" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-white font-['Outfit',sans-serif]">
                NFC Smart Platform Manager
              </h1>
              <Badge variant="success" className="text-[10px] font-mono">
                LIVE DYNAMIC SYNC
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Merchant Account: <span className="text-slate-200 font-semibold">{currentUser.full_name}</span> ({currentUser.email})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {activeProfile && (
            <a
              href={`/${activeProfile.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 px-4 rounded-xl text-xs font-bold text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 inline-flex items-center gap-1.5 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-[#FFA149]" />
              <span>Preview Card (/{activeProfile.slug})</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={onLogout}
            className="border-white/10 text-xs"
          >
            <LogOut className="w-3.5 h-3.5 mr-1" />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>

      {/* Main Profile Switcher & Dynamic Profile Creator */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Your Dynamic Profiles ({profiles.length})
          </div>
          <Button
            size="sm"
            variant="default"
            onClick={() => setShowCreateModal(true)}
            className="text-xs font-bold h-8 px-3 shadow-md shadow-[#FF6B00]/20"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            <span>+ Create New Dynamic Profile</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {profiles.map((p) => {
            const isSelected = activeProfile?.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setActiveProfile(p)}
                className={`p-4 rounded-2xl text-left transition-all border cursor-pointer relative overflow-hidden group ${
                  isSelected
                    ? 'bg-[#FF6B00]/15 border-[#FF6B00]/60 shadow-lg shadow-[#FF6B00]/15'
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono uppercase font-bold text-[#FFA149]">
                    {p.product_type.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-bold">
                    {p.total_scans} scans
                  </span>
                </div>
                <div className="font-bold text-white text-sm truncate">{p.full_name}</div>
                <div className="text-xs text-slate-400 font-mono truncate">/{p.slug}</div>
              </button>
            );
          })}
        </div>
      </div>

      {activeProfile && (
        <div className="space-y-6">
          
          {/* Dashboard Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/10">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Profile Information</span>
            </button>

            <button
              onClick={() => setActiveTab('links')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'links'
                  ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Social & Contact Links ({activeProfile.social_links.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('hardware')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'hardware'
                  ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>NFC Hardware & Blank Cards</span>
            </button>

            <button
              onClick={() => setActiveTab('qr')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'qr'
                  ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <QrIcon className="w-4 h-4" />
              <span>QR Stand Studio</span>
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Tap Analytics ({activeProfile.total_scans})</span>
            </button>
          </div>

          {/* TAB 1: Profile Information Editor */}
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Card glow className="p-6 sm:p-8 space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <h3 className="text-lg font-bold text-white font-['Outfit',sans-serif]">
                      Live Card Profile Details
                    </h3>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="font-mono text-xs">
                        /{activeProfile.slug}
                      </Badge>
                      {profiles.length > 1 && (
                        <button
                          type="button"
                          onClick={handleDeleteProfile}
                          className="text-xs text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                          title="Delete this profile"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">Product Lineup</label>
                      <select
                        value={activeProfile.product_type}
                        onChange={(e) => handleProfileFieldChange('product_type', e.target.value as NfcProductType)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                      >
                        <option value="business_card">NFC Business Card</option>
                        <option value="google_review">NFC Google Review Stand</option>
                        <option value="social_share">NFC Social Share Card</option>
                        <option value="smart_ring">NFC Smart Ring & Tag</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">Custom URL Slug</label>
                      <input
                        type="text"
                        value={activeProfile.slug}
                        onChange={(e) => handleProfileFieldChange('slug', e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm font-mono focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">Full Name / Display Title</label>
                      <input
                        type="text"
                        value={activeProfile.full_name}
                        onChange={(e) => handleProfileFieldChange('full_name', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">Professional Designation</label>
                      <input
                        type="text"
                        value={activeProfile.designation}
                        onChange={(e) => handleProfileFieldChange('designation', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">Company / Brand Name</label>
                      <input
                        type="text"
                        value={activeProfile.company_name}
                        onChange={(e) => handleProfileFieldChange('company_name', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">Direct Phone Number</label>
                      <input
                        type="text"
                        value={activeProfile.phone}
                        onChange={(e) => handleProfileFieldChange('phone', e.target.value)}
                        placeholder="+8801996921149"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm font-mono focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">Official Email</label>
                      <input
                        type="email"
                        value={activeProfile.email}
                        onChange={(e) => handleProfileFieldChange('email', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">Website URL</label>
                      <input
                        type="url"
                        value={activeProfile.website}
                        onChange={(e) => handleProfileFieldChange('website', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>
                  </div>

                  {/* Google Review Stand Direct Deeplink */}
                  {activeProfile.product_type === 'google_review' && (
                    <div className="space-y-1.5 pt-2">
                      <label className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 fill-emerald-400" />
                        <span>Google My Business Review Link (Customers redirected here on tap)</span>
                      </label>
                      <input
                        type="url"
                        value={activeProfile.google_review_url || ''}
                        onChange={(e) => handleProfileFieldChange('google_review_url', e.target.value)}
                        placeholder="https://g.page/r/your-business/review"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-emerald-500/40 text-white text-sm focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Short Bio / Description</label>
                    <textarea
                      rows={3}
                      value={activeProfile.bio}
                      onChange={(e) => handleProfileFieldChange('bio', e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                    />
                  </div>

                  {/* Theme Accent Color Picker */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-300">Profile Theme Accent</label>
                    <div className="flex flex-wrap gap-2.5">
                      {THEME_COLORS.map(tc => (
                        <button
                          key={tc.color}
                          type="button"
                          onClick={() => handleProfileFieldChange('theme_color', tc.color)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                            activeProfile.theme_color === tc.color 
                              ? 'border-white bg-white/10 text-white shadow-sm' 
                              : 'border-white/10 text-slate-400 hover:text-white'
                          }`}
                        >
                          <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: tc.color }} />
                          <span>{tc.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Avatar Image Personalization (Supabase Storage) */}
                  <div className="space-y-4 p-4 rounded-2xl bg-white/[0.02] border border-white/10">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Camera className="w-4 h-4 text-[#FF6B00]" />
                          <span>Profile Avatar & Hardware Branding</span>
                        </label>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Displayed when someone taps your physical NFC card or scans your QR stand.
                        </p>
                      </div>
                      <Badge variant="outline" className="text-[10px] border-white/10 font-mono text-slate-400">
                        Supabase Storage
                      </Badge>
                    </div>

                    {/* Avatar Upload Controller */}
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {/* Live Avatar Preview with Camera Glow */}
                      <div className="relative group shrink-0">
                        <div 
                          className="w-20 h-20 rounded-2xl p-0.5 shadow-xl transition-transform group-hover:scale-105"
                          style={{ background: `linear-gradient(135deg, ${activeProfile.theme_color}, rgba(255,255,255,0.2))` }}
                        >
                          <img
                            src={activeProfile.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}
                            alt={activeProfile.full_name}
                            className="w-full h-full rounded-[14px] object-cover bg-slate-900"
                            onError={(e) => {
                              // Fallback on broken image URL
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80';
                            }}
                          />
                        </div>

                        {/* Loading spinner overlay */}
                        {isUploadingAvatar && (
                          <div className="absolute inset-0 bg-black/70 rounded-2xl flex flex-col items-center justify-center gap-1 text-white backdrop-blur-xs">
                            <Loader2 className="w-5 h-5 animate-spin text-[#FF6B00]" />
                            <span className="text-[9px] font-mono text-slate-300">Uploading</span>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons & Constraints */}
                      <div className="flex-1 space-y-2 text-center sm:text-left w-full">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <label 
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all shadow-md ${
                              isUploadingAvatar 
                                ? 'bg-white/10 text-slate-400 cursor-not-allowed' 
                                : 'bg-[#FF6B00] hover:bg-[#FF8A33] text-white active:scale-95 shadow-[#FF6B00]/20'
                            }`}
                          >
                            {isUploadingAvatar ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Uploading to Supabase...</span>
                              </>
                            ) : (
                              <>
                                <CloudUpload className="w-3.5 h-3.5" />
                                <span>Upload New Avatar</span>
                              </>
                            )}
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                              onChange={handleFileUpload}
                              disabled={isUploadingAvatar}
                              className="hidden"
                            />
                          </label>

                          {activeProfile.avatar_url && (
                            <button
                              type="button"
                              onClick={() => handleProfileFieldChange('avatar_url', AVATAR_PRESETS[0].url)}
                              className="px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-400 hover:text-white text-xs transition-colors"
                            >
                              Reset
                            </button>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-400 font-mono">
                          Format: PNG, JPG, WEBP • Max size: 5 MB • Hosted in <span className="text-[#FF8A33]">avatars</span> bucket
                        </p>

                        {/* Status / Feedback Banner */}
                        {avatarUploadMsg && (
                          <div 
                            className={`flex items-start gap-2 p-2.5 rounded-xl text-xs font-medium border animate-fadeIn ${
                              avatarUploadMsg.type === 'success' 
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                                : avatarUploadMsg.type === 'error'
                                ? 'bg-red-500/10 border-red-500/30 text-red-300'
                                : 'bg-blue-500/10 border-blue-500/30 text-blue-300'
                            }`}
                          >
                            {avatarUploadMsg.type === 'success' ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                            ) : avatarUploadMsg.type === 'error' ? (
                              <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                            ) : (
                              <Sparkles className="w-4 h-4 shrink-0 text-blue-400 mt-0.5" />
                            )}
                            <span className="flex-1">{avatarUploadMsg.text}</span>
                            <button
                              type="button"
                              onClick={() => setAvatarUploadMsg(null)}
                              className="text-slate-400 hover:text-white"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Presets & URL Fallback */}
                    <div className="pt-2 border-t border-white/5 space-y-2">
                      <span className="text-[11px] font-semibold text-slate-400">Quick Persona Presets:</span>
                      <div className="flex flex-wrap items-center gap-2">
                        {AVATAR_PRESETS.map(preset => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              handleProfileFieldChange('avatar_url', preset.url);
                              setAvatarUploadMsg({
                                type: 'info',
                                text: `Selected preset persona: ${preset.label}`,
                                isRemote: false
                              });
                            }}
                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-all text-xs ${
                              activeProfile.avatar_url === preset.url 
                                ? 'border-[#FF6B00] bg-[#FF6B00]/15 text-white font-medium shadow-sm' 
                                : 'border-white/10 text-slate-400 hover:text-white bg-white/[0.02]'
                            }`}
                          >
                            <img src={preset.url} alt={preset.label} className="w-5 h-5 rounded-lg object-cover" />
                            <span>{preset.label}</span>
                          </button>
                        ))}
                      </div>

                      <div className="pt-1">
                        <input
                          type="url"
                          value={activeProfile.avatar_url}
                          onChange={(e) => handleProfileFieldChange('avatar_url', e.target.value)}
                          placeholder="Or paste direct image URL (https://...)"
                          className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono placeholder:text-slate-500 focus:border-[#FF6B00] focus:outline-hidden"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between border-t border-white/10">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="default"
                        size="lg"
                        onClick={handleSaveProfile}
                        className="font-bold shadow-lg shadow-[#FF6B00]/25"
                      >
                        <Save className="w-4 h-4 mr-1.5" />
                        <span>Save & Publish Live</span>
                      </Button>
                      {saveSuccess && (
                        <span className="text-xs font-mono text-emerald-400 flex items-center gap-1 animate-pulse">
                          <Check className="w-4 h-4" />
                          <span>Live synced to /{activeProfile.slug}!</span>
                        </span>
                      )}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadVCard(activeProfile)}
                      className="border-white/10 text-xs"
                    >
                      <span>Download .vcf</span>
                    </Button>
                  </div>
                </Card>
              </div>

              {/* Dynamic Live Mobile-First Glassmorphic Preview Panel */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Live Mobile Preview</span>
                    <p className="text-[10px] text-slate-500 font-mono">Real-time glassmorphism theme</p>
                  </div>
                  <button
                    onClick={handleCopyPublicUrl}
                    className="text-xs text-[#FFA149] hover:underline flex items-center gap-1 cursor-pointer font-medium"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Copied' : 'Copy Tap Link'}</span>
                  </button>
                </div>

                <MobileProfilePreview 
                  profile={activeProfile} 
                  showDeviceFrame={true} 
                  onCopyLink={handleCopyPublicUrl} 
                />
              </div>
            </div>
          )}

          {/* TAB 2: Social & Contact Links */}
          {activeTab === 'links' && (
            <div className="space-y-6 max-w-4xl">
              <Card glow className="p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <h3 className="text-lg font-bold text-white font-['Outfit',sans-serif]">
                    Dynamic Social & Payment Links
                  </h3>
                  <span className="text-xs text-slate-400">Total: {activeProfile.social_links.length}</span>
                </div>

                {/* Add Link Form */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                  <div className="text-xs font-bold text-[#FFA149]">Add New Channel / Link</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={newLinkPlatform}
                      onChange={(e) => setNewLinkPlatform(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none"
                    >
                      <option value="whatsapp">WhatsApp</option>
                      <option value="facebook">Facebook</option>
                      <option value="instagram">Instagram</option>
                      <option value="linkedin">LinkedIn</option>
                      <option value="youtube">YouTube</option>
                      <option value="tiktok">TikTok</option>
                      <option value="bkash">bKash</option>
                      <option value="nagad">Nagad</option>
                      <option value="website">Custom Website</option>
                    </select>

                    <input
                      type="text"
                      placeholder="Title (e.g. WhatsApp Direct)"
                      value={newLinkTitle}
                      onChange={(e) => setNewLinkTitle(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none"
                    />

                    <input
                      type="url"
                      placeholder="URL (e.g. https://wa.me/...)"
                      value={newLinkUrl}
                      onChange={(e) => setNewLinkUrl(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none"
                    />
                  </div>
                  <Button size="sm" variant="default" onClick={handleAddSocialLink}>
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    <span>Add to Card</span>
                  </Button>
                </div>

                {/* Existing Links List */}
                <div className="space-y-2.5">
                  {activeProfile.social_links.map((link) => (
                    <div
                      key={link.id}
                      className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <Badge variant="secondary" className="font-mono text-[10px] uppercase">
                          {link.platform}
                        </Badge>
                        <div>
                          <div className="text-xs font-bold text-white">{link.title}</div>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-mono text-slate-400 hover:underline truncate max-w-sm block"
                          >
                            {link.url}
                          </a>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveSocialLink(link.id)}
                        className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Delete link"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-white/10">
                  <Button variant="default" onClick={handleSaveProfile} className="font-bold">
                    <Save className="w-4 h-4 mr-1.5" />
                    <span>Save Links</span>
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {/* TAB 3: NFC Hardware & Card Activation */}
          {/* TAB 3: NFC Hardware & Card Activation */}
          {activeTab === 'hardware' && (
            <div className="space-y-6 max-w-4xl">
              
              {/* Universal Packaging QR Studio */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-transparent border border-amber-500/30 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <Badge variant="amber" className="text-[10px] font-mono">
                      UNIVERSAL PACKAGING LOGISTICS
                    </Badge>
                    <h3 className="text-lg font-bold text-white font-['Outfit',sans-serif]">
                      Universal Packaging Box QR Studio
                    </h3>
                    <p className="text-xs text-slate-300 max-w-xl">
                      Print this identical QR code on the back of every card shipment box. You do <strong>not</strong> need to print custom slips for individual clients. Clients simply scan this code, sign up on <code>/setup</code>, and 1-click permanently bind their blank card.
                    </p>
                  </div>

                  {universalPackagingQrUrl && (
                    <div className="flex items-center gap-3 shrink-0 bg-white p-2 rounded-2xl shadow-xl">
                      <img src={universalPackagingQrUrl} alt="Setup QR" className="w-20 h-20" />
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                  {universalPackagingQrUrl && (
                    <a
                      href={universalPackagingQrUrl}
                      download="hte-universal-packaging-qr.png"
                      className="px-3.5 py-2 rounded-xl bg-[#FF6B00] text-white text-xs font-bold hover:bg-[#FF8A33] transition-colors flex items-center gap-1.5 shadow-md shadow-orange-500/20"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Packaging QR (PNG)</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleCopySetupUrl}
                    className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    {copiedSetupUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                    <span>{copiedSetupUrl ? 'Copied URL!' : 'Copy /setup URL'}</span>
                  </button>

                  <a
                    href="/setup"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/10 text-slate-300 text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#FF8A33]" />
                    <span>Test Client Onboarding Portal</span>
                  </a>
                </div>
              </div>

              <Card glow className="p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div>
                    <h3 className="text-lg font-bold text-white font-['Outfit',sans-serif]">
                      NFC Hardware & Blank Card Claiming
                    </h3>
                    <p className="text-xs text-slate-400">
                      Bind physical blank NFC cards, wooden review stands, or smart rings to this profile.
                    </p>
                  </div>
                  <Badge variant="default" className="text-xs font-mono">
                    {activeProfile.card_uid || 'No Card Linked'}
                  </Badge>
                </div>

                {/* Activation Form */}
                <form onSubmit={handleActivateCard} className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
                  <div className="font-bold text-white text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FF8A33]" />
                    <span>Activate a Blank NFC Card / Stand</span>
                  </div>

                  {activationMsg && (
                    <div className={`p-3 rounded-xl text-xs ${
                      activationMsg.type === 'success' 
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300' 
                        : 'bg-red-500/10 border border-red-500/30 text-red-300'
                    }`}>
                      {activationMsg.text}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Unique Card Serial / UID</label>
                      <input
                        type="text"
                        placeholder="e.g. HTC-BLANK-1001"
                        value={cardUidInput}
                        onChange={(e) => setCardUidInput(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono uppercase focus:outline-none focus:border-[#FF6B00]"
                      />
                      <p className="text-[10px] text-slate-500">Printed on the back of card or blister packaging</p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">4-Digit Security PIN</label>
                      <input
                        type="password"
                        maxLength={4}
                        placeholder="7732"
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-[#FF6B00]"
                      />
                      <p className="text-[10px] text-slate-500">Provided in scratch-off security seal</p>
                    </div>
                  </div>

                  <Button type="submit" variant="default" size="sm" className="font-bold">
                    <span>Activate & Link Card</span>
                  </Button>
                </form>

                {/* NFC Tools App Payload Box */}
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5 text-[#FF6B00]" />
                      <span>NFC Tools Mobile App — Quick Write Payload</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyNdefPayload}
                      className="text-xs text-[#FFA149] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {copiedNdef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedNdef ? 'Copied' : 'Copy NDEF Record'}</span>
                    </button>
                  </div>
                  <div className="p-2.5 rounded-xl bg-black/50 font-mono text-xs text-emerald-400 break-all select-all">
                    https://hightechenterprise.xyz/{activeProfile.slug}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Open NFC Tools &gt; Write &gt; Add record &gt; URL &gt; Paste this URL and tap against your physical card.
                  </p>
                </div>

                {/* Inventory Table with Quick Test Batch Generator */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-slate-300">Registered System Hardware Pool</div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleGenerateBatchCards}
                      className="text-xs border-white/10 h-7"
                    >
                      <Plus className="w-3 h-3 mr-1 text-[#FFA149]" />
                      <span>+ Generate 3 Blank Test Cards</span>
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {cards.map((c) => (
                      <div
                        key={c.id}
                        className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <CreditCard className="w-4 h-4 text-[#FFA149]" />
                          <div>
                            <span className="font-mono font-bold text-white">{c.card_uid}</span>
                            <span className="text-slate-500 ml-2 font-mono">({c.product_type})</span>
                            <span className="text-slate-500 ml-2 font-mono text-[10px]">PIN: {c.activation_pin}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant={c.status === 'active' ? 'success' : 'secondary'} className="text-[10px] font-mono">
                            {c.status.toUpperCase()}
                          </Badge>
                          
                          {c.card_uid === activeProfile.card_uid && (
                            <span className="text-[10px] font-mono text-[#FFA149] font-bold">LINKED TO CURRENT</span>
                          )}

                          {/* Quick Pre-assign to Client Button */}
                          {c.status === 'unactivated' && (
                            <button
                              type="button"
                              onClick={() => {
                                setPreassignCardUid(c.card_uid);
                                setPreassignProfileId(profiles[0]?.id || activeProfile.id);
                                setPreassignModalOpen(true);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#FF6B00]/20 hover:bg-[#FF6B00]/30 border border-[#FF6B00]/40 text-[#FFA149] text-[10px] font-bold transition-colors"
                            >
                              Pre-assign to Client
                            </button>
                          )}

                          {/* Test Public Tap URL */}
                          <a
                            href={`/${c.card_uid}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1 font-mono hover:underline"
                          >
                            <span>Test Tap</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>

                          {c.status === 'unactivated' && (
                            <button
                              type="button"
                              onClick={() => {
                                setCardUidInput(c.card_uid);
                                setPinInput(c.activation_pin);
                              }}
                              className="text-[10px] text-[#FF8A33] hover:underline font-mono"
                            >
                              Auto-fill PIN
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* TAB 4: QR Stand Studio */}
          {activeTab === 'qr' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <Card glow className="p-8 text-center space-y-6">
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white font-['Outfit',sans-serif]">
                    QR Code & Laser Engraving Studio
                  </h3>
                  <p className="text-xs text-slate-400">
                    High-resolution vector QR code matching <span className="text-[#FFA149] font-mono">/{activeProfile.slug}</span>
                  </p>
                </div>

                {qrCodeUrl && (
                  <div className="p-4 bg-white rounded-3xl mx-auto w-fit shadow-2xl">
                    <img src={qrCodeUrl} alt="NFC QR Stand" className="w-64 h-64 mx-auto" />
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-xs font-mono text-slate-300">
                  Target NFC Tap URL: https://hightechenterprise.xyz/{activeProfile.slug}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <a
                    href={qrCodeUrl}
                    download={`${activeProfile.slug}-qr-stand.png`}
                    className="py-3 px-6 rounded-xl bg-[#FF6B00] hover:bg-[#e65f00] text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-lg shadow-[#FF6B00]/25"
                  >
                    <QrIcon className="w-4 h-4" />
                    <span>Download Print Stand PNG</span>
                  </a>
                  <Button
                    variant="outline"
                    className="border-white/10"
                    onClick={handleCopyPublicUrl}
                  >
                    <span>{copiedLink ? 'Copied URL' : 'Copy Public Tap Link'}</span>
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {/* TAB 5: Tap Analytics (Powered by Recharts & Supabase 'analytics' table) */}
          {activeTab === 'analytics' && (
            <div className="space-y-6 max-w-5xl">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Live Antenna & Scan Telemetry</span>
                  <p className="text-[11px] text-slate-500">Real-time tap frequency logged to Supabase analytics table</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSimulateTap}
                  className="text-xs border-[#FF6B00]/40 text-[#FFA149] hover:bg-[#FF6B00]/10 font-bold"
                >
                  <Zap className={`w-3.5 h-3.5 mr-1 ${isSimulatingTap ? 'animate-bounce text-amber-400' : ''}`} />
                  <span>{isSimulatingTap ? 'Recording Tap...' : 'Simulate 1-Tap NFC Scan'}</span>
                </Button>
              </div>

              {/* 30-Day Recharts Scan Frequency Dashboard Widget */}
              <DashboardWidget 
                profiles={profiles}
                activeProfileId={activeProfile.id}
                onProfileSelect={(pId) => {
                  const target = profiles.find(p => p.id === pId);
                  if (target) setActiveProfile(target);
                }}
              />

              {/* Recent Scan Audit Log */}
              <Card glow className="p-6 sm:p-8 space-y-4 bg-[#090D18]/90 border border-white/10 rounded-3xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white font-['Outfit',sans-serif]">
                    Live Scan & Tap Event Feed
                  </h3>
                  <Badge variant="outline" className="text-[10px] font-mono border-white/10 text-emerald-400">
                    REALTIME STREAM
                  </Badge>
                </div>
                <div className="space-y-2">
                  {nfcService.getScanHistory(activeProfile.id).map((entry) => (
                    <div
                      key={entry.id}
                      className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs font-mono"
                    >
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-emerald-400" />
                        <span className="text-slate-300">{entry.referrer}</span>
                      </div>
                      <span className="text-slate-500">
                        {new Date(entry.scanned_at).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

        </div>
      )}

      {/* Dynamic Profile Creator Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="max-w-md w-full rounded-3xl bg-[#090D18] border border-white/15 p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FF8A33]" />
                <h3 className="text-base font-bold text-white font-['Outfit',sans-serif]">
                  Create Dynamic Profile
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProfileSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Hardware / Profile Type</label>
                <select
                  value={newProfType}
                  onChange={(e) => setNewProfType(e.target.value as NfcProductType)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs focus:outline-none"
                >
                  <option value="business_card">NFC Business Card (Executive vCard)</option>
                  <option value="google_review">NFC Google Review Stand (Counter Display)</option>
                  <option value="social_share">NFC Social Share Card (Creator Hub)</option>
                  <option value="smart_ring">NFC Smart Ring & Tags (Wearable)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Full Name / Brand Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Avi Mistry or Urban Beast Cafe"
                  value={newProfName}
                  onChange={(e) => setNewProfName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Designation</label>
                  <input
                    type="text"
                    placeholder="e.g. Lead Architect"
                    value={newProfDesignation}
                    onChange={(e) => setNewProfDesignation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Company</label>
                  <input
                    type="text"
                    placeholder="e.g. High-Tech Enterprise"
                    value={newProfCompany}
                    onChange={(e) => setNewProfCompany(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Custom URL Slug (optional)</label>
                <div className="flex items-center rounded-xl bg-white/[0.04] border border-white/10 px-3 py-1.5 text-xs">
                  <span className="text-slate-500 font-mono">/</span>
                  <input
                    type="text"
                    placeholder="my-custom-name"
                    value={newProfSlug}
                    onChange={(e) => setNewProfSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                    className="w-full bg-transparent text-white font-mono focus:outline-none ml-1"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Phone Number (vCard & WhatsApp)</label>
                <input
                  type="text"
                  placeholder="+880 1996-921149"
                  value={newProfPhone}
                  onChange={(e) => setNewProfPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreateModal(false)}
                  className="border-white/10 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  variant="default"
                  className="font-bold text-xs shadow-md shadow-[#FF6B00]/20"
                >
                  <Sparkles className="w-3.5 h-3.5 mr-1" />
                  <span>Create & Launch Profile</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1-Click Factory Pre-Assignment Modal */}
      {preassignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-[#0B101D] border border-white/15 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FF8A33]" />
                <h3 className="text-base font-bold text-white font-['Outfit',sans-serif]">
                  Pre-Assign Card to Client
                </h3>
              </div>
              <Badge variant="amber" className="text-[10px] font-mono">
                {preassignCardUid}
              </Badge>
            </div>

            <p className="text-xs text-slate-300">
              Permanently lock card <strong className="text-amber-300 font-mono">{preassignCardUid}</strong> to a client profile before shipping out the package. The client can immediately tap it out of the box with zero setup needed!
            </p>

            {preassignSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                <Check className="w-4 h-4 inline mr-1" />
                <span>{preassignSuccess}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Select Target Client Profile:</label>
              <select
                value={preassignProfileId}
                onChange={(e) => setPreassignProfileId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF6B00]"
              >
                {profiles.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.full_name} ({p.company_name || p.slug}) {p.card_uid ? `• Bound to ${p.card_uid}` : '• No Card'}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setPreassignModalOpen(false);
                  setPreassignSuccess(null);
                }}
                className="border-white/10 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                variant="default"
                disabled={!preassignCardUid || !preassignProfileId}
                onClick={() => handlePreassignCard(preassignCardUid, preassignProfileId)}
                className="font-bold text-xs shadow-md shadow-[#FF6B00]/20"
              >
                <Check className="w-3.5 h-3.5 mr-1" />
                <span>Confirm 1-Click Pre-assignment</span>
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
