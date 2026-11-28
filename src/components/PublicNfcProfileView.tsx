import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { NfcProfile, NfcProfileThemeMode } from '../types/nfc';
import { resolveProfileThemeConfig } from '../data/nfcProfileThemes';
import { downloadVCard } from '../utils/vcard';
import { isAdminUser, nfcService } from '../services/nfcService';
import { NfcProfileCardRenderer } from './NfcProfileCardRenderer';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  UserPlus,
  Check,
  MessageCircle,
  QrCode as QrIcon,
  ShieldAlert,
  Sparkles,
  Loader2,
  CheckCircle2,
  CalendarClock,
} from 'lucide-react';

interface PublicNfcProfileViewProps {
  slug: string;
  onNavigateHome: () => void;
}

export const PublicNfcProfileView: React.FC<PublicNfcProfileViewProps> = ({
  slug,
  onNavigateHome,
}) => {
  const [profile, setProfile] = useState<NfcProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [isExportingVCard, setIsExportingVCard] = useState(false);
  const [contactSaved, setContactSaved] = useState(false);

  // Visitor local Light/Dark override (defaults to owner's configured theme_mode)
  const [visitorMode, setVisitorMode] = useState<NfcProfileThemeMode | null>(null);

  // 1-Click claim & owner state
  const [currentUser, setCurrentUser] = useState<any>(() => nfcService.getCurrentUser());
  const [userProfiles, setUserProfiles] = useState<NfcProfile[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [isClaiming, setIsClaiming] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);

  // Reset visitor override when navigating to a different profile
  useEffect(() => {
    setVisitorMode(null);
  }, [slug]);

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
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        nfcService.recordScan(slug, isMobile ? 'mobile' : 'desktop').catch(() => {});
        const qrTarget = data.card_uid
          ? nfcService.getDynamicCardUrl(data.card_uid)
          : `https://hightechenterprise.xyz/${data.slug}`;
        QRCode.toDataURL(qrTarget, {
          width: 320,
          margin: 2,
          color: { dark: '#000000', light: '#ffffff' },
        })
          .then((url) => {
            if (isMounted) setQrDataUrl(url);
          })
          .catch(() => {});
      }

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
        nfcService.getProfiles(user.id).then((profs) => {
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
          <Badge
            variant="outline"
            className="mx-auto font-mono text-[10px] border-red-500/40 text-red-600 dark:text-red-400"
          >
            NFC CARD SUSPENDED · PRIVACY PROTECTED
          </Badge>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            This Smart Card Is Paused
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Hardware unit{' '}
            <span className="font-mono font-bold text-slate-900 dark:text-white">
              {profile.card_uid}
            </span>{' '}
            has been temporarily suspended by its owner or High-Tech Enterprise Security. Personal
            contact details are hidden.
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
            The 3-year complimentary cloud hosting for{' '}
            <span className="font-mono font-bold text-slate-900 dark:text-white">
              {profile.card_uid}
            </span>{' '}
            expired
            {profile.hosting_expires_at
              ? ` on ${new Date(profile.hosting_expires_at).toLocaleDateString()}`
              : ''}
            . Renew with High-Tech Enterprise to restore instant tap access immediately.
          </p>
        </div>
        <div className="flex flex-col gap-2.5 w-full">
          <a
            href={`https://wa.me/8801996921149?text=${encodeURIComponent(
              `Hi High-Tech Enterprise, please renew 3-year cloud hosting for NFC Card ${profile.card_uid || ''}.`
            )}`}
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

  // UNACTIVATED BLANK HARDWARE CARD FLOW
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

        if (!targetProfileId) {
          const newProf = await nfcService.saveProfile({
            id: `prof-${Date.now()}`,
            user_id: currentUser.id,
            slug:
              (currentUser.full_name || 'user').toLowerCase().replace(/[^a-z0-9]/g, '-') +
              `-${Date.now().toString().slice(-4)}`,
            product_type: profile?.product_type || 'business_card',
            full_name: currentUser.full_name || 'HTE Customer',
            designation: 'NFC Card Holder',
            company_name: 'High-Tech Enterprise',
            bio: 'Official NFC Smart Business Profile.',
            avatar_url:
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
            cover_url:
              'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
            theme_id: 'royal-gold',
            theme_mode: 'dark',
            theme_color: '#D4AF37',
            phone: '+880 1996-921149',
            email: currentUser.email,
            website: 'https://hightechenterprise.xyz',
            address: 'Dhaka, Savar, Bangladesh',
            social_links: [],
            total_scans: 0,
            is_unactivated: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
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
        <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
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
            Hardware Serial{' '}
            <span className="font-mono text-amber-600 dark:text-amber-300 font-bold">
              /{cardId}
            </span>{' '}
            is unassigned and ready to lock to your digital profile.
          </p>
        </div>

        {claimSuccess && (
          <div className="w-full p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 inline mr-1.5" />
            <span>{claimSuccess}</span>
          </div>
        )}

        {claimError && (
          <div className="w-full p-3 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-300 text-xs font-medium">
            {claimError}
          </div>
        )}

        {currentUser ? (
          <div className="w-full p-5 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-4 text-left shadow-lg">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                AUTHENTICATED AS:
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[180px]">
                {currentUser.full_name || currentUser.email}
              </span>
            </div>

            {userProfiles.length > 1 && (
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Choose Profile to Link:
                </label>
                <select
                  value={selectedProfileId}
                  onChange={(e) => setSelectedProfileId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111726] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#FF6B00] cursor-pointer"
                >
                  {userProfiles.map((p) => (
                    <option
                      key={p.id}
                      value={p.id}
                      className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white"
                    >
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
              <span>
                {isClaiming ? 'Permanently Binding Card...' : `Claim & Bind ${cardId} (1-Click)`}
              </span>
            </Button>

            <p className="text-[10px] text-center text-slate-500">
              Zero PIN required for authenticated users. Locks permanently to this profile.
            </p>
          </div>
        ) : (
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

        <Button variant="outline" className="w-full text-xs" onClick={onNavigateHome}>
          <span>Return to High-Tech Enterprise</span>
        </Button>
      </div>
    );
  }

  // Resolve layout & Light/Dark palette (visitor toggle overrides owner default locally)
  const resolved = resolveProfileThemeConfig(profile, visitorMode ?? undefined);
  const { palette, mode: activeMode } = resolved;

  const handleToggleVisitorMode = () => {
    setVisitorMode(activeMode === 'dark' ? 'light' : 'dark');
  };

  return (
    <div
      className={`min-h-[calc(100vh-4rem)] py-6 sm:py-10 px-4 transition-colors duration-300 ${palette.pageBackdropClass}`}
    >
      <div className="max-w-md mx-auto space-y-6">
        {/* Active 6-Layout Dual-Mode NFC Profile Card */}
        <NfcProfileCardRenderer
          profile={profile}
          mode={activeMode}
          onSaveContact={() => handleSaveToContacts(profile)}
          isSavingContact={isExportingVCard}
          contactSaved={contactSaved}
          onCopyLink={handleCopyLink}
          copiedLink={copiedLink}
          onOpenQr={() => setQrModalOpen(true)}
          onToggleMode={handleToggleVisitorMode}
        />

        {/* Card Owner Quick Access Bar */}
        <div className="text-center space-y-3">
          {currentUser && (currentUser.id === profile.user_id || isAdminUser(currentUser)) ? (
            <div
              className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 text-xs ${palette.cardShellClass}`}
            >
              <div className="text-left min-w-0">
                <span
                  className={`block text-[10px] font-mono uppercase tracking-wider ${palette.sectionLabelClass}`}
                >
                  Card Owner
                </span>
                <strong className={`truncate block text-xs ${palette.socialTitleClass}`}>
                  {profile.full_name}
                </strong>
              </div>
              <button
                type="button"
                onClick={() => {
                  window.history.pushState({ page: 'dashboard' }, '', '/dashboard');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
                className="px-3.5 py-2 rounded-xl font-semibold text-xs border transition-opacity hover:opacity-90 cursor-pointer shrink-0"
                style={palette.primaryCtaStyle}
              >
                Edit in Dashboard
              </button>
            </div>
          ) : (
            <div className={`text-[11px] ${palette.sectionLabelClass}`}>
              <span>Own this NFC card? </span>
              <button
                type="button"
                onClick={() => {
                  window.history.pushState({ page: 'login' }, '', '/login');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
                className={`hover:underline font-semibold cursor-pointer ${palette.accentTextClass}`}
              >
                Sign in to update profile
              </button>
            </div>
          )}

          {/* Powered by Footer */}
          <div>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className={`text-[11px] font-mono transition-colors inline-flex items-center gap-1.5 ${palette.sectionLabelClass}`}
            >
              <span>Powered by</span>
              <span className={`font-bold ${palette.accentTextClass}`}>High-Tech Enterprise</span>
              <span>· Smart NFC Platform</span>
            </a>
          </div>
        </div>
      </div>

      {/* QR Code Modal */}
      {qrModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className={`w-full max-w-sm rounded-3xl p-6 text-center space-y-5 shadow-2xl ${palette.modalCardClass}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <h3 className={`text-2xl ${palette.nameClass}`}>{profile.full_name}</h3>
              <p className={`text-xs font-mono ${palette.designationClass}`}>
                Scan to connect instantly
              </p>
            </div>

            {qrDataUrl && (
              <div className="p-3 bg-white rounded-2xl mx-auto w-fit shadow-lg">
                <img src={qrDataUrl} alt="QR Code" className="w-60 h-60 mx-auto" />
              </div>
            )}

            <p className={`text-xs font-mono break-all ${palette.sectionLabelClass}`}>
              {profile.card_uid
                ? nfcService.getDynamicCardUrl(profile.card_uid)
                : `https://hightechenterprise.xyz/${profile.slug}`}
            </p>

            <div className="space-y-2">
              <button
                type="button"
                className="w-full min-h-[46px] px-4 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-[0.98]"
                style={palette.primaryCtaStyle}
                onClick={() => handleSaveToContacts(profile)}
                disabled={isExportingVCard}
              >
                {contactSaved ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Contact Saved to Phone</span>
                  </>
                ) : isExportingVCard ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Contact...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Save to Contacts</span>
                  </>
                )}
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  className={`flex-1 min-h-[44px] px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${palette.modalBtnClass}`}
                  onClick={() => setQrModalOpen(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className={`flex-1 min-h-[44px] px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${palette.modalBtnClass}`}
                  onClick={handleCopyLink}
                >
                  {copiedLink ? 'Copied' : 'Copy URL'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicNfcProfileView;
