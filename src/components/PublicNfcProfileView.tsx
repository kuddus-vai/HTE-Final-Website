import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { NfcProfile } from '../types/nfc';
import { generateVCard, downloadVCard } from '../utils/vcard';
import { nfcService, sanitizeExternalUrl } from '../services/nfcService';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  UserPlus, 
  Phone, 
  Mail, 
  Globe, 
  MapPin, 
  Share2, 
  Check, 
  Copy, 
  Star, 
  ExternalLink,
  MessageCircle,
  QrCode as QrIcon,
  ShieldCheck,
  ShieldAlert,
  Building2,
  Sparkles,
  ArrowRight,
  Flame,
  Layers,
  Heart,
  Loader2,
  Download,
  CheckCircle2,
  CalendarClock
} from 'lucide-react';

interface PublicNfcProfileViewProps {
  slug: string;
  onNavigateHome: () => void;
}

export const PublicNfcProfileView: React.FC<PublicNfcProfileViewProps> = ({ slug, onNavigateHome }) => {
  const [profile, setProfile] = useState<NfcProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [isExportingVCard, setIsExportingVCard] = useState(false);
  const [contactSaved, setContactSaved] = useState(false);

  // 1-Click claim & owner state
  const [currentUser, setCurrentUser] = useState<any>(() => nfcService.getCurrentUser());
  const [userProfiles, setUserProfiles] = useState<NfcProfile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [isClaiming, setIsClaiming] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setIsLoading(true);
      const data = await nfcService.getProfileBySlug(slug);
      if (isMounted) {
        setProfile(data);
        setIsLoading(false);
      }
      if (data && !data.is_unactivated && !data.is_suspended && !data.is_hosting_expired) {
        // Record tap analytics in background
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        nfcService.recordScan(slug, isMobile ? 'mobile' : 'desktop').catch(() => {});
        // Generate Dynamic QR code pointing to card UID if bound, else profile slug
        const qrTarget = data.card_uid
          ? nfcService.getDynamicCardUrl(data.card_uid)
          : `https://hightechenterprise.xyz/${data.slug}`;
        QRCode.toDataURL(qrTarget, { width: 320, margin: 2, color: { dark: '#000000', light: '#ffffff' } })
          .then(url => { if (isMounted) setQrDataUrl(url); })
          .catch(() => {});
      }

      // Check current user and user profiles
      const user = nfcService.getCurrentUser();
      if (user && isMounted) {
        setCurrentUser(user);
        const profs = await nfcService.getProfiles(user.id);
        if (isMounted) {
          setUserProfiles(profs);
          if (profs.length > 0) {
            setSelectedProfileId(profs[0].id);
          }
        }
      }
    }
    load();

    const handleLiveSync = () => {
      nfcService.getProfileBySlug(slug).then((updated) => {
        if (isMounted && updated) {
          setProfile(updated);
        }
      });
      const user = nfcService.getCurrentUser();
      setCurrentUser(user);
      if (user) {
        nfcService.getProfiles(user.id).then(profs => {
          if (isMounted) setUserProfiles(profs);
        });
      }
    };

    window.addEventListener('htc_nfc_update', handleLiveSync);
    window.addEventListener('storage', handleLiveSync);

    return () => { 
      isMounted = false;
      window.removeEventListener('htc_nfc_update', handleLiveSync);
      window.removeEventListener('storage', handleLiveSync);
    };
  }, [slug]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleSaveToContacts = (targetProfile?: NfcProfile | null) => {
    const p = targetProfile || profile;
    if (!p) return;

    try {
      setIsExportingVCard(true);
      downloadVCard(p);
      setContactSaved(true);
      setTimeout(() => {
        setContactSaved(false);
      }, 3500);
    } catch (err) {
      console.error('Failed to export vCard contact file:', err);
    } finally {
      setIsExportingVCard(false);
    }
  };

  const exportVCard = handleSaveToContacts;

  if (isLoading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full border-2 border-[#FF6B00] border-t-transparent animate-spin" />
        <p className="text-sm font-mono text-slate-400">Reading NFC Smart Card...</p>
      </div>
    );
  }

  // SUSPENDED / REPORTED LOST PRIVACY SHIELD
  if (profile?.is_suspended) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-500 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <Badge variant="outline" className="mx-auto font-mono text-[10px] border-red-500/40 text-red-600 dark:text-red-400">
            NFC CARD SUSPENDED • PRIVACY PROTECTED
          </Badge>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            This Smart Card Is Paused
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Hardware unit <span className="font-mono font-bold text-slate-900 dark:text-white">{profile.card_uid}</span> has been temporarily suspended by its owner or High-Tech Enterprise Security. Personal contact details are hidden.
          </p>
          {profile.suspended_reason && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-xs text-red-700 dark:text-red-300 font-medium">
              Status note: {profile.suspended_reason}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2.5 w-full">
          <a
            href="https://wa.me/8801996921149?text=Hi%20High-Tech%20Enterprise%2C%20I%20found%20or%20need%20help%20with%20a%20suspended%20NFC%20card."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-white text-xs font-bold inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Contact High-Tech Enterprise Support</span>
          </a>
          <Button
            variant="outline"
            className="w-full text-xs"
            onClick={() => {
              window.history.pushState({ page: 'login' }, '', '/login');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
          >
            Card Owner? Sign In to Reactivate
          </Button>
          <Button variant="outline" className="w-full text-xs" onClick={onNavigateHome}>
            Return to High-Tech Enterprise
          </Button>
        </div>
      </div>
    );
  }

  // 3-YEAR FREE CLOUD HOSTING EXPIRED NOTICE
  if (profile?.is_hosting_expired) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center mx-auto">
          <CalendarClock className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <Badge variant="amber" className="mx-auto font-mono text-[10px]">
            3-YEAR CLOUD HOSTING RENEWAL NEEDED
          </Badge>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            Cloud Hosting Period Ended
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            The 3-year complimentary cloud hosting for <span className="font-mono font-bold text-slate-900 dark:text-white">{profile.card_uid}</span> expired
            {profile.hosting_expires_at ? ` on ${new Date(profile.hosting_expires_at).toLocaleDateString()}` : ''}. Renew with High-Tech Enterprise to restore instant tap access immediately.
          </p>
        </div>
        <div className="flex flex-col gap-2.5 w-full">
          <a
            href={`https://wa.me/8801996921149?text=${encodeURIComponent(`Hi High-Tech Enterprise, please renew 3-year cloud hosting for NFC Card ${profile.card_uid || ''}.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-white text-xs font-bold inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Renew Cloud Hosting via WhatsApp</span>
          </a>
          <Button
            variant="outline"
            className="w-full text-xs"
            onClick={() => {
              window.history.pushState({ page: 'login' }, '', '/login');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
          >
            Owner / Admin Sign In
          </Button>
        </div>
      </div>
    );
  }

  if (!profile || profile.is_unactivated) {
    const cardId = (profile?.card_uid || slug).toUpperCase();

    const handleOneClickClaim = async () => {
      if (!currentUser) return;
      setIsClaiming(true);
      setClaimError(null);
      setClaimSuccess(null);

      try {
        let targetProfileId = selectedProfileId;
        if (!targetProfileId && userProfiles.length > 0) {
          targetProfileId = userProfiles[0].id;
        }

        // If user has no profiles yet, auto-create a default one
        if (!targetProfileId) {
          const newProf = await nfcService.saveProfile({
            id: `prof-${Date.now()}`,
            user_id: currentUser.id,
            slug: (currentUser.full_name || 'user').toLowerCase().replace(/[^a-z0-9]/g, '-') + `-${Date.now().toString().slice(-4)}`,
            product_type: profile?.product_type || 'business_card',
            full_name: currentUser.full_name || 'HTE Customer',
            designation: 'NFC Card Holder',
            company_name: 'High-Tech Enterprise',
            bio: 'Official NFC Smart Business Profile.',
            avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
            cover_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
            theme_color: '#FF6B00',
            phone: '+880 1996-921149',
            email: currentUser.email,
            website: 'https://hightechenterprise.xyz',
            address: 'Dhaka, Savar, Bangladesh',
            social_links: [],
            total_scans: 0,
            is_unactivated: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
          targetProfileId = newProf.id;
        }

        const res = await nfcService.bindCardPermanently(cardId, targetProfileId, currentUser.id);
        setIsClaiming(false);

        if (res.success && res.profile) {
          setClaimSuccess(res.message);
          setTimeout(() => {
            setProfile(res.profile!);
          }, 1000);
        } else {
          setClaimError(res.message);
        }
      } catch (err: any) {
        setIsClaiming(false);
        setClaimError(err.message || 'Failed to bind card. Please try again.');
      }
    };

    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto animate-pulse">
          <QrIcon className="w-8 h-8" />
        </div>
        
        <div className="space-y-2">
          <Badge variant="amber" className="mx-auto font-mono text-[10px]">
            BLANK NFC HARDWARE DETECTED
          </Badge>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            Card Ready for 1-Click Activation
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Hardware Serial <span className="font-mono text-amber-600 dark:text-amber-300 font-bold">/{cardId}</span> is unassigned and ready to lock to your digital profile.
          </p>
        </div>

        {claimSuccess && (
          <div className="w-full p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold animate-pulse">
            <CheckCircle2 className="w-4 h-4 inline mr-1.5" />
            <span>{claimSuccess}</span>
          </div>
        )}

        {claimError && (
          <div className="w-full p-3 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-300 text-xs font-medium">
            {claimError}
          </div>
        )}

        {/* If user is logged in: 1-Click Permanent Bind */}
        {currentUser ? (
          <div className="w-full p-5 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-4 text-left shadow-lg">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">AUTHENTICATED AS:</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[180px]">{currentUser.full_name || currentUser.email}</span>
            </div>

            {userProfiles.length > 1 && (
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Choose Profile to Link:</label>
                <select
                  value={selectedProfileId}
                  onChange={(e) => setSelectedProfileId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111726] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#FF6B00] cursor-pointer"
                >
                  {userProfiles.map(p => (
                    <option key={p.id} value={p.id} className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white">
                      {p.full_name} ({p.slug})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <Button
              variant="default"
              size="lg"
              disabled={isClaiming || !!claimSuccess}
              className="w-full font-bold shadow-xl shadow-orange-500/25 py-3 text-xs sm:text-sm"
              onClick={handleOneClickClaim}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              <span>{isClaiming ? 'Permanently Binding Card...' : `Claim & Bind ${cardId} (1-Click)`}</span>
            </Button>

            <p className="text-[10px] text-center text-slate-500">
              Zero PIN required for authenticated users. Locks permanently to this profile.
            </p>
          </div>
        ) : (
          /* If not logged in: Route to Universal Setup Portal or Direct Login */
          <div className="flex flex-col gap-3 w-full">
            <Button
              variant="default"
              size="lg"
              className="w-full font-bold shadow-lg shadow-orange-500/25 py-3 text-xs sm:text-sm"
              onClick={() => {
                window.history.pushState({ page: 'setup' }, '', `/setup?claim=${cardId}`);
                window.dispatchEvent(new PopStateEvent('popstate'));
              }}
            >
              <Sparkles className="w-4 h-4 mr-1.5" />
              <span>Launch Onboarding Setup Portal (Box QR)</span>
            </Button>

            <Button
              variant="outline"
              size="md"
              className="w-full text-xs"
              onClick={() => {
                window.history.pushState({ page: 'login' }, '', `/login?claim=${cardId}`);
                window.dispatchEvent(new PopStateEvent('popstate'));
              }}
            >
              <UserPlus className="w-3.5 h-3.5 mr-1.5 text-[#FF6B00]" />
              <span>Existing Client? Sign In to Claim (1-Click)</span>
            </Button>
          </div>
        )}

        <Button
          variant="outline"
          className="w-full text-xs"
          onClick={onNavigateHome}
        >
          <span>Return to High-Tech Enterprise</span>
        </Button>
      </div>
    );
  }

  // Google Review Stand Preset Layout
  if (profile.product_type === 'google_review') {
    return (
      <div className="max-w-md mx-auto px-4 py-8 space-y-6">
        <div className="rounded-3xl border border-amber-500/40 bg-gradient-to-b from-[#161208] via-[#0D0B07] to-[#07090E] p-7 shadow-2xl text-center space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-1/2 translate-x-1/2 w-48 h-48 bg-amber-500/20 blur-[80px] rounded-full pointer-events-none" />
          
          <Badge variant="amber" className="mx-auto font-mono text-xs">
            ★ OFFICIAL GOOGLE REVIEW STAND
          </Badge>

          {/* Avatar or Store Logo */}
          <div className="relative w-28 h-28 mx-auto">
            <img 
              src={profile.avatar_url || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=80'} 
              alt={profile.full_name} 
              className="w-full h-full object-cover rounded-3xl border-2 border-amber-500/40 shadow-xl shadow-amber-500/20"
            />
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-black text-white font-['Outfit',sans-serif]">{profile.full_name}</h1>
            <p className="text-xs font-mono text-amber-300">{profile.company_name}</p>
          </div>

          {/* 5-star graphic */}
          <div className="flex items-center justify-center gap-1.5 py-2">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-7 h-7 fill-amber-400 text-amber-400 animate-pulse" />
            ))}
          </div>

          <p className="text-sm text-slate-300 leading-relaxed max-w-xs mx-auto">
            {profile.bio || 'Your feedback helps our local team improve and empowers new guests to discover us. Tap below to share your experience on Google!'}
          </p>

          <div className="pt-2 space-y-3">
            <a
              href={sanitizeExternalUrl(profile.google_review_url || profile.website, 'https://maps.google.com')}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-base flex items-center justify-center gap-2 shadow-xl shadow-amber-500/30 transition-transform active:scale-95"
            >
              <Star className="w-5 h-5 fill-slate-950" />
              <span>Leave a 5-Star Review on Google</span>
              <ExternalLink className="w-4 h-4 ml-1" />
            </a>

            {/* Save Business Contact to Phone */}
            <Button
              variant="outline"
              size="default"
              className="w-full border-amber-500/30 text-amber-300 hover:text-white hover:bg-amber-500/10 text-xs font-semibold py-3 h-auto"
              onClick={() => exportVCard(profile)}
              disabled={isExportingVCard}
            >
              {contactSaved ? (
                <>
                  <Check className="w-4 h-4 mr-2 text-emerald-400" />
                  <span>Store Contact Saved to Phone!</span>
                </>
              ) : isExportingVCard ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin text-amber-400" />
                  <span>Generating .vcf Contact...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2 text-amber-400" />
                  <span>Save to Contacts</span>
                </>
              )}
            </Button>

            <div className="flex items-center gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 border-white/10 text-xs"
                onClick={handleCopyLink}
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied Link' : 'Copy Link'}</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 border-white/10 text-xs"
                onClick={() => setQrModalOpen(true)}
              >
                <QrIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>Show QR Stand</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Footer Brand */}
        <div className="text-center pt-4">
          <a
            href="/"
            onClick={(e) => { e.preventDefault(); onNavigateHome(); }}
            className="text-[11px] font-mono text-slate-400 hover:text-slate-300 transition-colors inline-flex items-center gap-1.5"
          >
            <span>Powered by</span>
            <span className="font-bold text-[#FF8A33]">High-Tech Enterprise</span>
            <span>• Smart NFC Solutions</span>
          </a>
        </div>
      </div>
    );
  }

  // Standard Digital Business Card / Social Share / Smart Ring Layout
  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-6">
      
      {/* Profile Card Container (Glassmorphic Theme) */}
      <div className="rounded-3xl border border-white/15 bg-[#0B101D]/90 backdrop-blur-2xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] relative">
        
        {/* Ambient Radial Glass Backlight */}
        <div 
          className="absolute top-0 right-1/2 translate-x-1/2 w-72 h-52 rounded-full blur-[80px] pointer-events-none opacity-35"
          style={{ backgroundColor: profile.theme_color || '#FF6B00' }}
        />
        
        {/* Cover Banner */}
        <div className="relative h-36 w-full bg-slate-900 overflow-hidden border-b border-white/10">
          {profile.cover_url ? (
            <img 
              src={profile.cover_url} 
              alt="Profile Cover" 
              className="w-full h-full object-cover opacity-85"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-[#FF6B00]/30 via-slate-900 to-cyan-500/20" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B101D] via-transparent to-transparent" />

          {/* Quick Share Icons */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
            <button
              onClick={() => setQrModalOpen(true)}
              className="p-2 rounded-xl bg-black/60 hover:bg-black text-white backdrop-blur-md border border-white/15 transition-colors cursor-pointer"
              title="View QR Code"
            >
              <QrIcon className="w-4 h-4 text-[#FFA149]" />
            </button>
            <button
              onClick={handleCopyLink}
              className="p-2 rounded-xl bg-black/60 hover:bg-black text-white backdrop-blur-md border border-white/15 transition-colors cursor-pointer"
              title="Share / Copy Link"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4 text-white" />}
            </button>
          </div>
        </div>

        {/* Avatar & Header */}
        <div className="px-6 pb-6 pt-0 -mt-16 relative space-y-4">
          <div className="relative w-28 h-28 rounded-2xl p-1 bg-[#0B101D] border-2 border-white/15 shadow-2xl">
            <img 
              src={profile.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'} 
              alt={profile.full_name} 
              className="w-full h-full object-cover rounded-xl"
            />
            <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#0B101D]" title="Verified Smart NFC Card" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-black text-white font-['Outfit',sans-serif]">{profile.full_name}</h1>
              {profile.card_uid && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
                  NFC ACTIVE
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-[#FFA149]">{profile.designation}</p>
            {profile.company_name && (
              <p className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                <span>{profile.company_name}</span>
              </p>
            )}
          </div>

          {/* Short Bio */}
          {profile.bio && (
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/5 pt-3">
              {profile.bio}
            </p>
          )}

          {/* =========================================================================
              GLASSMORPHIC ACTION BUTTONS TRIO (Save Contact, WhatsApp Chat, Visit Website)
             ========================================================================= */}
          <div className="space-y-2.5 pt-2">
            
            {/* 1. Primary Action Button: 'Save Contact' */}
            <Button
              variant="default"
              size="lg"
              className="w-full h-12 text-sm font-bold shadow-xl hover:scale-[1.01] active:scale-[0.98] transition-all cursor-pointer relative overflow-hidden group"
              onClick={() => handleSaveToContacts(profile)}
              disabled={isExportingVCard}
              style={{
                backgroundColor: profile.theme_color || '#FF6B00',
                borderColor: profile.theme_color || '#FF6B00',
                boxShadow: `0 10px 25px -5px ${profile.theme_color || '#FF6B00'}55`
              }}
            >
              {/* Shimmer line */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />

              {contactSaved ? (
                <>
                  <Check className="w-4 h-4 mr-2 text-white animate-bounce" />
                  <span>Contact Saved to Phone!</span>
                </>
              ) : isExportingVCard ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin text-white" />
                  <span>Generating .vcf Contact...</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2 text-white" />
                  <span>Save Contact</span>
                </>
              )}
            </Button>

            {/* 2 & 3. Dual Glass Action Buttons: 'WhatsApp Chat' & 'Visit Website' */}
            <div className="grid grid-cols-2 gap-2">
              <a
                href={sanitizeExternalUrl(
                  profile.social_links?.find(l => l.platform === 'whatsapp' && l.is_active)?.url ||
                  ((profile.phone || '').replace(/[^0-9]/g, '')
                    ? `https://wa.me/${(profile.phone || '').replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(profile.full_name)},%20I%20connected%20via%20your%20High-Tech%20Enterprise%20NFC%20Smart%20Card!`
                    : 'https://wa.me/8801996921149'),
                  'https://wa.me/8801996921149'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-3 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-sm hover:shadow-emerald-500/20 backdrop-blur-md"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate">WhatsApp Chat</span>
              </a>

              <a
                href={sanitizeExternalUrl(profile.website, `https://hightechenterprise.xyz/${profile.slug}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-3 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-sm hover:shadow-cyan-500/20 backdrop-blur-md"
              >
                <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
                <span className="truncate">Visit Website</span>
                <ExternalLink className="w-3 h-3 text-cyan-400/70" />
              </a>
            </div>
          </div>

          {/* Quick Contact Micro-Pills (Direct Call & Direct Email) */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            {profile.phone && (
              <a
                href={`tel:${profile.phone}`}
                className="py-2.5 px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-center transition-all flex items-center justify-center gap-2"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-xs font-mono text-slate-300 truncate">{profile.phone}</span>
              </a>
            )}
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className="py-2.5 px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-center transition-all flex items-center justify-center gap-2"
              >
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-xs font-mono text-slate-300 truncate">{profile.email}</span>
              </a>
            )}
          </div>

          {/* Dynamic Social & Custom Links */}
          {profile.social_links && profile.social_links.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-white/5">
              <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                Connect & Social Channels
              </div>
              <div className="space-y-2">
                {profile.social_links.filter(l => l.is_active).map((link) => (
                  <a
                    key={link.id}
                    href={sanitizeExternalUrl(link.url, 'https://hightechenterprise.xyz')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 hover:border-[#FF6B00]/40 transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#FFA149] group-hover:scale-105 transition-transform">
                        {link.platform === 'whatsapp' ? <MessageCircle className="w-4 h-4 text-emerald-400" /> :
                         link.platform === 'website' ? <Globe className="w-4 h-4 text-cyan-400" /> :
                         <ExternalLink className="w-4 h-4 text-[#FFA149]" />}
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
                        {link.title}
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-[#FFA149] group-hover:translate-x-1 transition-transform" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Physical Address if available */}
          {profile.address && (
            <div className="pt-2 text-xs text-slate-400 flex items-start gap-2 border-t border-white/5">
              <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>{profile.address}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Owner Quick Access Footer Bar */}
      <div className="max-w-md mx-auto px-4 text-center space-y-3">
        {currentUser && (currentUser.id === profile.user_id || currentUser.role === 'admin') ? (
          <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-left">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-300">Card Owner: <strong className="text-white">{profile.full_name}</strong></span>
            </div>
            <button
              type="button"
              onClick={() => {
                window.history.pushState({ page: 'dashboard' }, '', '/dashboard');
                window.dispatchEvent(new PopStateEvent('popstate'));
              }}
              className="px-3 py-1.5 rounded-xl bg-[#FF6B00] text-white font-bold hover:bg-[#FF8A33] transition-colors"
            >
              Edit in Dashboard
            </button>
          </div>
        ) : (
          <div className="text-[11px] text-slate-500">
            <span>Own this NFC card? </span>
            <button
              type="button"
              onClick={() => {
                window.history.pushState({ page: 'login' }, '', '/login');
                window.dispatchEvent(new PopStateEvent('popstate'));
              }}
              className="text-[#FF8A33] hover:underline font-semibold"
            >
              Sign in to update profile
            </button>
          </div>
        )}

        {/* Powered by Footer */}
        <div>
          <a
            href="/"
            onClick={(e) => { e.preventDefault(); onNavigateHome(); }}
            className="text-[11px] font-mono text-slate-500 hover:text-slate-300 transition-colors inline-flex items-center gap-1.5"
          >
            <span>Powered by</span>
            <span className="font-bold text-[#FF8A33]">High-Tech Enterprise</span>
            <span>• Smart NFC Platform</span>
          </a>
        </div>
      </div>

      {/* QR Code Modal */}
      {qrModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setQrModalOpen(false)}
        >
          <div 
            className="w-full max-w-sm rounded-3xl bg-[#0B101D] border border-white/15 p-6 text-center space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white font-['Outfit',sans-serif]">{profile.full_name}</h3>
              <p className="text-xs font-mono text-[#FFA149]">Scan to connect instantly</p>
            </div>

            {qrDataUrl && (
              <div className="p-3 bg-white rounded-2xl mx-auto w-fit shadow-lg">
                <img src={qrDataUrl} alt="QR Code" className="w-60 h-60 mx-auto" />
              </div>
            )}

            <p className="text-xs text-slate-400 font-mono">
              {profile.card_uid
                ? nfcService.getDynamicCardUrl(profile.card_uid)
                : `https://hightechenterprise.xyz/${profile.slug}`}
            </p>

            <div className="space-y-2">
              <Button
                variant="default"
                className="w-full font-bold shadow-lg shadow-[#FF6B00]/25"
                onClick={() => exportVCard(profile)}
                disabled={isExportingVCard}
              >
                {contactSaved ? (
                  <>
                    <Check className="w-4 h-4 mr-2 text-white" />
                    <span>Contact Saved to Phone!</span>
                  </>
                ) : isExportingVCard ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin text-white" />
                    <span>Saving Contact...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" />
                    <span>Save to Contacts</span>
                  </>
                )}
              </Button>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 border-white/10"
                  onClick={() => setQrModalOpen(false)}
                >
                  Close
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-white/10"
                  onClick={handleCopyLink}
                >
                  {copiedLink ? 'Copied' : 'Copy URL'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
