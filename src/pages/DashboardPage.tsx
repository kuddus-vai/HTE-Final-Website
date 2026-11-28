import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { PageId } from '../types';
import { NfcProfile, NfcCard, NfcUser, NfcProductType, NfcSocialLink, NfcProfileThemeId, NfcProfileThemeMode } from '../types/nfc';
import { NFC_PROFILE_THEMES, resolveProfileThemeConfig, getSignatureColorForTheme, SOCIAL_PLATFORM_META } from '../data/nfcProfileThemes';
import { getCardHostingInfo, isAdminUser, isSuperAdminUser, nfcService, normalizeSocialLinkUrl } from '../services/nfcService';
import { downloadVCard } from '../utils/vcard';
import { DashboardWidget } from '../components/DashboardWidget';
import { MobileProfilePreview } from '../components/MobileProfilePreview';
import { ProfileThemePicker } from '../components/ProfileThemePicker';
import { SocialBrandBadge } from '../components/SocialBrandIcon';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { 
  CreditCard, 
  QrCode as QrIcon, 
  BarChart3, 
  Plus, 
  Trash2, 
  Check, 
  Copy, 
  ExternalLink, 
  Sparkles, 
  User, 
  Globe, 
  Star, 
  Save, 
  LogOut,
  Smartphone,
  Eye,
  AlertCircle,
  Radio,
  Zap,
  X,
  Loader2,
  Camera,
  CheckCircle2,
  CloudUpload,
  Download,
  Link2,
  Unlink,
  Maximize2,
  ShieldCheck,
  Ban,
  CalendarClock,
  Palette,
  Pencil,
  ArrowUp,
  ArrowDown,
  EyeOff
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

export const DashboardPage: React.FC<DashboardPageProps> = ({ currentUser, onNavigate, onLogout }) => {
  const [profiles, setProfiles] = useState<NfcProfile[]>([]);
  const [activeProfile, setActiveProfile] = useState<NfcProfile | null>(null);
  const [cards, setCards] = useState<NfcCard[]>([]);
  const [activeTab, setActiveTab] = useState<'profile' | 'links' | 'hardware' | 'analytics' | 'qr'>('profile');
  
  // Card activation form
  const [cardUidInput, setCardUidInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [activationMsg, setActivationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // New link form & inline editing state
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkPlatform, setNewLinkPlatform] = useState<NfcSocialLink['platform']>('whatsapp');
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [editLinkPlatform, setEditLinkPlatform] = useState<NfcSocialLink['platform']>('whatsapp');
  const [editLinkTitle, setEditLinkTitle] = useState('');
  const [editLinkUrl, setEditLinkUrl] = useState('');

  // Batch NFC + Unique Dynamic QR generator options
  const [genProductType, setGenProductType] = useState<NfcProductType>('business_card');
  const [genCount, setGenCount] = useState<number>(3);
  const [batchStatusMsg, setBatchStatusMsg] = useState<string | null>(null);
  const [cardQrMap, setCardQrMap] = useState<Record<string, string>>({});
  const [copiedCardQrUid, setCopiedCardQrUid] = useState<string | null>(null);
  const [previewQrCard, setPreviewQrCard] = useState<NfcCard | null>(null);

  // QR Code Studio state
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [qrTargetMode, setQrTargetMode] = useState<'card' | 'profile'>('card');
  const [selectedQrCardUid, setSelectedQrCardUid] = useState<string>('');
  const [universalPackagingQrUrl, setUniversalPackagingQrUrl] = useState('');
  const [copiedSetupUrl, setCopiedSetupUrl] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [linksFeedback, setLinksFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const isMutatingProfileRef = useRef(false);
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

  // Initial load — strictly scoped to logged-in user's own profiles & bound cards
  useEffect(() => {
    if (!currentUser) return;
    async function loadData() {
      const profs = await nfcService.getProfiles(currentUser!.id);
      setProfiles(profs);
      if (profs.length > 0) {
        setActiveProfile((prev) => (prev && profs.some((p) => p.id === prev.id) ? prev : profs[0]));
      } else {
        setActiveProfile(null);
      }
      const cds = await nfcService.getCards(currentUser!.id);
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
  }, [currentUser?.id]);

  // Listen for real-time dynamic sync events (user-scoped, guarded against mid-save overwrite)
  useEffect(() => {
    if (!currentUser) return;
    const handleUpdate = () => {
      if (isMutatingProfileRef.current) return;
      nfcService.getProfiles(currentUser.id).then((profs) => {
        if (isMutatingProfileRef.current) return;
        setProfiles(profs);
        setActiveProfile((prev) => {
          if (prev) {
            const updatedActive = profs.find((p) => p.id === prev.id);
            return updatedActive || prev;
          }
          return profs.length > 0 ? profs[0] : null;
        });
      });
      nfcService.getCards(currentUser.id).then(setCards);
    };

    window.addEventListener('htc_nfc_update', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('htc_nfc_update', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [activeProfile?.id, currentUser?.id]);

  // Generate Unique Dynamic QR Code for every NFC hardware card + active profile + Universal Packaging QR
  useEffect(() => {
    let cancelled = false;

    async function buildQrs() {
      const targetUrl =
        qrTargetMode === 'card' && selectedQrCardUid
          ? nfcService.getDynamicCardUrl(selectedQrCardUid)
          : activeProfile
            ? `https://hightechenterprise.xyz/${activeProfile.slug}`
            : 'https://hightechenterprise.xyz/setup';

      try {
        const mainQr = await QRCode.toDataURL(targetUrl, {
          width: 400,
          margin: 2,
          color: { dark: '#000000', light: '#ffffff' }
        });
        if (!cancelled) setQrCodeUrl(mainQr);
      } catch {}

      try {
        const pkgQr = await QRCode.toDataURL('https://hightechenterprise.xyz/setup', {
          width: 360,
          margin: 2,
          color: { dark: '#000000', light: '#ffffff' }
        });
        if (!cancelled) setUniversalPackagingQrUrl(pkgQr);
      } catch {}

      if (cards.length > 0) {
        const entries = await Promise.all(
          cards.map(async (c) => {
            try {
              const dataUrl = await QRCode.toDataURL(nfcService.getDynamicCardUrl(c.card_uid), {
                width: 320,
                margin: 2,
                color: { dark: '#000000', light: '#ffffff' }
              });
              return [c.card_uid, dataUrl] as const;
            } catch {
              return [c.card_uid, ''] as const;
            }
          })
        );
        if (!cancelled) {
          const nextMap: Record<string, string> = {};
          entries.forEach(([uid, url]) => {
            if (url) nextMap[uid] = url;
          });
          setCardQrMap(nextMap);
        }
      }
    }

    buildQrs();
    return () => {
      cancelled = true;
    };
  }, [activeProfile?.slug, cards, qrTargetMode, selectedQrCardUid]);

  // Keep selectedQrCardUid populated cleanly
  useEffect(() => {
    if (!selectedQrCardUid && cards.length > 0) {
      const preferred = cards.find(c => c.card_uid === activeProfile?.card_uid) || cards[0];
      if (preferred) setSelectedQrCardUid(preferred.card_uid);
    }
  }, [cards, activeProfile?.card_uid, selectedQrCardUid]);

  const handleProfileFieldChange = (field: keyof NfcProfile, value: any) => {
    if (!activeProfile) return;
    const updated = { ...activeProfile, [field]: value };
    setActiveProfile(updated);
  };

  const persistProfileUpdate = async (
    updated: NfcProfile,
    target: 'profile' | 'links',
    successMessage: string
  ) => {
    if (!currentUser) return false;
    isMutatingProfileRef.current = true;
    setIsSavingProfile(true);
    const setFeedback = target === 'links' ? setLinksFeedback : setProfileFeedback;
    setFeedback(null);

    // Optimistically reflect edits immediately in state
    setActiveProfile(updated);
    setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));

    try {
      const result = await nfcService.saveProfileDetailed(updated);
      setActiveProfile(result.profile);
      setProfiles((prev) => prev.map((p) => (p.id === result.profile.id ? result.profile : p)));

      if (result.error) {
        setFeedback({
          type: 'error',
          text: `Saved locally, but Supabase sync reported: ${result.error}`,
        });
        return false;
      }

      setFeedback({
        type: 'success',
        text: successMessage,
      });
      setTimeout(() => {
        setFeedback((curr) => (curr?.type === 'success' ? null : curr));
      }, 3500);
      return true;
    } catch (err: any) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Could not save profile changes. Please try again.',
      });
      return false;
    } finally {
      setIsSavingProfile(false);
      isMutatingProfileRef.current = false;
    }
  };

  const handleSelectProfileTheme = async (themeId: NfcProfileThemeId) => {
    if (!activeProfile) return;
    const selected = NFC_PROFILE_THEMES.find((t) => t.id === themeId);
    if (!selected) return;
    const currentMode = resolveProfileThemeConfig(activeProfile).mode;
    const updated: NfcProfile = {
      ...activeProfile,
      theme_id: selected.id,
      theme_mode: currentMode,
      theme_color: getSignatureColorForTheme(selected.id, currentMode),
    };
    await persistProfileUpdate(
      updated,
      'profile',
      `Applied "${selected.name}" (${currentMode === 'dark' ? 'Dark' : 'Light'}) & synced live to /${updated.slug}`
    );
  };

  const handleSelectProfileThemeMode = async (mode: NfcProfileThemeMode) => {
    if (!activeProfile) return;
    const currentLayout = resolveProfileThemeConfig(activeProfile).layout;
    const updated: NfcProfile = {
      ...activeProfile,
      theme_id: currentLayout.id,
      theme_mode: mode,
      theme_color: getSignatureColorForTheme(currentLayout.id, mode),
    };
    await persistProfileUpdate(
      updated,
      'profile',
      `Set default card mode to ${mode === 'dark' ? 'Dark Mode' : 'Light Mode'} on /${updated.slug}`
    );
  };

  const handleSaveProfile = async (target: 'profile' | 'links' = 'profile') => {
    if (!activeProfile || !currentUser) return;
    await persistProfileUpdate(
      activeProfile,
      target,
      `Changes published live to /${activeProfile.slug}`
    );
  };

  const handleCreateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfName.trim() || !currentUser) return;

    const created = await nfcService.createProfile({
      full_name: newProfName,
      designation: newProfDesignation || 'Professional',
      company_name: newProfCompany || 'Enterprise',
      product_type: newProfType,
      slug: newProfSlug,
      phone: newProfPhone
    });

    const updated = await nfcService.getProfiles(currentUser.id);
    setProfiles(updated);
    setActiveProfile(created);
    setShowCreateModal(false);

    setNewProfName('');
    setNewProfCompany('');
    setNewProfDesignation('');
    setNewProfSlug('');
    setNewProfPhone('');
  };

  const handleDeleteProfile = async () => {
    if (!activeProfile || !currentUser) return;
    if (profiles.length <= 1) {
      setBatchStatusMsg('You must keep at least one active profile on your account.');
      setTimeout(() => setBatchStatusMsg(null), 4000);
      return;
    }

    await nfcService.deleteProfile(activeProfile.id);
    const updated = await nfcService.getProfiles(currentUser.id);
    setProfiles(updated);
    if (updated.length > 0) setActiveProfile(updated[0]);
  };

  const handleAddSocialLink = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeProfile) return;

    const rawUrl = newLinkUrl.trim();
    if (!rawUrl) {
      setLinksFeedback({
        type: 'error',
        text: `Please enter a valid ${SOCIAL_PLATFORM_META[newLinkPlatform].label} link, handle, or phone number.`,
      });
      return;
    }

    const normalizedUrl = normalizeSocialLinkUrl(newLinkPlatform, rawUrl);
    if (!normalizedUrl) {
      setLinksFeedback({
        type: 'error',
        text: 'Please enter a valid web URL (https://...), social @handle, or WhatsApp number.',
      });
      return;
    }

    const currentLinks = Array.isArray(activeProfile.social_links) ? activeProfile.social_links : [];
    const cleanTitle = newLinkTitle.trim() || SOCIAL_PLATFORM_META[newLinkPlatform].defaultTitle;

    const newLinks: NfcSocialLink[] = [
      ...currentLinks,
      {
        id: `link-${Date.now()}`,
        platform: newLinkPlatform,
        title: cleanTitle,
        url: normalizedUrl,
        display_order: currentLinks.length + 1,
        is_active: true,
      },
    ];

    const updated: NfcProfile = { ...activeProfile, social_links: newLinks };
    const ok = await persistProfileUpdate(
      updated,
      'links',
      `Added "${cleanTitle}" and published live to /${activeProfile.slug}`
    );
    if (ok) {
      setNewLinkTitle('');
      setNewLinkUrl('');
    }
  };

  const startEditingSocialLink = (link: NfcSocialLink) => {
    setEditingLinkId(link.id);
    setEditLinkPlatform(link.platform);
    setEditLinkTitle(link.title);
    setEditLinkUrl(link.url);
    setLinksFeedback(null);
  };

  const handleSaveEditedSocialLink = async (linkId: string) => {
    if (!activeProfile) return;
    const normalizedUrl = normalizeSocialLinkUrl(editLinkPlatform, editLinkUrl.trim());
    if (!normalizedUrl) {
      setLinksFeedback({
        type: 'error',
        text: 'Please provide a valid URL, @handle, or phone number before saving.',
      });
      return;
    }

    const cleanTitle = editLinkTitle.trim() || SOCIAL_PLATFORM_META[editLinkPlatform].defaultTitle;
    const currentLinks = Array.isArray(activeProfile.social_links) ? activeProfile.social_links : [];
    const nextLinks = currentLinks.map((l) =>
      l.id === linkId
        ? { ...l, platform: editLinkPlatform, title: cleanTitle, url: normalizedUrl }
        : l
    );

    const updated: NfcProfile = { ...activeProfile, social_links: nextLinks };
    setEditingLinkId(null);
    await persistProfileUpdate(
      updated,
      'links',
      `Updated "${cleanTitle}" live on /${activeProfile.slug}`
    );
  };

  const handleToggleSocialLinkActive = async (linkId: string) => {
    if (!activeProfile) return;
    const currentLinks = Array.isArray(activeProfile.social_links) ? activeProfile.social_links : [];
    const nextLinks = currentLinks.map((l) =>
      l.id === linkId ? { ...l, is_active: !l.is_active } : l
    );
    const updated: NfcProfile = { ...activeProfile, social_links: nextLinks };
    await persistProfileUpdate(updated, 'links', 'Channel visibility updated live');
  };

  const handleMoveSocialLink = async (index: number, direction: -1 | 1) => {
    if (!activeProfile) return;
    const currentLinks = [...(Array.isArray(activeProfile.social_links) ? activeProfile.social_links : [])];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= currentLinks.length) return;
    [currentLinks[index], currentLinks[targetIdx]] = [currentLinks[targetIdx], currentLinks[index]];
    const reordered = currentLinks.map((l, i) => ({ ...l, display_order: i + 1 }));
    const updated: NfcProfile = { ...activeProfile, social_links: reordered };
    await persistProfileUpdate(updated, 'links', 'Channel order updated live');
  };

  const handleRemoveSocialLink = async (linkId: string) => {
    if (!activeProfile) return;
    const currentLinks = Array.isArray(activeProfile.social_links) ? activeProfile.social_links : [];
    const filtered = currentLinks
      .filter((l) => l.id !== linkId)
      .map((l, i) => ({ ...l, display_order: i + 1 }));
    const updated: NfcProfile = { ...activeProfile, social_links: filtered };
    if (editingLinkId === linkId) setEditingLinkId(null);
    await persistProfileUpdate(updated, 'links', 'Channel removed & synced live');
  };

  const handleActivateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfile || !cardUidInput || !pinInput || !currentUser) return;
    setActivationMsg(null);

    const res = await nfcService.activateCard(
      cardUidInput, 
      pinInput, 
      activeProfile.id, 
      currentUser.id
    );

    if (res.success) {
      setActivationMsg({ type: 'success', text: res.message });
      setCardUidInput('');
      setPinInput('');
      const updatedCards = await nfcService.getCards(currentUser.id);
      setCards(updatedCards);
      const updatedProfile = { ...activeProfile, card_uid: cardUidInput.trim().toUpperCase() };
      setActiveProfile(updatedProfile);
      nfcService.saveProfile(updatedProfile);
    } else {
      setActivationMsg({ type: 'error', text: res.message });
    }
  };

  const handleToggleSuspendOwnCard = async (card: NfcCard) => {
    if (!currentUser) return;
    const isCurrentlySuspended = card.status === 'suspended';
    const res = await nfcService.setCardSuspended(
      card.card_uid,
      !isCurrentlySuspended,
      !isCurrentlySuspended ? 'Paused by card owner via Client Portal' : undefined
    );
    if (res.success) {
      const updatedCards = await nfcService.getCards(currentUser.id);
      setCards(updatedCards);
      setBatchStatusMsg(res.message);
      setTimeout(() => setBatchStatusMsg(null), 5000);
    }
  };

  const handleUnbindCard = async (cardUid: string, ownerId?: string) => {
    if (!currentUser) return;
    const uid = ownerId || currentUser.id;
    const res = await nfcService.unbindCard(cardUid, uid);
    if (res.success) {
      const [updatedCards, updatedProfiles] = await Promise.all([
        nfcService.getCards(currentUser.id),
        nfcService.getProfiles(currentUser.id)
      ]);
      setCards(updatedCards);
      setProfiles(updatedProfiles);
      if (activeProfile && activeProfile.card_uid === cardUid) {
        setActiveProfile({ ...activeProfile, card_uid: undefined });
      }
      setBatchStatusMsg(`Unbound ${cardUid}. Its unique Dynamic QR now points to setup/claim mode until reassigned.`);
      setTimeout(() => setBatchStatusMsg(null), 5000);
    }
  };

  const handleCopyCardDynamicUrl = (cardUid: string) => {
    navigator.clipboard.writeText(nfcService.getDynamicCardUrl(cardUid));
    setCopiedCardQrUid(cardUid);
    setTimeout(() => setCopiedCardQrUid(null), 2000);
  };

  const handlePreassignCard = async (cardUid: string, profileId: string) => {
    if (!currentUser) return;
    const res = await nfcService.bindCardPermanently(cardUid, profileId, currentUser.id);
    if (res.success) {
      setPreassignSuccess(res.message);
      const updatedCards = await nfcService.getCards(currentUser.id);
      setCards(updatedCards);
      const updatedProfiles = await nfcService.getProfiles(currentUser.id);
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
    if (!activeProfile || !currentUser) return;
    setIsSimulatingTap(true);
    await nfcService.recordScan(activeProfile.slug, 'mobile');
    const updated = await nfcService.getProfiles(currentUser.id);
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
        <p className="text-slate-600 dark:text-slate-400">Please sign in to access your NFC Dashboard.</p>
        <Button variant="default" onClick={() => onNavigate('login')}>
          Sign In
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Banner / Account Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-[#090D18]/90 border border-slate-200 dark:border-white/10 shadow-sm backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#FF6B00] to-amber-500 p-0.5 shadow-xl">
            <div className="w-full h-full rounded-[14px] bg-orange-50 dark:bg-[#07090E] flex items-center justify-center text-[#FF8A33]">
              <CreditCard className="w-7 h-7" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                NFC Smart Platform Manager
              </h1>
              <Badge variant="success" className="text-[10px] font-mono">
                LIVE DYNAMIC SYNC
              </Badge>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
              <span>
                Merchant Account: <span className="text-slate-800 dark:text-slate-200 font-semibold">{currentUser.full_name}</span> ({currentUser.email})
              </span>
              {isSuperAdminUser(currentUser) && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-[10px] font-mono font-bold text-amber-700 dark:text-amber-300">
                  SUPER ADMIN
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdminUser(currentUser) && (
            <Button
              variant="default"
              size="sm"
              onClick={() => onNavigate('admin')}
              className="text-xs font-bold shadow-md shadow-[#FF6B00]/20"
            >
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
              <span>Admin Console (/admin)</span>
            </Button>
          )}
          {activeProfile && (
            <a
              href={`/${activeProfile.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 px-4 rounded-xl text-xs font-bold text-slate-800 dark:text-white bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/10 inline-flex items-center gap-1.5 transition-colors shadow-xs"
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
            className="border-slate-300 dark:border-white/10 text-xs text-slate-700 dark:text-slate-200"
          >
            <LogOut className="w-3.5 h-3.5 mr-1" />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>

      {/* Main Profile Switcher & Dynamic Profile Creator */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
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

        {profiles.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-white/[0.02] border border-dashed border-slate-300 dark:border-white/15 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              You don&apos;t have a digital NFC profile yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Create your first digital business card, Google Review stand, or Smart Ring profile to link with your physical NFC hardware.
            </p>
            <Button variant="default" size="sm" onClick={() => setShowCreateModal(true)}>
              <Plus className="w-4 h-4 mr-1" />
              Create My First Profile
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {profiles.map((p) => {
              const isSelected = activeProfile?.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setActiveProfile(p)}
                  className={`p-4 rounded-2xl text-left transition-all border cursor-pointer relative overflow-hidden group ${
                    isSelected
                      ? 'bg-orange-50/90 dark:bg-[#FF6B00]/15 border-[#FF6B00] shadow-md shadow-orange-500/10'
                      : 'bg-white dark:bg-white/[0.03] border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.06] shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono uppercase font-bold text-[#D45500] dark:text-[#FFA149]">
                      {p.product_type.replace('_', ' ')}
                    </span>
                    <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                      {p.total_scans} scans
                    </span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white text-sm truncate">{p.full_name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">/{p.slug}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {activeProfile && (
        <div className="space-y-6">
          
          {/* Dashboard Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-white/10">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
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
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Social &amp; Contact Links ({(activeProfile.social_links || []).length})</span>
            </button>

            <button
              onClick={() => setActiveTab('hardware')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'hardware'
                  ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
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
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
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
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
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
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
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
                          className="text-xs text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer"
                          title="Delete this profile"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Product Lineup</label>
                      <select
                        value={activeProfile.product_type}
                        onChange={(e) => handleProfileFieldChange('product_type', e.target.value as NfcProductType)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#111726] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:border-[#FF6B00] cursor-pointer"
                      >
                        <option value="business_card" className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white">NFC Business Card</option>
                        <option value="google_review" className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white">NFC Google Review Stand</option>
                        <option value="social_share" className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white">NFC Social Share Card</option>
                        <option value="smart_ring" className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white">NFC Smart Ring &amp; Tag</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Custom URL Slug</label>
                      <input
                        type="text"
                        value={activeProfile.slug}
                        onChange={(e) => handleProfileFieldChange('slug', e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name / Display Title</label>
                      <input
                        type="text"
                        value={activeProfile.full_name}
                        onChange={(e) => handleProfileFieldChange('full_name', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Professional Designation</label>
                      <input
                        type="text"
                        value={activeProfile.designation}
                        onChange={(e) => handleProfileFieldChange('designation', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Company / Brand Name</label>
                      <input
                        type="text"
                        value={activeProfile.company_name}
                        onChange={(e) => handleProfileFieldChange('company_name', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Direct Phone Number</label>
                      <input
                        type="text"
                        value={activeProfile.phone}
                        onChange={(e) => handleProfileFieldChange('phone', e.target.value)}
                        placeholder="+8801996921149"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-sm font-mono placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Official Email</label>
                      <input
                        type="email"
                        value={activeProfile.email}
                        onChange={(e) => handleProfileFieldChange('email', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Website URL</label>
                      <input
                        type="url"
                        value={activeProfile.website}
                        onChange={(e) => handleProfileFieldChange('website', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>
                  </div>

                  {/* Google Review Stand Direct Deeplink */}
                  {activeProfile.product_type === 'google_review' && (
                    <div className="space-y-1.5 pt-2">
                      <label className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" />
                        <span>Google My Business Review Link (Customers redirected here on tap)</span>
                      </label>
                      <input
                        type="url"
                        value={activeProfile.google_review_url || ''}
                        onChange={(e) => handleProfileFieldChange('google_review_url', e.target.value)}
                        placeholder="https://g.page/r/your-business/review"
                        className="w-full px-4 py-2.5 rounded-xl bg-emerald-50/50 dark:bg-white/[0.04] border border-emerald-500/40 text-slate-900 dark:text-white text-sm placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Short Bio / Description</label>
                    <textarea
                      rows={3}
                      value={activeProfile.bio}
                      onChange={(e) => handleProfileFieldChange('bio', e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-[#FF6B00]"
                    />
                  </div>

                  {/* 6 Structural Profile Layouts with Light & Dark Mode */}
                  <div className="pt-1">
                    {(() => {
                      const resolvedTheme = resolveProfileThemeConfig(activeProfile);
                      return (
                        <ProfileThemePicker
                          selectedThemeId={resolvedTheme.layout.id}
                          selectedMode={resolvedTheme.mode}
                          onSelectTheme={handleSelectProfileTheme}
                          onSelectMode={handleSelectProfileThemeMode}
                        />
                      );
                    })()}
                  </div>

                  {/* Avatar Image Personalization (Supabase Storage) */}
                  <div className="space-y-4 p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Camera className="w-4 h-4 text-[#FF6B00]" />
                          <span>Profile Avatar &amp; Hardware Branding</span>
                        </label>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Displayed when someone taps your physical NFC card or scans your QR stand.
                        </p>
                      </div>
                      <Badge variant="outline" className="text-[10px] border-slate-300 dark:border-white/10 font-mono text-slate-500 dark:text-slate-400">
                        Supabase Storage
                      </Badge>
                    </div>

                    {/* Avatar Upload Controller */}
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <div className="relative group shrink-0">
                        <div 
                          className="w-20 h-20 rounded-2xl p-0.5 shadow-xl transition-transform group-hover:scale-105"
                          style={{ background: `linear-gradient(135deg, ${activeProfile.theme_color}, rgba(255,255,255,0.2))` }}
                        >
                          <img
                            src={activeProfile.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}
                            alt={activeProfile.full_name}
                            className="w-full h-full rounded-[14px] object-cover bg-slate-200 dark:bg-slate-900"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80';
                            }}
                          />
                        </div>

                        {isUploadingAvatar && (
                          <div className="absolute inset-0 bg-black/70 rounded-2xl flex flex-col items-center justify-center gap-1 text-white backdrop-blur-xs">
                            <Loader2 className="w-5 h-5 animate-spin text-[#FF6B00]" />
                            <span className="text-[9px] font-mono text-slate-300">Uploading</span>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 space-y-2 text-center sm:text-left w-full">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <label 
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all shadow-md ${
                              isUploadingAvatar 
                                ? 'bg-slate-200 dark:bg-white/10 text-slate-400 cursor-not-allowed' 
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
                              className="px-3 py-2 rounded-xl bg-white dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] border border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs transition-colors cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          Format: PNG, JPG, WEBP • Max size: 5 MB • Hosted in <span className="text-[#D45500] dark:text-[#FF8A33]">avatars</span> bucket
                        </p>

                        {avatarUploadMsg && (
                          <div 
                            className={`flex items-start gap-2 p-2.5 rounded-xl text-xs font-medium border animate-fadeIn ${
                              avatarUploadMsg.type === 'success' 
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300' 
                                : avatarUploadMsg.type === 'error'
                                ? 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
                                : 'bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-300'
                            }`}
                          >
                            {avatarUploadMsg.type === 'success' ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500 mt-0.5" />
                            ) : avatarUploadMsg.type === 'error' ? (
                              <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                            ) : (
                              <Sparkles className="w-4 h-4 shrink-0 text-blue-500 mt-0.5" />
                            )}
                            <span className="flex-1">{avatarUploadMsg.text}</span>
                            <button
                              type="button"
                              onClick={() => setAvatarUploadMsg(null)}
                              className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Presets & URL Fallback */}
                    <div className="pt-2 border-t border-slate-200 dark:border-white/5 space-y-2">
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Quick Persona Presets:</span>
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
                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-all text-xs cursor-pointer ${
                              activeProfile.avatar_url === preset.url 
                                ? 'border-[#FF6B00] bg-orange-50 dark:bg-[#FF6B00]/15 text-slate-900 dark:text-white font-semibold shadow-sm' 
                                : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-white/[0.02]'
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
                          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono placeholder:text-slate-400 focus:border-[#FF6B00] focus:outline-hidden"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 space-y-3 border-t border-slate-200 dark:border-white/10">
                    {profileFeedback && (
                      <div
                        className={`flex items-start gap-2 p-3 rounded-xl text-xs font-medium border ${
                          profileFeedback.type === 'success'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                            : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
                        }`}
                      >
                        {profileFeedback.type === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                        )}
                        <span className="flex-1">{profileFeedback.text}</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Button
                        variant="default"
                        size="lg"
                        onClick={() => handleSaveProfile('profile')}
                        disabled={isSavingProfile}
                        className="font-bold shadow-lg shadow-[#FF6B00]/25"
                      >
                        {isSavingProfile ? (
                          <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                        ) : (
                          <Save className="w-4 h-4 mr-1.5" />
                        )}
                        <span>{isSavingProfile ? 'Publishing...' : 'Save & Publish Live'}</span>
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadVCard(activeProfile)}
                        className="border-slate-300 dark:border-white/10 text-xs text-slate-700 dark:text-slate-200"
                      >
                        <span>Download .vcf</span>
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Dynamic Live Mobile-First Preview Panel */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono text-slate-600 dark:text-slate-400 uppercase tracking-wider">Live Mobile Preview</span>
                    <p className="text-[10px] text-slate-500 font-mono">Real-time digital card theme</p>
                  </div>
                  <button
                    onClick={handleCopyPublicUrl}
                    className="text-xs text-[#D45500] dark:text-[#FFA149] hover:underline flex items-center gap-1 cursor-pointer font-semibold"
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
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Card glow className="p-6 sm:p-8 space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                        Dynamic Social &amp; Payment Links
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Enter a full URL, @handle, or WhatsApp phone number — changes sync immediately to /{activeProfile.slug}.
                      </p>
                    </div>
                    <Badge variant="secondary" className="font-mono text-xs shrink-0">
                      {(activeProfile.social_links || []).length} total
                    </Badge>
                  </div>

                  {/* Status / Error Banner */}
                  {linksFeedback && (
                    <div
                      className={`flex items-start gap-2 p-3 rounded-xl text-xs font-medium border ${
                        linksFeedback.type === 'success'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                          : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {linksFeedback.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                      )}
                      <span className="flex-1">{linksFeedback.text}</span>
                      <button
                        type="button"
                        onClick={() => setLinksFeedback(null)}
                        className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Add Link Form */}
                  <form
                    onSubmit={handleAddSocialLink}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#D45500] dark:text-[#FFA149]">
                        Add New Channel / Link
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        Selected: {SOCIAL_PLATFORM_META[newLinkPlatform].label}
                      </span>
                    </div>

                    {/* Visual Social Logo Picker Grid (All 22 Platforms) */}
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1.5">
                      {(Object.keys(SOCIAL_PLATFORM_META) as NfcSocialLink['platform'][]).map((key) => {
                        const isPicked = newLinkPlatform === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setNewLinkPlatform(key)}
                            title={SOCIAL_PLATFORM_META[key].label}
                            className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                              isPicked
                                ? 'border-[#FF6B00] bg-orange-50/90 dark:bg-[#FF6B00]/15 ring-1 ring-[#FF6B00]/30 shadow-xs'
                                : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:border-slate-300 dark:hover:border-white/25'
                            }`}
                          >
                            <SocialBrandBadge platform={key} size="sm" shape="rounded" />
                            <span className="text-[9px] font-semibold text-slate-700 dark:text-slate-300 truncate max-w-full leading-tight">
                              {SOCIAL_PLATFORM_META[key].label.split(' ')[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder={`Label (default: ${SOCIAL_PLATFORM_META[newLinkPlatform].defaultTitle})`}
                        value={newLinkTitle}
                        onChange={(e) => setNewLinkTitle(e.target.value)}
                        className="px-3 py-2.5 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                      />

                      <input
                        type="text"
                        placeholder={SOCIAL_PLATFORM_META[newLinkPlatform].placeholder}
                        value={newLinkUrl}
                        onChange={(e) => setNewLinkUrl(e.target.value)}
                        className="px-3 py-2.5 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Handles like <code className="font-mono">@brand</code> or phone numbers auto-format safely.
                      </span>
                      <Button type="submit" size="sm" variant="default" disabled={isSavingProfile}>
                        {isSavingProfile ? (
                          <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                        ) : (
                          <Plus className="w-3.5 h-3.5 mr-1" />
                        )}
                        <span>Add to Card</span>
                      </Button>
                    </div>
                  </form>

                  {/* Existing Links List */}
                  <div className="space-y-2.5">
                    {(activeProfile.social_links || []).length === 0 ? (
                      <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-white/15 text-center text-xs text-slate-500 dark:text-slate-400">
                        No social or payment channels added yet. Add your WhatsApp, Instagram, LinkedIn, or website above.
                      </div>
                    ) : (
                      (activeProfile.social_links || []).map((link, idx) => {
                        const isEditing = editingLinkId === link.id;
                        const totalCount = (activeProfile.social_links || []).length;

                        if (isEditing) {
                          return (
                            <div
                              key={link.id}
                              className="p-4 rounded-xl bg-orange-50/60 dark:bg-[#FF6B00]/10 border border-[#FF6B00]/40 space-y-3"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                <div className="flex items-center gap-2">
                                  <SocialBrandBadge platform={editLinkPlatform} size="md" shape="rounded" />
                                  <select
                                    value={editLinkPlatform}
                                    onChange={(e) => setEditLinkPlatform(e.target.value as NfcSocialLink['platform'])}
                                    className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-[#111726] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-[#FF6B00]"
                                  >
                                    {(Object.keys(SOCIAL_PLATFORM_META) as NfcSocialLink['platform'][]).map((key) => (
                                      <option
                                        key={key}
                                        value={key}
                                        className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white"
                                      >
                                        {SOCIAL_PLATFORM_META[key].label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <input
                                  type="text"
                                  value={editLinkTitle}
                                  onChange={(e) => setEditLinkTitle(e.target.value)}
                                  placeholder="Channel title"
                                  className="px-3 py-2 rounded-lg bg-white dark:bg-white/[0.06] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#FF6B00]"
                                />
                                <input
                                  type="text"
                                  value={editLinkUrl}
                                  onChange={(e) => setEditLinkUrl(e.target.value)}
                                  placeholder={SOCIAL_PLATFORM_META[editLinkPlatform].placeholder}
                                  className="px-3 py-2 rounded-lg bg-white dark:bg-white/[0.06] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:border-[#FF6B00]"
                                />
                              </div>
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setEditingLinkId(null)}
                                  className="text-xs"
                                >
                                  Cancel
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="default"
                                  disabled={isSavingProfile}
                                  onClick={() => handleSaveEditedSocialLink(link.id)}
                                  className="text-xs"
                                >
                                  <Check className="w-3.5 h-3.5 mr-1" />
                                  <span>Update Channel</span>
                                </Button>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={link.id}
                            className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                              link.is_active
                                ? 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/10'
                                : 'bg-slate-100/60 dark:bg-white/[0.01] border-dashed border-slate-300 dark:border-white/10 opacity-65'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <SocialBrandBadge platform={link.platform} size="lg" shape="rounded" />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                  <span className="truncate">{link.title}</span>
                                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 font-normal shrink-0">
                                    · {SOCIAL_PLATFORM_META[link.platform]?.label || link.platform}
                                  </span>
                                  {!link.is_active && (
                                    <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 uppercase shrink-0">Hidden</span>
                                  )}
                                </div>
                                <a
                                  href={normalizeSocialLinkUrl(link.platform, link.url) || '#'}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] font-mono text-slate-500 dark:text-slate-400 hover:underline truncate max-w-xs sm:max-w-sm block"
                                >
                                  {link.url}
                                </a>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                              <button
                                type="button"
                                onClick={() => handleMoveSocialLink(idx, -1)}
                                disabled={idx === 0 || isSavingProfile}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                                title="Move up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveSocialLink(idx, 1)}
                                disabled={idx === totalCount - 1 || isSavingProfile}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                                title="Move down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleSocialLinkActive(link.id)}
                                disabled={isSavingProfile}
                                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
                                title={link.is_active ? 'Hide channel from card' : 'Show channel on card'}
                              >
                                {link.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => startEditingSocialLink(link)}
                                disabled={isSavingProfile}
                                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-[#FF6B00] hover:bg-orange-500/10 cursor-pointer"
                                title="Edit link"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveSocialLink(link.id)}
                                disabled={isSavingProfile}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                                title="Delete link"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
                    <Button
                      variant="default"
                      onClick={() => handleSaveProfile('links')}
                      disabled={isSavingProfile}
                      className="font-bold"
                    >
                      {isSavingProfile ? (
                        <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4 mr-1.5" />
                      )}
                      <span>{isSavingProfile ? 'Syncing Links...' : 'Sync All Links Now'}</span>
                    </Button>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Live at /{activeProfile.slug}
                    </span>
                  </div>
                </Card>
              </div>

              {/* Live Mobile Preview synced with Social Link edits */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Live Card Preview
                    </span>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {(() => {
                        const cfg = resolveProfileThemeConfig(activeProfile);
                        return `Layout: ${cfg.layout.name} · ${cfg.mode === 'dark' ? 'Dark' : 'Light'}`;
                      })()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPublicUrl}
                    className="text-xs text-[#D45500] dark:text-[#FFA149] hover:underline flex items-center gap-1 cursor-pointer font-semibold"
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

          {/* TAB 3: NFC Hardware, Unique Dynamic QR Generation & Card Activation */}
          {activeTab === 'hardware' && (
            <div className="space-y-6 max-w-5xl">
              
              {/* Universal Packaging QR Studio */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-50 via-orange-50/60 to-white dark:from-amber-500/10 dark:via-orange-500/10 dark:to-transparent border border-amber-200 dark:border-amber-500/30 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <Badge variant="amber" className="text-[10px] font-mono">
                      UNIVERSAL PACKAGING LOGISTICS
                    </Badge>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                      Universal Packaging Box QR Studio
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xl">
                      Print this identical QR code on the back of every card shipment box. Clients simply scan this code, sign up on <code>/setup</code>, and 1-click permanently bind their blank card — while each NFC card below also gets its own unique Dynamic QR!
                    </p>
                  </div>

                  {universalPackagingQrUrl && (
                    <div className="flex items-center gap-3 shrink-0 bg-white p-2 rounded-2xl border border-slate-200 shadow-lg">
                      <img src={universalPackagingQrUrl} alt="Setup QR" className="w-20 h-20" />
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-amber-200/70 dark:border-white/10">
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
                    className="px-3.5 py-2 rounded-xl bg-white dark:bg-white/[0.05] hover:bg-slate-50 dark:hover:bg-white/[0.1] border border-slate-300 dark:border-white/10 text-slate-800 dark:text-white text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedSetupUrl ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                    <span>{copiedSetupUrl ? 'Copied URL!' : 'Copy /setup URL'}</span>
                  </button>

                  <a
                    href="/setup"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-white dark:bg-white/[0.02] hover:bg-slate-50 dark:hover:bg-white/[0.06] border border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#FF6B00] dark:text-[#FF8A33]" />
                    <span>Test Client Onboarding Portal</span>
                  </a>
                </div>
              </div>

              <Card glow className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/10">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                      NFC Hardware &amp; Unique Dynamic QR Pool
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Every NFC card/stand/ring is automatically paired with its own unique Dynamic QR (<code className="font-mono">hightechenterprise.xyz/&lt;UID&gt;</code>) that updates live whenever the bound profile changes.
                    </p>
                  </div>
                  <Badge variant="default" className="text-xs font-mono shrink-0 w-fit">
                    {activeProfile.card_uid || 'No Card Linked'}
                  </Badge>
                </div>

                {/* Activation Form */}
                <form onSubmit={handleActivateCard} className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-4">
                  <div className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FF6B00] dark:text-[#FF8A33]" />
                    <span>Activate &amp; Bind a Blank NFC Card / Stand with PIN</span>
                  </div>

                  {activationMsg && (
                    <div className={`p-3 rounded-xl text-xs ${
                      activationMsg.type === 'success' 
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300' 
                        : 'bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300'
                    }`}>
                      {activationMsg.text}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Unique Card Serial / UID</label>
                      <input
                        type="text"
                        placeholder="e.g. HTC-BLANK-1001"
                        value={cardUidInput}
                        onChange={(e) => setCardUidInput(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono uppercase placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                      />
                      <p className="text-[10px] text-slate-500">Printed on the back of card or blister packaging</p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">4-Digit Security PIN</label>
                      <input
                        type="password"
                        maxLength={4}
                        placeholder="7732"
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs font-mono placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                      />
                      <p className="text-[10px] text-slate-500">Provided in scratch-off security seal</p>
                    </div>
                  </div>

                  <Button type="submit" variant="default" size="sm" className="font-bold">
                    <span>Activate &amp; Link Card to /{activeProfile.slug}</span>
                  </Button>
                </form>

                {/* NFC Tools App Payload Box */}
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-700/80 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5 text-[#FF6B00]" />
                      <span>NFC Tools Mobile App — Quick Write NDEF Payload</span>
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
                    https://hightechenterprise.xyz/{activeProfile.card_uid || activeProfile.slug}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Open NFC Tools &gt; Write &gt; Add record &gt; URL &gt; Paste your NFC Card UID URL (or profile slug URL) and tap against the physical NFC chip.
                  </p>
                </div>

                {/* Client's Bound NFC Hardware & 3-Year Free Hosting List */}
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span>My Linked NFC Hardware ({cards.length})</span>
                        <Badge variant="outline" className="text-[10px] font-mono">3 Years Free Hosting</Badge>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Manage your bound NFC cards, download each card&apos;s unique Dynamic QR, check 3-year hosting expiry, or pause a lost card instantly.
                      </p>
                    </div>

                    {isAdminUser(currentUser) && (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => onNavigate('admin')}
                        className="text-xs font-bold h-8 shrink-0"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                        <span>Mint Batches &amp; Print QR Sheets in /admin</span>
                      </Button>
                    )}
                  </div>

                  {batchStatusMsg && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                      <span>{batchStatusMsg}</span>
                    </div>
                  )}

                  {cards.length === 0 ? (
                    <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-white/15 text-center space-y-2">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        No NFC cards bound to your account yet
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Enter your Card UID &amp; 4-digit PIN in the activation box above, or scan the QR on your NFC box (<code className="font-mono">/setup</code>).
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {cards.map((c) => {
                        const dynamicUrl = nfcService.getDynamicCardUrl(c.card_uid);
                        const cardQr = cardQrMap[c.card_uid];
                        const hosting = getCardHostingInfo(c);
                        const boundProfile = c.assigned_profile_id
                          ? profiles.find((p) => p.id === c.assigned_profile_id)
                          : undefined;

                        return (
                          <div
                            key={c.id}
                            className="p-4 rounded-2xl bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs hover:border-slate-300 dark:hover:border-white/20 transition-colors"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <button
                                type="button"
                                onClick={() => setPreviewQrCard(c)}
                                title={`Inspect unique Dynamic QR for ${c.card_uid}`}
                                className="w-14 h-14 rounded-xl bg-white p-1 border border-slate-200 shadow-xs shrink-0 hover:scale-105 transition-transform cursor-pointer relative group"
                              >
                                {cardQr ? (
                                  <img src={cardQr} alt={`Dynamic QR ${c.card_uid}`} className="w-full h-full object-contain" />
                                ) : (
                                  <QrIcon className="w-full h-full p-2 text-slate-400" />
                                )}
                                <span className="absolute inset-0 rounded-xl bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                  <Maximize2 className="w-4 h-4 text-white" />
                                </span>
                              </button>

                              <div className="min-w-0 space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">{c.card_uid}</span>
                                  <Badge variant="outline" className="text-[10px] font-mono uppercase">
                                    {c.product_type.replace('_', ' ')}
                                  </Badge>
                                  <span
                                    className={`inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                                      hosting.status === 'expired'
                                        ? 'bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300'
                                        : hosting.status === 'expiring_soon'
                                          ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                          : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                    }`}
                                  >
                                    <CalendarClock className="w-3 h-3" />
                                    Hosting: {hosting.expiresAtLabel}
                                  </span>
                                </div>
                                <div className="font-mono text-[11px] text-[#D45500] dark:text-[#FFA149] truncate flex items-center gap-1.5">
                                  <Link2 className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{dynamicUrl}</span>
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {boundProfile ? (
                                    <span>
                                      Linked to <strong className="text-slate-800 dark:text-slate-200">{boundProfile.full_name}</strong> (<code>/{boundProfile.slug}</code>)
                                    </span>
                                  ) : (
                                    <span>Unassigned</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap shrink-0">
                              <Badge
                                variant={c.status === 'active' ? 'success' : 'secondary'}
                                className={`text-[10px] font-mono ${c.status === 'suspended' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300' : ''}`}
                              >
                                {c.status.toUpperCase()}
                              </Badge>

                              <button
                                type="button"
                                onClick={() => handleCopyCardDynamicUrl(c.card_uid)}
                                className="px-2.5 py-1 rounded-lg bg-white dark:bg-white/[0.05] hover:bg-slate-100 dark:hover:bg-white/[0.1] border border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-200 text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                {copiedCardQrUid === c.card_uid ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                                <span>{copiedCardQrUid === c.card_uid ? 'Copied' : 'Copy QR URL'}</span>
                              </button>

                              {cardQr && (
                                <a
                                  href={cardQr}
                                  download={`${c.card_uid}-dynamic-qr.png`}
                                  className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-white/10 hover:bg-slate-800 dark:hover:bg-white/20 text-white text-[10px] font-semibold inline-flex items-center gap-1"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>QR PNG</span>
                                </a>
                              )}

                              <button
                                type="button"
                                onClick={() => {
                                  setPreassignCardUid(c.card_uid);
                                  setPreassignProfileId(c.assigned_profile_id || profiles[0]?.id || activeProfile.id);
                                  setPreassignModalOpen(true);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#FF6B00]/10 hover:bg-[#FF6B00]/20 border border-[#FF6B00]/40 text-[#D45500] dark:text-[#FFA149] text-[10px] font-bold transition-colors cursor-pointer"
                              >
                                Switch Profile
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleSuspendOwnCard(c)}
                                className={`px-2.5 py-1 rounded-lg border text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                                  c.status === 'suspended'
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                                }`}
                              >
                                <Ban className="w-3 h-3" />
                                <span>{c.status === 'suspended' ? 'Reactivate' : 'Pause Lost'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleUnbindCard(c.card_uid, c.assigned_user_id)}
                                title="Release card"
                                className="px-2 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-600 dark:text-red-400 text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Unlink className="w-3 h-3" />
                                <span>Unbind</span>
                              </button>

                              <a
                                href={`/${c.card_uid}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 font-mono hover:underline"
                              >
                                <span>Test Tap</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {/* TAB 4: QR Stand Studio (Per-NFC Hardware Dynamic QR & Profile Slug QR) */}
          {activeTab === 'qr' && (
            <div className="space-y-8 max-w-5xl mx-auto">
              <div className="max-w-2xl mx-auto">
                <Card glow className="p-6 sm:p-8 text-center space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                      Dynamic QR Code &amp; Laser Engraving Studio
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Generate a unique dynamic QR bound to any specific NFC hardware unit (<code className="font-mono">/HTC-UID</code>) or your direct profile slug (<code className="font-mono">/{activeProfile.slug}</code>).
                    </p>
                  </div>

                  {/* Mode Switcher & NFC Unit Selector */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-3 text-left">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setQrTargetMode('card')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          qrTargetMode === 'card'
                            ? 'bg-[#FF6B00] text-white border-[#FF6B00] shadow-sm'
                            : 'bg-white dark:bg-white/[0.04] border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Unique NFC Hardware QR
                      </button>
                      <button
                        type="button"
                        onClick={() => setQrTargetMode('profile')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          qrTargetMode === 'profile'
                            ? 'bg-[#FF6B00] text-white border-[#FF6B00] shadow-sm'
                            : 'bg-white dark:bg-white/[0.04] border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Direct Profile Slug QR
                      </button>
                    </div>

                    {qrTargetMode === 'card' && (
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          Select NFC Card / Hardware Unit ({cards.length} units)
                        </label>
                        <select
                          value={selectedQrCardUid}
                          onChange={(e) => setSelectedQrCardUid(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111726] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:border-[#FF6B00] cursor-pointer"
                        >
                          {cards.map((c) => {
                            const prof = c.assigned_profile_id ? profiles.find(p => p.id === c.assigned_profile_id) : undefined;
                            return (
                              <option
                                key={c.id}
                                value={c.card_uid}
                                className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white"
                              >
                                {c.card_uid} ({c.product_type}) — {prof ? `Bound: ${prof.full_name}` : 'Unclaimed Dynamic Slot'}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    )}
                  </div>

                  {qrCodeUrl && (
                    <div className="p-4 bg-white rounded-3xl mx-auto w-fit border border-slate-200 shadow-xl">
                      <img src={qrCodeUrl} alt="Dynamic NFC QR Stand" className="w-60 h-60 mx-auto" />
                    </div>
                  )}

                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-xs font-mono text-slate-800 dark:text-slate-300 break-all">
                    Dynamic QR Destination:{' '}
                    <span className="text-[#D45500] dark:text-[#FFA149] font-bold">
                      {qrTargetMode === 'card' && selectedQrCardUid
                        ? nfcService.getDynamicCardUrl(selectedQrCardUid)
                        : `https://hightechenterprise.xyz/${activeProfile.slug}`}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <a
                      href={qrCodeUrl}
                      download={
                        qrTargetMode === 'card' && selectedQrCardUid
                          ? `${selectedQrCardUid}-dynamic-qr.png`
                          : `${activeProfile.slug}-qr-stand.png`
                      }
                      className="py-3 px-6 rounded-xl bg-[#FF6B00] hover:bg-[#e65f00] text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-lg shadow-[#FF6B00]/25"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Dynamic QR PNG</span>
                    </a>
                    <Button
                      variant="outline"
                      className="border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200"
                      onClick={() => {
                        if (qrTargetMode === 'card' && selectedQrCardUid) {
                          handleCopyCardDynamicUrl(selectedQrCardUid);
                        } else {
                          handleCopyPublicUrl();
                        }
                      }}
                    >
                      <span>
                        {(qrTargetMode === 'card' ? copiedCardQrUid === selectedQrCardUid : copiedLink)
                          ? 'Copied URL!'
                          : 'Copy Dynamic URL'}
                      </span>
                    </Button>
                  </div>
                </Card>
              </div>

              {/* All NFC Hardware Unique Dynamic QR Matrix */}
              <Card glow className="p-6 sm:p-8 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/10">
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                      All NFC Hardware Units — Unique Dynamic QR Matrix
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Each physical card/stand/ring receives its own scannable vector QR mapped to its hardware serial.
                    </p>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-mono w-fit">
                    {cards.length} Unique Dynamic QRs Ready
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {cards.map((c) => {
                    const cardQr = cardQrMap[c.card_uid];
                    const prof = c.assigned_profile_id ? profiles.find(p => p.id === c.assigned_profile_id) : undefined;
                    return (
                      <div
                        key={c.id}
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 flex flex-col items-center text-center gap-3"
                      >
                        <div className="w-full flex items-center justify-between">
                          <span className="font-mono font-bold text-xs text-slate-900 dark:text-white">{c.card_uid}</span>
                          <Badge variant={c.status === 'active' ? 'success' : 'secondary'} className="text-[9px] font-mono">
                            {c.status.toUpperCase()}
                          </Badge>
                        </div>

                        <div className="p-2.5 bg-white rounded-2xl border border-slate-200 shadow-sm">
                          {cardQr ? (
                            <img src={cardQr} alt={`QR ${c.card_uid}`} className="w-32 h-32" />
                          ) : (
                            <div className="w-32 h-32 flex items-center justify-center text-slate-400">
                              <QrIcon className="w-10 h-10" />
                            </div>
                          )}
                        </div>

                        <div className="space-y-0.5 w-full">
                          <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {prof ? `${prof.full_name} (/${prof.slug})` : 'Unclaimed NFC Hardware'}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 truncate">
                            hightechenterprise.xyz/{c.card_uid}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full">
                          {cardQr && (
                            <a
                              href={cardQr}
                              download={`${c.card_uid}-dynamic-qr.png`}
                              className="flex-1 py-1.5 px-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#FF8A33] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1"
                            >
                              <Download className="w-3 h-3" />
                              <span>PNG</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopyCardDynamicUrl(c.card_uid)}
                            className="flex-1 py-1.5 px-2.5 rounded-xl bg-white dark:bg-white/[0.05] border border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            {copiedCardQrUid === c.card_uid ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedCardQrUid === c.card_uid ? 'Copied' : 'URL'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          )}

          {/* TAB 5: Tap Analytics (Powered by Recharts & Supabase 'analytics' table) */}
          {activeTab === 'analytics' && (
            <div className="space-y-6 max-w-5xl">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono text-slate-600 dark:text-slate-400 uppercase tracking-wider">Live Antenna &amp; Scan Telemetry</span>
                  <p className="text-[11px] text-slate-500">Real-time tap frequency logged to Supabase analytics table</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSimulateTap}
                  className="text-xs border-[#FF6B00]/40 text-[#D45500] dark:text-[#FFA149] hover:bg-[#FF6B00]/10 font-bold"
                >
                  <Zap className={`w-3.5 h-3.5 mr-1 ${isSimulatingTap ? 'animate-bounce text-amber-500' : ''}`} />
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
              <Card glow className="p-6 sm:p-8 space-y-4 bg-white/95 dark:bg-[#090D18]/90 border border-slate-200 dark:border-white/10 rounded-3xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                    Live Scan &amp; Tap Event Feed
                  </h3>
                  <Badge variant="outline" className="text-[10px] font-mono border-slate-300 dark:border-white/10 text-emerald-600 dark:text-emerald-400">
                    REALTIME STREAM
                  </Badge>
                </div>
                <div className="space-y-2">
                  {nfcService.getScanHistory(activeProfile.id).map((entry) => (
                    <div
                      key={entry.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-between text-xs font-mono"
                    >
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-slate-700 dark:text-slate-300">{entry.referrer}</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-black/80 backdrop-blur-md">
          <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#090D18] border border-slate-200 dark:border-white/15 p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FF6B00] dark:text-[#FF8A33]" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                  Create Dynamic Profile
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProfileSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Hardware / Profile Type</label>
                <select
                  value={newProfType}
                  onChange={(e) => setNewProfType(e.target.value as NfcProductType)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111726] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#FF6B00] cursor-pointer"
                >
                  <option value="business_card" className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white">NFC Business Card (Executive vCard)</option>
                  <option value="google_review" className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white">NFC Google Review Stand (Counter Display)</option>
                  <option value="social_share" className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white">NFC Social Share Card (Creator Hub)</option>
                  <option value="smart_ring" className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white">NFC Smart Ring &amp; Tags (Wearable)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name / Brand Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Avi Mistry or Urban Beast Cafe"
                  value={newProfName}
                  onChange={(e) => setNewProfName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Designation</label>
                  <input
                    type="text"
                    placeholder="e.g. Lead Architect"
                    value={newProfDesignation}
                    onChange={(e) => setNewProfDesignation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Company</label>
                  <input
                    type="text"
                    placeholder="e.g. High-Tech Enterprise"
                    value={newProfCompany}
                    onChange={(e) => setNewProfCompany(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Custom URL Slug (optional)</label>
                <div className="flex items-center rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 px-3 py-1.5 text-xs">
                  <span className="text-slate-500 font-mono">/</span>
                  <input
                    type="text"
                    placeholder="my-custom-name"
                    value={newProfSlug}
                    onChange={(e) => setNewProfSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                    className="w-full bg-transparent text-slate-900 dark:text-white font-mono focus:outline-none ml-1"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Phone Number (vCard &amp; WhatsApp)</label>
                <input
                  type="text"
                  placeholder="+880 1996-921149"
                  value={newProfPhone}
                  onChange={(e) => setNewProfPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreateModal(false)}
                  className="border-slate-300 dark:border-white/10 text-xs text-slate-700 dark:text-slate-200"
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
                  <span>Create &amp; Launch Profile</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1-Click Factory Pre-Assignment / Reassignment Modal */}
      {preassignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-white/15 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FF6B00] dark:text-[#FF8A33]" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                  Bind NFC Card &amp; Dynamic QR to Profile
                </h3>
              </div>
              <Badge variant="amber" className="text-[10px] font-mono">
                {preassignCardUid}
              </Badge>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              Link NFC card <strong className="text-[#D45500] dark:text-amber-300 font-mono">{preassignCardUid}</strong> and its unique Dynamic QR to any profile. Both NFC taps and QR scans will resolve to this profile live.
            </p>

            {preassignSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                <Check className="w-4 h-4 inline mr-1" />
                <span>{preassignSuccess}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Target Client Profile:</label>
              <select
                value={preassignProfileId}
                onChange={(e) => setPreassignProfileId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#111726] border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white text-xs focus:outline-none focus:border-[#FF6B00] cursor-pointer"
              >
                {profiles.map(p => (
                  <option key={p.id} value={p.id} className="bg-white text-slate-900 dark:bg-[#111726] dark:text-white">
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
                className="border-slate-300 dark:border-white/10 text-xs text-slate-700 dark:text-slate-200"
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
                <span>Confirm Dynamic Binding</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Per-Card Unique Dynamic QR Inspector Modal */}
      {previewQrCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#0B101D] border border-slate-200 dark:border-white/15 p-6 space-y-5 shadow-2xl text-center">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="text-left">
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                  {previewQrCard.card_uid}
                </h3>
                <p className="text-[11px] font-mono text-slate-500 uppercase">
                  {previewQrCard.product_type.replace('_', ' ')} • PIN {previewQrCard.activation_pin}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewQrCard(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cardQrMap[previewQrCard.card_uid] && (
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-lg w-fit mx-auto">
                <img
                  src={cardQrMap[previewQrCard.card_uid]}
                  alt={`Unique Dynamic QR for ${previewQrCard.card_uid}`}
                  className="w-52 h-52"
                />
              </div>
            )}

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 font-mono text-xs text-[#D45500] dark:text-[#FFA149] break-all">
              {nfcService.getDynamicCardUrl(previewQrCard.card_uid)}
            </div>

            <div className="flex gap-2">
              {cardQrMap[previewQrCard.card_uid] && (
                <a
                  href={cardQrMap[previewQrCard.card_uid]}
                  download={`${previewQrCard.card_uid}-dynamic-qr.png`}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#FF6B00] hover:bg-[#FF8A33] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PNG</span>
                </a>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleCopyCardDynamicUrl(previewQrCard.card_uid)}
                className="flex-1 border-slate-300 dark:border-white/10 text-xs text-slate-800 dark:text-slate-200"
              >
                {copiedCardQrUid === previewQrCard.card_uid ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                <span>{copiedCardQrUid === previewQrCard.card_uid ? 'Copied' : 'Copy URL'}</span>
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
