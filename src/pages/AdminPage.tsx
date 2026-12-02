import React, { useEffect, useMemo, useState } from 'react';
import { PageId } from '../types';
import { NfcCard, NfcProductType, NfcProfile, NfcUser } from '../types/nfc';
import {
  getCardHostingInfo,
  isAdminUser,
  isSuperAdminUser,
  isSupabaseConfigured,
  nfcService,
  PRIMARY_ADMIN_EMAIL,
  PRIMARY_ADMIN_NAME,
  SUPABASE_NFC_SCHEMA_SQL,
  supabaseHealth,
} from '../services/nfcService';
import {
  downloadBatchTransparentPngZip,
  downloadDataUrl,
  generateStyledQrDataUrl,
  QrBgStyle,
  QrColorStyle,
} from '../utils/qrExport';
import { Button } from '../components/ui/button';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Printer,
  BookOpen,
  Database,
  Plus,
  Search,
  Check,
  Copy,
  Download,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  ArrowRightLeft,
  Unlink,
  Ban,
  CheckCircle2,
  Clock,
  ExternalLink,
  QrCode,
  X,
  LogOut,
  ChevronDown,
  ChevronUp,
  UserPlus,
  Smartphone,
  Sparkles,
  FileSpreadsheet,
  KeyRound,
  AlertTriangle,
  CalendarClock,
  Eye,
  EyeOff,
  Crown,
  Lock,
  Layers,
} from 'lucide-react';

interface AdminPageProps {
  currentUser: NfcUser | null;
  onNavigate: (page: PageId) => void;
  onLogout: () => void;
  onAdminInitialized?: (user: NfcUser) => void;
}

type AdminSection = 'overview' | 'users' | 'inventory' | 'print' | 'guide' | 'supabase';

const PRODUCT_LABELS: Record<NfcProductType, string> = {
  business_card: 'Business Card',
  google_review: 'Review Stand',
  social_share: 'Social Share',
  smart_ring: 'Smart Ring',
};

function generateTempPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$';
  let pwd = '';
  for (let i = 0; i < 10; i++) {
    pwd += chars[Math.floor(Math.random() * chars.length)];
  }
  return pwd;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  currentUser,
  onNavigate,
  onLogout,
  onAdminInitialized,
}) => {
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [users, setUsers] = useState<NfcUser[]>([]);
  const [profiles, setProfiles] = useState<NfcProfile[]>([]);
  const [cards, setCards] = useState<NfcCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cardQrMap, setCardQrMap] = useState<Record<string, string>>({});
  const [cardWhiteQrMap, setCardWhiteQrMap] = useState<Record<string, string>>({});

  // Signed-out Admin gate state (live Supabase shows Sign In only; local preview allows 1-time bootstrap)
  const [initEmail, setInitEmail] = useState(() => (isSupabaseConfigured ? '' : PRIMARY_ADMIN_EMAIL));
  const [initName, setInitName] = useState(() => (isSupabaseConfigured ? '' : PRIMARY_ADMIN_NAME));
  const [initPassword, setInitPassword] = useState('');
  const [showInitPassword, setShowInitPassword] = useState(false);
  const [initError, setInitError] = useState('');
  const [initInfo, setInitInfo] = useState('');
  const [initBusy, setInitBusy] = useState(false);
  const [adminGateTab, setAdminGateTab] = useState<'create' | 'signin'>(() =>
    isSupabaseConfigured ? 'signin' : 'create'
  );
  const [missingTables, setMissingTables] = useState<string[]>([]);

  // Toast / status banner
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'admin' | 'user'>('all');
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);

  const [cardSearch, setCardSearch] = useState('');
  const [cardStatusFilter, setCardStatusFilter] = useState<'all' | 'unactivated' | 'active' | 'suspended' | 'expiring'>('all');
  const [cardTypeFilter, setCardTypeFilter] = useState<'all' | NfcProductType>('all');

  // Print sheet options
  const [printStatusFilter, setPrintStatusFilter] = useState<'unactivated' | 'all' | 'active'>('unactivated');
  const [printBatchFilter, setPrintBatchFilter] = useState<string>('all');
  const [printColumns, setPrintColumns] = useState<2 | 3>(3);
  const [showPrintPins, setShowPrintPins] = useState(true);
  const [printQrColor, setPrintQrColor] = useState<QrColorStyle>('black');
  const [printTransparentPreview, setPrintTransparentPreview] = useState(false);
  const [isExportingQrZip, setIsExportingQrZip] = useState(false);
  const [downloadingCardKey, setDownloadingCardKey] = useState<string | null>(null);

  // Modals
  const [mintModalOpen, setMintModalOpen] = useState(false);
  const [mintType, setMintType] = useState<NfcProductType>('business_card');
  const [mintCount, setMintCount] = useState(6);
  const [mintBatchLabel, setMintBatchLabel] = useState(
    `BATCH-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`
  );
  const [isMinting, setIsMinting] = useState(false);

  const [addUserModalOpen, setAddUserModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState(() => generateTempPassword());
  const [newUserRole, setNewUserRole] = useState<'user' | 'admin'>('user');
  const [newUserDesignation, setNewUserDesignation] = useState('');
  const [newUserCompany, setNewUserCompany] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserCardUid, setNewUserCardUid] = useState('');
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [onboardingKit, setOnboardingKit] = useState<{
    fullName: string;
    email: string;
    password: string;
    role: 'user' | 'admin';
    slug: string;
    cardUid?: string;
    pin?: string;
    needsEmailConfirm?: boolean;
  } | null>(null);
  const [copiedKit, setCopiedKit] = useState(false);

  // Transfer / Assign Modal
  const [transferCardTarget, setTransferCardTarget] = useState<NfcCard | null>(null);
  const [transferUserId, setTransferUserId] = useState('');
  const [transferProfileId, setTransferProfileId] = useState('');

  // Suspend Modal
  const [suspendCardTarget, setSuspendCardTarget] = useState<NfcCard | null>(null);
  const [suspendReason, setSuspendReason] = useState('Reported lost by cardholder');

  // Unbind Inline Confirm Modal
  const [unbindCardTarget, setUnbindCardTarget] = useState<NfcCard | null>(null);

  // QR Preview Modal
  const [qrPreviewCard, setQrPreviewCard] = useState<NfcCard | null>(null);
  const [modalQrColor, setModalQrColor] = useState<QrColorStyle>('black');
  const [modalQrBg, setModalQrBg] = useState<QrBgStyle>('transparent');
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedUid, setCopiedUid] = useState<string | null>(null);

  const showBanner = (type: 'success' | 'error' | 'info', text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 5500);
  };

  const loadAll = async () => {
    setIsLoading(true);
    try {
      const [u, p, c] = await Promise.all([
        nfcService.getUsers(),
        nfcService.getProfiles(),
        nfcService.getCards(),
      ]);
      setUsers(u);
      setProfiles(p);
      setCards(c);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    if (isSupabaseConfigured) {
      supabaseHealth.checkTables().then((s) => setMissingTables(s.missingTables));
    }
    const onUpdate = () => {
      loadAll();
    };
    window.addEventListener('htc_nfc_update', onUpdate);
    return () => window.removeEventListener('htc_nfc_update', onUpdate);
  }, []);

  // Build unique Dynamic QR transparent preview URLs (both Black & White) for every NFC card
  useEffect(() => {
    let cancelled = false;
    async function buildQrs() {
      const entries = await Promise.all(
        cards.map(async (c) => {
          const existingBlack = cardQrMap[c.card_uid];
          const existingWhite = cardWhiteQrMap[c.card_uid];
          if (existingBlack && existingWhite) {
            return [c.card_uid, existingBlack, existingWhite] as const;
          }
          try {
            const dynamicUrl = nfcService.getDynamicCardUrl(c.card_uid);
            const [blackUrl, whiteUrl] = await Promise.all([
              existingBlack
                ? Promise.resolve(existingBlack)
                : generateStyledQrDataUrl(dynamicUrl, {
                    colorStyle: 'black',
                    bgStyle: 'transparent',
                    width: 320,
                    margin: 2,
                  }),
              existingWhite
                ? Promise.resolve(existingWhite)
                : generateStyledQrDataUrl(dynamicUrl, {
                    colorStyle: 'white',
                    bgStyle: 'transparent',
                    width: 320,
                    margin: 2,
                  }),
            ]);
            return [c.card_uid, blackUrl, whiteUrl] as const;
          } catch {
            return [c.card_uid, '', ''] as const;
          }
        })
      );
      if (!cancelled) {
        const nextBlack: Record<string, string> = {};
        const nextWhite: Record<string, string> = {};
        entries.forEach(([uid, blackUrl, whiteUrl]) => {
          if (blackUrl) nextBlack[uid] = blackUrl;
          if (whiteUrl) nextWhite[uid] = whiteUrl;
        });
        setCardQrMap(nextBlack);
        setCardWhiteQrMap(nextWhite);
      }
    }
    if (cards.length > 0) buildQrs();
    return () => {
      cancelled = true;
    };
  }, [cards]);

  // Derived metrics & lookup maps
  const userMap = useMemo(() => {
    const m = new Map<string, NfcUser>();
    users.forEach((u) => m.set(u.id, u));
    return m;
  }, [users]);

  const profileMap = useMemo(() => {
    const m = new Map<string, NfcProfile>();
    profiles.forEach((p) => m.set(p.id, p));
    return m;
  }, [profiles]);

  const unactivatedCards = useMemo(() => cards.filter((c) => c.status === 'unactivated'), [cards]);

  const stats = useMemo(() => {
    const activeCards = cards.filter((c) => c.status === 'active').length;
    const blankCards = unactivatedCards.length;
    const suspendedCards = cards.filter((c) => c.status === 'suspended').length;
    const expiringOrExpired = cards.filter((c) => {
      const h = getCardHostingInfo(c);
      return h.status === 'expiring_soon' || h.status === 'expired';
    }).length;
    const totalScans = profiles.reduce((acc, p) => acc + (p.total_scans || 0), 0);
    return {
      totalUsers: users.length,
      totalProfiles: profiles.length,
      totalCards: cards.length,
      activeCards,
      blankCards,
      suspendedCards,
      expiringOrExpired,
      totalScans,
    };
  }, [users, profiles, cards, unactivatedCards]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userRoleFilter === 'admin' && !isAdminUser(u)) return false;
      if (userRoleFilter === 'user' && isAdminUser(u)) return false;
      if (!q) return true;
      return (
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q)
      );
    });
  }, [users, userSearch, userRoleFilter]);

  const filteredCards = useMemo(() => {
    const q = cardSearch.trim().toLowerCase();
    return cards.filter((c) => {
      if (cardTypeFilter !== 'all' && c.product_type !== cardTypeFilter) return false;
      if (cardStatusFilter === 'expiring') {
        const h = getCardHostingInfo(c);
        if (h.status !== 'expiring_soon' && h.status !== 'expired') return false;
      } else if (cardStatusFilter !== 'all' && c.status !== cardStatusFilter) {
        return false;
      }
      if (!q) return true;
      const owner = c.assigned_user_id ? userMap.get(c.assigned_user_id) : undefined;
      const prof = c.assigned_profile_id ? profileMap.get(c.assigned_profile_id) : undefined;
      return (
        c.card_uid.toLowerCase().includes(q) ||
        (c.batch_label || '').toLowerCase().includes(q) ||
        (owner?.full_name || '').toLowerCase().includes(q) ||
        (owner?.email || '').toLowerCase().includes(q) ||
        (prof?.slug || '').toLowerCase().includes(q)
      );
    });
  }, [cards, cardSearch, cardStatusFilter, cardTypeFilter, userMap, profileMap]);

  const batchLabels = useMemo(() => {
    const set = new Set<string>();
    cards.forEach((c) => {
      if (c.batch_label) set.add(c.batch_label);
    });
    return Array.from(set);
  }, [cards]);

  const printableCards = useMemo(() => {
    return cards.filter((c) => {
      if (printStatusFilter !== 'all' && c.status !== printStatusFilter) return false;
      if (printBatchFilter !== 'all' && c.batch_label !== printBatchFilter) return false;
      return true;
    });
  }, [cards, printStatusFilter, printBatchFilter]);

  // ---------- Handlers ----------

  const handleMintBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsMinting(true);
    try {
      const minted = await nfcService.generateBatchCards(mintCount, mintType, mintBatchLabel);
      setMintModalOpen(false);
      await loadAll();
      showBanner(
        'success',
        `Minted ${minted.length} blank ${PRODUCT_LABELS[mintType]} unit(s) with unique Dynamic QRs & PINs in ${mintBatchLabel}.`
      );
      setActiveSection('inventory');
    } catch (err: any) {
      showBanner('error', err?.message || 'Failed to mint batch.');
    } finally {
      setIsMinting(false);
    }
  };

  const openAddUserModal = (initialRole: 'user' | 'admin' = 'user') => {
    const safeRole: 'user' | 'admin' =
      initialRole === 'admin' && isSuperAdminUser(currentUser) ? 'admin' : 'user';
    setOnboardingKit(null);
    setNewUserRole(safeRole);
    setNewUserPassword(generateTempPassword());
    setAddUserModalOpen(true);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingUser(true);
    try {
      const requestedRole: 'user' | 'admin' =
        newUserRole === 'admin' && isSuperAdminUser(currentUser) ? 'admin' : 'user';
      const res = await nfcService.createUserByAdmin({
        fullName: newUserName,
        email: newUserEmail,
        password: newUserPassword,
        role: requestedRole,
        designation: newUserDesignation,
        companyName: newUserCompany,
        phone: newUserPhone,
        preassignCardUid: newUserCardUid || undefined,
      });

      if (!res.success || !res.user || !res.profile) {
        showBanner('error', res.message);
        return;
      }

      setOnboardingKit({
        fullName: res.user.full_name,
        email: res.user.email,
        password: newUserPassword,
        role: requestedRole,
        slug: res.profile.slug,
        cardUid: res.card?.card_uid,
        pin: res.card?.activation_pin,
        needsEmailConfirm: res.needsEmailConfirm,
      });

      setNewUserName('');
      setNewUserEmail('');
      setNewUserPassword(generateTempPassword());
      setNewUserDesignation('');
      setNewUserCompany('');
      setNewUserPhone('');
      setNewUserCardUid('');
      await loadAll();
      showBanner('success', res.message);
    } finally {
      setIsCreatingUser(false);
    }
  };

  const handleCopyOnboardingKit = () => {
    if (!onboardingKit) return;
    const isAdminKit = onboardingKit.role === 'admin';
    const lines = [
      `Welcome to High-Tech Enterprise Smart NFC, ${onboardingKit.fullName}!`,
      ``,
      `Account Role: ${isAdminKit ? 'Administrator (/admin + /dashboard)' : 'Client Member (/dashboard)'}`,
      `Portal Login: https://hightechenterprise.xyz/login`,
      `Email: ${onboardingKit.email}`,
      `Temporary Password: ${onboardingKit.password}`,
      `Live Profile URL: https://hightechenterprise.xyz/${onboardingKit.slug}`,
      ...(onboardingKit.cardUid
        ? [
            `Assigned NFC Card UID: ${onboardingKit.cardUid}`,
            `Dynamic Card URL: https://hightechenterprise.xyz/${onboardingKit.cardUid}`,
            `3-Year Free Cloud Hosting: ACTIVE`,
          ]
        : isAdminKit
          ? [`Admin Console URL: https://hightechenterprise.xyz/admin`]
          : [`Setup / Bind Card URL: https://hightechenterprise.xyz/setup`]),
    ].join('\n');
    navigator.clipboard.writeText(lines);
    setCopiedKit(true);
    setTimeout(() => setCopiedKit(false), 2500);
  };

  const openTransferModal = (card: NfcCard) => {
    setTransferCardTarget(card);
    const initialUid = card.assigned_user_id || users[0]?.id || '';
    setTransferUserId(initialUid);
    const matchingProfs = profiles.filter((p) => p.user_id === initialUid);
    setTransferProfileId(card.assigned_profile_id || matchingProfs[0]?.id || '');
  };

  const handleConfirmTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferCardTarget || !transferUserId || !transferProfileId) return;
    const res = await nfcService.transferCard(transferCardTarget.card_uid, transferUserId, transferProfileId);
    setTransferCardTarget(null);
    showBanner(res.success ? 'success' : 'error', res.message);
    await loadAll();
  };

  const handleConfirmSuspend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suspendCardTarget) return;
    const res = await nfcService.setCardSuspended(suspendCardTarget.card_uid, true, suspendReason);
    setSuspendCardTarget(null);
    showBanner(res.success ? 'info' : 'error', res.message);
    await loadAll();
  };

  const handleReactivateCard = async (cardUid: string) => {
    const res = await nfcService.setCardSuspended(cardUid, false);
    showBanner(res.success ? 'success' : 'error', res.message);
    await loadAll();
  };

  const handleConfirmUnbind = async () => {
    if (!unbindCardTarget) return;
    const res = await nfcService.unbindCard(unbindCardTarget.card_uid, currentUser?.id);
    setUnbindCardTarget(null);
    showBanner(res.success ? 'info' : 'error', res.message);
    await loadAll();
  };

  const handleExtendHosting = async (cardUid: string) => {
    const res = await nfcService.extendHosting3Years(cardUid);
    showBanner(res.success ? 'success' : 'error', res.message);
    await loadAll();
  };

  const handleRoleToggle = async (u: NfcUser) => {
    if (!isSuperAdminUser(currentUser)) {
      showBanner('error', 'Only Super Admin (Avi Mistry) can promote or demote Admin roles.');
      return;
    }
    if (isSuperAdminUser(u)) {
      showBanner('error', 'Super Admin (Avi Mistry) is permanently protected and cannot be changed.');
      return;
    }
    const nextRole = u.role === 'admin' ? 'user' : 'admin';
    const res = await nfcService.updateUserRole(u.id, nextRole);
    showBanner(res.success ? 'success' : 'error', res.message);
    await loadAll();
  };

  const handleDownloadCsv = (list: NfcCard[]) => {
    const csv = nfcService.buildEncoderCsv(list);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hte-nfc-encoder-batch-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showBanner('success', `Exported ${list.length} card(s) to NDEF Encoder CSV.`);
  };

  const handleDownloadSingleQrPng = async (
    card: NfcCard,
    colorStyle: QrColorStyle,
    bgStyle: QrBgStyle
  ) => {
    const key = `${card.card_uid}-${colorStyle}-${bgStyle}`;
    setDownloadingCardKey(key);
    try {
      const dataUrl = await generateStyledQrDataUrl(nfcService.getDynamicCardUrl(card.card_uid), {
        colorStyle,
        bgStyle,
        width: 1024,
        margin: 2,
      });
      const suffix = bgStyle === 'transparent' ? 'transparent' : 'solid';
      downloadDataUrl(dataUrl, `${card.card_uid}-qr-${colorStyle}-${suffix}.png`);
      showBanner(
        'success',
        `Downloaded ${card.card_uid} (${colorStyle === 'white' ? 'White' : 'Black'} QR, ${suffix} 1024px PNG).`
      );
    } catch {
      showBanner('error', `Could not generate PNG for ${card.card_uid}.`);
    } finally {
      setDownloadingCardKey(null);
    }
  };

  const handleDownloadBatchTransparentZip = async (
    list: NfcCard[],
    colorStyle: QrColorStyle
  ) => {
    if (list.length === 0) {
      showBanner('error', 'No NFC cards match the current batch filter.');
      return;
    }
    setIsExportingQrZip(true);
    try {
      const batchTag =
        printBatchFilter !== 'all'
          ? printBatchFilter.toLowerCase().replace(/[^a-z0-9-]+/g, '-')
          : printStatusFilter;
      const zipName = `hte-nfc-qr-${batchTag}-${colorStyle}-transparent-${new Date().toISOString().slice(0, 10)}.zip`;
      await downloadBatchTransparentPngZip(
        list.map((c) => ({ cardUid: c.card_uid, url: nfcService.getDynamicCardUrl(c.card_uid) })),
        colorStyle,
        zipName
      );
      showBanner(
        'success',
        `Downloaded ${list.length} separate ${colorStyle === 'white' ? 'White' : 'Black'} transparent PNG(s) in ${zipName}.`
      );
    } catch {
      showBanner('error', 'Failed to package transparent QR PNGs.');
    } finally {
      setIsExportingQrZip(false);
    }
  };

  const navigateToPublicTap = (pathSlug: string) => {
    window.history.pushState({ page: 'nfc' }, '', `/${pathSlug}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  // ---------- Role Guard & Admin Sign-In Gate ----------
  const handleInlineAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInitError('');
    setInitInfo('');
    if (!initEmail.trim() || initPassword.length < 6) {
      setInitError('Enter a valid email and a password of at least 6 characters.');
      return;
    }
    setInitBusy(true);
    try {
      const shouldCreateLocalAdmin = !isSupabaseConfigured && !nfcService.hasInitializedLocalAdmin() && adminGateTab === 'create';
      if (!shouldCreateLocalAdmin) {
        const res = await nfcService.authenticateUser(initEmail, initPassword);
        if (!res.success || !res.user) {
          setInitError(res.message);
          return;
        }
        setInitPassword('');
        onAdminInitialized?.(res.user);
        await loadAll();
        return;
      }

      const res = await nfcService.setupInitialAdmin({
        fullName: initName.trim() || PRIMARY_ADMIN_NAME,
        email: initEmail,
        password: initPassword,
      });
      if (!res.success || !res.user) {
        setInitError(res.message);
        return;
      }
      if (res.needsEmailConfirm) {
        setInitInfo(res.message);
        setAdminGateTab('signin');
        return;
      }
      setInitPassword('');
      onAdminInitialized?.(res.user);
      await loadAll();
    } catch (err: any) {
      setInitError(err?.message || 'Could not authenticate admin account.');
    } finally {
      setInitBusy(false);
    }
  };

  if (!currentUser) {
    const isLocalFirstRun = !isSupabaseConfigured && !nfcService.hasInitializedLocalAdmin();
    return (
      <div className="max-w-md mx-auto px-4 py-12 space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/30 text-[#FF6B00] flex items-center justify-center mx-auto">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            {isLocalFirstRun ? 'Initialize Super Admin (Preview)' : 'Admin Console Sign In'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {isLocalFirstRun
              ? 'Set your private Super Admin password once to unlock the local preview Admin Console.'
              : 'Sign in with an authorized Administrator or Super Admin account to access /admin.'}
          </p>
        </div>

        <form
          onSubmit={handleInlineAdminSubmit}
          className="p-6 rounded-2xl bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-4 shadow-sm"
        >
          {initError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs text-red-600 dark:text-red-300 font-medium">
              {initError}
            </div>
          )}

          {initInfo && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
              {initInfo}
            </div>
          )}

          {isLocalFirstRun && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Super Admin Name</label>
              <input
                type="text"
                value={initName}
                onChange={(e) => setInitName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Admin Email</label>
            <input
              type="email"
              value={initEmail}
              onChange={(e) => setInitEmail(e.target.value)}
              placeholder="admin@company.com"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isLocalFirstRun ? 'Set Super Admin Password' : 'Password'}{' '}
              <span className="text-slate-400 font-normal">(min 6 chars)</span>
            </label>
            <div className="relative">
              <input
                type={showInitPassword ? 'text' : 'password'}
                value={initPassword}
                onChange={(e) => setInitPassword(e.target.value)}
                placeholder="Enter your password"
                required
                minLength={6}
                autoFocus
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#FF6B00]"
              />
              <button
                type="button"
                onClick={() => setShowInitPassword((v) => !v)}
                aria-label={showInitPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                {showInitPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" variant="default" size="lg" className="w-full font-bold" disabled={initBusy}>
            {initBusy
              ? 'Authenticating...'
              : isLocalFirstRun
                ? 'Initialize Super Admin & Open Console'
                : 'Sign In to Admin Console'}
          </Button>

          <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="hover:text-[#FF6B00] font-semibold cursor-pointer"
            >
              Client Login (/login)
            </button>
            <button
              type="button"
              onClick={() => onNavigate('nfc')}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              NFC Overview
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (!isAdminUser(currentUser)) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
          Administrator Access Only
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          You are currently signed in as <strong className="text-slate-900 dark:text-white">{currentUser.email}</strong> (Customer role). Manage your personal NFC profile and bound cards inside your Client Portal.
        </p>
        <div className="flex justify-center gap-3">
          <Button variant="default" onClick={() => onNavigate('dashboard')}>
            Go to My Client Portal (/dashboard)
          </Button>
          <Button variant="outline" onClick={onLogout}>
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  const currentUserIsSuperAdmin = isSuperAdminUser(currentUser);

  const navItems: { id: AdminSection; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'users', label: 'Users & Clients', icon: <Users className="w-4 h-4" />, count: stats.totalUsers },
    { id: 'inventory', label: 'NFC Inventory', icon: <CreditCard className="w-4 h-4" />, count: stats.totalCards },
    { id: 'print', label: 'Batch Print & QR', icon: <Printer className="w-4 h-4" /> },
    { id: 'guide', label: 'Admin & User Guide', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'supabase', label: 'Supabase Sync', icon: <Database className="w-4 h-4" /> },
  ];

  const sectionTitles: Record<AdminSection, string> = {
    overview: 'Operations Overview',
    users: 'Users & Client Onboarding',
    inventory: 'NFC Hardware Inventory & Lifecycle',
    print: 'Printable Batch Sheet & Encoder CSV',
    guide: 'Admin & Customer Workflow Guide (SOP)',
    supabase: 'Supabase Database & RLS Setup',
  };

  const transferUserProfiles = profiles.filter((p) => p.user_id === transferUserId);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Persistent Left Sidebar (256px desktop, hidden on print) */}
        <aside className="print-hidden w-full lg:w-64 shrink-0 rounded-2xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 p-4 space-y-4 lg:sticky lg:top-28">
          <div className="pb-3 border-b border-slate-200 dark:border-zinc-800">
            <div className="flex items-center justify-between gap-2">
              {currentUserIsSuperAdmin ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-amber-700 dark:text-amber-300">
                  <Crown className="w-3 h-3" />
                  SUPER ADMIN
                </span>
              ) : (
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#D45500] dark:text-[#FF8A33]">
                  HTE NFC ADMIN
                </span>
              )}
              <span
                className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                  isSupabaseConfigured
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                {isSupabaseConfigured ? 'SUPABASE' : 'PREVIEW'}
              </span>
            </div>
            <p className="text-sm font-bold text-slate-900 dark:text-white mt-1.5 truncate">
              {currentUser.full_name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono">
              {currentUser.email}
            </p>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#FF6B00] text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && (
                    <span
                      className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.07] border border-slate-200 dark:border-zinc-800 flex items-center justify-between cursor-pointer"
            >
              <span>My Client Portal</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Breadcrumb & Primary Action Bar */}
          <div className="print-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-zinc-800">
            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Admin Console / <span className="text-slate-900 dark:text-white font-semibold">{sectionTitles[activeSection]}</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif] mt-0.5">
                {sectionTitles[activeSection]}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {currentUserIsSuperAdmin && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openAddUserModal('admin')}
                  className="whitespace-nowrap shrink-0 text-xs font-bold border-amber-400/60 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/20"
                >
                  <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-amber-600 dark:text-amber-400" />
                  Add Admin
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => openAddUserModal('user')}
                className="whitespace-nowrap shrink-0 text-xs font-semibold border-slate-300 dark:border-zinc-700"
              >
                <UserPlus className="w-3.5 h-3.5 mr-1.5 text-[#FF6B00]" />
                Add Client User
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => setMintModalOpen(true)}
                className="whitespace-nowrap shrink-0 text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Mint NFC Batch
              </Button>
            </div>
          </div>

          {/* Feedback Banner */}
          {banner && (
            <div
              className={`print-hidden p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
                banner.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                  : banner.type === 'error'
                    ? 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300'
                    : 'bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30 text-blue-800 dark:text-blue-300'
              }`}
            >
              <span>{banner.text}</span>
              <button type="button" onClick={() => setBanner(null)} className="cursor-pointer opacity-70 hover:opacity-100">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ==================== SECTION 1: OVERVIEW ==================== */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              {/* Structured KPI Grid (single elevation, tabular-nums) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Client Accounts</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                    {stats.totalUsers}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono">
                    {stats.totalProfiles} live digital profiles
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Active NFC Units</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
                    {stats.activeCards}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono">
                    {stats.blankCards} blank units in stock
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Alerts (Lost / Renewals)</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-1">
                    {stats.suspendedCards + stats.expiringOrExpired}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono">
                    {stats.suspendedCards} suspended • {stats.expiringOrExpired} expiring/expired
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Network Taps</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-[#FF6B00] mt-1">
                    {stats.totalScans.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono">
                    NFC + Unique Dynamic QRs
                  </div>
                </div>
              </div>

              {/* Actionable 3-Year Hosting Attention List */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <CalendarClock className="w-4 h-4 text-[#FF6B00]" />
                      3-Year Hosting Status Monitor
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setCardStatusFilter('expiring');
                        setActiveSection('inventory');
                      }}
                      className="text-xs font-semibold text-[#FF6B00] hover:underline cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>

                  <div className="divide-y divide-slate-200 dark:divide-zinc-800">
                    {cards
                      .filter((c) => c.status === 'active')
                      .slice(0, 5)
                      .map((c) => {
                        const hosting = getCardHostingInfo(c);
                        const owner = c.assigned_user_id ? userMap.get(c.assigned_user_id) : undefined;
                        return (
                          <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                                {c.card_uid}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {owner?.full_name || 'Unassigned'} • Expires {hosting.expiresAtLabel}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`text-[11px] font-mono tabular-nums font-semibold px-2 py-0.5 rounded ${
                                  hosting.status === 'expired'
                                    ? 'bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300'
                                    : hosting.status === 'expiring_soon'
                                      ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                      : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                }`}
                              >
                                {hosting.status === 'expired'
                                  ? 'Expired'
                                  : `${hosting.daysRemaining}d left`}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleExtendHosting(c.card_uid)}
                                className="text-[11px] font-semibold px-2 py-1 rounded border border-slate-200 dark:border-zinc-700 hover:border-[#FF6B00] text-slate-700 dark:text-slate-300 cursor-pointer"
                              >
                                +3 Yrs
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    {cards.filter((c) => c.status === 'active').length === 0 && (
                      <div className="py-6 text-center text-xs text-slate-500">
                        No active cards yet. Mint a batch or assign a blank card to a client.
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Operations Launchpad */}
                <div className="rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 p-5 space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#FF6B00]" />
                    Daily Admin Operations
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setMintModalOpen(true)}
                      className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 hover:border-[#FF6B00] text-left space-y-1 transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white">1. Mint Blank Batch</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Generate UIDs, PINs & unique Dynamic QRs for new cards.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSection('print')}
                      className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 hover:border-[#FF6B00] text-left space-y-1 transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white">2. Print QR Sheet / CSV</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Print A4 Dynamic QR slips and export NDEF encoder CSV.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setOnboardingKit(null);
                        setAddUserModalOpen(true);
                      }}
                      className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 hover:border-[#FF6B00] text-left space-y-1 transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white">3. Onboard New Client</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Create user account, auto-profile & pre-bind an NFC card.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSection('guide')}
                      className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 hover:border-[#FF6B00] text-left space-y-1 transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white">4. Full Workflow SOP</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Step-by-step Admin + Customer landing playbook & live tests.
                      </p>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SECTION 2: USERS & CLIENTS ==================== */}
          {activeSection === 'users' && (
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search clients by name, email, or phone..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['all', 'user', 'admin'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setUserRoleFilter(r)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                        userRoleFilter === r
                          ? 'bg-[#FF6B00] border-[#FF6B00] text-white'
                          : 'bg-white dark:bg-[#0B0F1A] border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {r === 'all' ? 'All Roles' : r === 'admin' ? 'Admins' : 'Customers'}
                    </button>
                  ))}
                  {currentUserIsSuperAdmin && (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => openAddUserModal('admin')}
                      className="text-xs font-bold h-8"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                      + Add Admin
                    </Button>
                  )}
                </div>
              </div>

              {/* Users Data Table */}
              <div className="rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/50 text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
                        <th className="py-3 px-4">Client / Account</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4 text-right">Profiles</th>
                        <th className="py-3 px-4 text-right">Bound Cards</th>
                        <th className="py-3 px-4">Joined</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-zinc-800 text-xs">
                      {isLoading && (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-slate-500">
                            Loading accounts...
                          </td>
                        </tr>
                      )}
                      {!isLoading && filteredUsers.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-10 text-center space-y-2">
                            <p className="text-slate-500 dark:text-slate-400">No users match your search filter.</p>
                            <Button size="sm" onClick={() => openAddUserModal('user')}>
                              + Add Client User
                            </Button>
                          </td>
                        </tr>
                      )}
                      {!isLoading &&
                        filteredUsers.map((u) => {
                          const uProfiles = profiles.filter((p) => p.user_id === u.id);
                          const uCards = cards.filter((c) => c.assigned_user_id === u.id);
                          const isExpanded = expandedUserId === u.id;
                          const rowIsSuperAdmin = isSuperAdminUser(u);
                          return (
                            <React.Fragment key={u.id}>
                              <tr className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                                <td className="py-3 px-4">
                                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                                    <span>{u.full_name}</span>
                                    {rowIsSuperAdmin && (
                                      <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                    )}
                                  </div>
                                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{u.email}</div>
                                </td>
                                <td className="py-3 px-4">
                                  {rowIsSuperAdmin ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-amber-500/15 border border-amber-500/35 text-amber-700 dark:text-amber-300">
                                      <Crown className="w-3 h-3" />
                                      SUPER ADMIN
                                    </span>
                                  ) : (
                                    <span
                                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                                        u.role === 'admin'
                                          ? 'bg-orange-50 dark:bg-orange-500/15 text-[#D45500] dark:text-[#FF8A33]'
                                          : 'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-slate-300'
                                      }`}
                                    >
                                      {u.role === 'admin' ? 'ADMIN' : 'CUSTOMER'}
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                                  {uProfiles.length}
                                </td>
                                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                                  {uCards.length}
                                </td>
                                <td className="py-3 px-4 font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                                  {new Date(u.created_at).toLocaleDateString()}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    {rowIsSuperAdmin ? (
                                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded border border-amber-500/30 bg-amber-500/10 text-[10px] font-mono font-semibold text-amber-700 dark:text-amber-300">
                                        <Lock className="w-3 h-3" />
                                        Protected Owner
                                      </span>
                                    ) : currentUserIsSuperAdmin ? (
                                      <button
                                        type="button"
                                        onClick={() => handleRoleToggle(u)}
                                        className="px-2 py-1 rounded border border-slate-200 dark:border-zinc-700 hover:border-[#FF6B00] text-[11px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                                      >
                                        {u.role === 'admin' ? 'Make Customer' : 'Make Admin'}
                                      </button>
                                    ) : (
                                      <span className="text-[10px] font-mono text-slate-400 px-1.5">
                                        Super Admin only
                                      </span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => setExpandedUserId(isExpanded ? null : u.id)}
                                      className="p-1.5 rounded border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                                      title="Inspect profiles & cards"
                                    >
                                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                              {isExpanded && (
                                <tr className="bg-slate-50/80 dark:bg-zinc-900/40">
                                  <td colSpan={6} className="p-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div className="space-y-2">
                                        <div className="text-[11px] font-mono uppercase text-slate-500 font-bold">
                                          Digital Profiles ({uProfiles.length})
                                        </div>
                                        {uProfiles.length === 0 ? (
                                          <p className="text-xs text-slate-500">No profiles created yet.</p>
                                        ) : (
                                          uProfiles.map((p) => (
                                            <div
                                              key={p.id}
                                              className="p-2.5 rounded-lg bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-2"
                                            >
                                              <div>
                                                <div className="font-semibold text-slate-900 dark:text-white">{p.full_name}</div>
                                                <div className="font-mono text-[11px] text-slate-500">
                                                  /{p.slug} • {p.total_scans} taps
                                                </div>
                                              </div>
                                              <button
                                                type="button"
                                                onClick={() => navigateToPublicTap(p.slug)}
                                                className="text-[11px] font-semibold text-[#FF6B00] hover:underline cursor-pointer"
                                              >
                                                Open Live ↗
                                              </button>
                                            </div>
                                          ))
                                        )}
                                      </div>

                                      <div className="space-y-2">
                                        <div className="text-[11px] font-mono uppercase text-slate-500 font-bold">
                                          Assigned NFC Hardware ({uCards.length})
                                        </div>
                                        {uCards.length === 0 ? (
                                          <p className="text-xs text-slate-500">No physical cards bound yet.</p>
                                        ) : (
                                          uCards.map((c) => {
                                            const h = getCardHostingInfo(c);
                                            return (
                                              <div
                                                key={c.id}
                                                className="p-2.5 rounded-lg bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-2"
                                              >
                                                <div>
                                                  <div className="font-mono font-bold text-slate-900 dark:text-white">
                                                    {c.card_uid}
                                                  </div>
                                                  <div className="text-[11px] text-slate-500 font-mono">
                                                    Status: {c.status} • Hosting until {h.expiresAtLabel}
                                                  </div>
                                                </div>
                                                <button
                                                  type="button"
                                                  onClick={() => openTransferModal(c)}
                                                  className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:text-[#FF6B00] cursor-pointer"
                                                >
                                                  Reassign
                                                </button>
                                              </div>
                                            );
                                          })
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SECTION 3: NFC INVENTORY & LIFECYCLE ==================== */}
          {activeSection === 'inventory' && (
            <div className="space-y-4">
              {/* Filter Toolbar */}
              <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={cardSearch}
                    onChange={(e) => setCardSearch(e.target.value)}
                    placeholder="Search by Card UID, batch label, owner, or slug..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'unactivated', label: 'Blank Stock' },
                      { id: 'active', label: 'Active' },
                      { id: 'suspended', label: 'Suspended' },
                      { id: 'expiring', label: 'Expiring/Expired' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setCardStatusFilter(st.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                        cardStatusFilter === st.id
                          ? 'bg-[#FF6B00] border-[#FF6B00] text-white'
                          : 'bg-white dark:bg-[#0B0F1A] border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}

                  <select
                    value={cardTypeFilter}
                    onChange={(e) => setCardTypeFilter(e.target.value as 'all' | NfcProductType)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#111726] border border-slate-200 dark:border-zinc-700 text-slate-900 dark:text-white cursor-pointer"
                  >
                    <option value="all">All Hardware Types</option>
                    <option value="business_card">Business Card</option>
                    <option value="google_review">Review Stand</option>
                    <option value="social_share">Social Share</option>
                    <option value="smart_ring">Smart Ring</option>
                  </select>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadCsv(filteredCards)}
                    className="text-xs border-slate-300 dark:border-zinc-700"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                    CSV
                  </Button>
                </div>
              </div>

              {/* Inventory Table */}
              <div className="rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/50 text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
                        <th className="py-3 px-4">Dynamic QR &amp; Card UID</th>
                        <th className="py-3 px-4">PIN</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Assigned Owner / Profile</th>
                        <th className="py-3 px-4">3-Year Free Hosting</th>
                        <th className="py-3 px-4 text-right">Lifecycle Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-zinc-800 text-xs">
                      {filteredCards.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-10 text-center space-y-2">
                            <p className="text-slate-500">No NFC units match this filter.</p>
                            <Button size="sm" onClick={() => setMintModalOpen(true)}>
                              + Mint New Batch
                            </Button>
                          </td>
                        </tr>
                      )}

                      {filteredCards.map((card) => {
                        const owner = card.assigned_user_id ? userMap.get(card.assigned_user_id) : undefined;
                        const prof = card.assigned_profile_id ? profileMap.get(card.assigned_profile_id) : undefined;
                        const hosting = getCardHostingInfo(card);
                        const qrUrl = cardQrMap[card.card_uid];

                        return (
                          <tr key={card.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                            {/* QR + UID */}
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => setQrPreviewCard(card)}
                                  className="w-10 h-10 rounded-lg bg-white border border-slate-200 p-0.5 shrink-0 hover:border-[#FF6B00] cursor-pointer flex items-center justify-center"
                                  title="Inspect & download unique Dynamic QR"
                                >
                                  {qrUrl ? (
                                    <img src={qrUrl} alt={card.card_uid} className="w-full h-full object-contain" />
                                  ) : (
                                    <QrCode className="w-5 h-5 text-slate-400" />
                                  )}
                                </button>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                                      {card.card_uid}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard.writeText(nfcService.getDynamicCardUrl(card.card_uid));
                                        setCopiedUid(card.card_uid);
                                        setTimeout(() => setCopiedUid(null), 1800);
                                      }}
                                      className="text-slate-400 hover:text-[#FF6B00] cursor-pointer"
                                      title="Copy Dynamic NDEF URL"
                                    >
                                      {copiedUid === card.card_uid ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  </div>
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                    {PRODUCT_LABELS[card.product_type]} {card.batch_label ? `• ${card.batch_label}` : ''}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* PIN */}
                            <td className="py-3 px-4 font-mono tabular-nums font-bold text-slate-700 dark:text-slate-200">
                              {card.activation_pin}
                            </td>

                            {/* Status */}
                            <td className="py-3 px-4">
                              {card.status === 'active' && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-[10px] font-bold">
                                  <CheckCircle2 className="w-3 h-3" /> ACTIVE
                                </span>
                              )}
                              {card.status === 'unactivated' && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-[10px] font-bold">
                                  <Clock className="w-3 h-3" /> BLANK
                                </span>
                              )}
                              {card.status === 'suspended' && (
                                <div className="space-y-0.5">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 font-mono text-[10px] font-bold">
                                    <Ban className="w-3 h-3" /> SUSPENDED
                                  </span>
                                  {card.suspended_reason && (
                                    <div className="text-[10px] text-red-600 dark:text-red-400 max-w-[150px] truncate">
                                      {card.suspended_reason}
                                    </div>
                                  )}
                                </div>
                              )}
                            </td>

                            {/* Owner & Profile */}
                            <td className="py-3 px-4">
                              {owner ? (
                                <div>
                                  <div className="font-semibold text-slate-900 dark:text-white">{owner.full_name}</div>
                                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                    {prof ? `/${prof.slug}` : 'No profile'}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-slate-400 italic">Unassigned Stock</span>
                              )}
                            </td>

                            {/* 3-Year Hosting */}
                            <td className="py-3 px-4">
                              <div className="font-mono tabular-nums text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                                {hosting.expiresAtLabel}
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                {hosting.status === 'expired' && (
                                  <span className="text-[10px] font-mono text-red-600 dark:text-red-400 font-bold">
                                    Expired
                                  </span>
                                )}
                                {hosting.status === 'expiring_soon' && (
                                  <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold">
                                    {hosting.daysRemaining}d left
                                  </span>
                                )}
                                {hosting.status === 'active' && (
                                  <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                                    {hosting.daysRemaining}d remaining
                                  </span>
                                )}
                                {card.status !== 'unactivated' && (
                                  <button
                                    type="button"
                                    onClick={() => handleExtendHosting(card.card_uid)}
                                    className="text-[10px] font-semibold text-[#FF6B00] hover:underline cursor-pointer"
                                  >
                                    +3 Yrs
                                  </button>
                                )}
                              </div>
                            </td>

                            {/* Controls */}
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center justify-end gap-1 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => navigateToPublicTap(card.card_uid)}
                                  className="px-2 py-1 rounded border border-slate-200 dark:border-zinc-700 hover:border-[#FF6B00] text-[11px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                                  title="Simulate physical phone tap"
                                >
                                  Tap ↗
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openTransferModal(card)}
                                  className="px-2 py-1 rounded border border-slate-200 dark:border-zinc-700 hover:border-[#FF6B00] text-[11px] font-semibold text-slate-700 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                                  title="Assign or transfer card to user/profile"
                                >
                                  <ArrowRightLeft className="w-3 h-3" />
                                  {card.status === 'unactivated' ? 'Assign' : 'Transfer'}
                                </button>
                                {card.status === 'suspended' ? (
                                  <button
                                    type="button"
                                    onClick={() => handleReactivateCard(card.card_uid)}
                                    className="px-2 py-1 rounded border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold cursor-pointer"
                                  >
                                    Reactivate
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSuspendCardTarget(card);
                                      setSuspendReason('Reported lost by cardholder');
                                    }}
                                    className="px-2 py-1 rounded border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 dark:text-red-400 text-[11px] font-semibold cursor-pointer"
                                    title="Suspend lost card immediately"
                                  >
                                    Suspend
                                  </button>
                                )}
                                {card.status !== 'unactivated' && (
                                  <button
                                    type="button"
                                    onClick={() => setUnbindCardTarget(card)}
                                    className="p-1.5 rounded border border-slate-200 dark:border-zinc-700 hover:border-amber-500 text-slate-500 hover:text-amber-600 cursor-pointer"
                                    title="Unbind & reset to blank stock"
                                  >
                                    <Unlink className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SECTION 4: PRINTABLE BATCH & QR SHEET ==================== */}
          {activeSection === 'print' && (
            <div className="space-y-5">
              {/* Controls bar (hidden on actual print) */}
              <div className="print-hidden p-4 rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={printStatusFilter}
                      onChange={(e) => setPrintStatusFilter(e.target.value as 'unactivated' | 'all' | 'active')}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#111726] border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-white cursor-pointer"
                    >
                      <option value="unactivated">Blank Stock Only ({unactivatedCards.length})</option>
                      <option value="all">All NFC Units ({cards.length})</option>
                      <option value="active">Active Units Only ({stats.activeCards})</option>
                    </select>

                    <select
                      value={printBatchFilter}
                      onChange={(e) => setPrintBatchFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#111726] border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-white cursor-pointer"
                    >
                      <option value="all">All Batches</option>
                      {batchLabels.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>

                    <select
                      value={printColumns}
                      onChange={(e) => setPrintColumns(Number(e.target.value) as 2 | 3)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#111726] border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-white cursor-pointer"
                    >
                      <option value={3}>3 Columns (9-up A4)</option>
                      <option value={2}>2 Columns (6-up Large)</option>
                    </select>

                    {/* Black / White QR Mode Selector */}
                    <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700">
                      <button
                        type="button"
                        onClick={() => setPrintQrColor('black')}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                          printQrColor === 'black'
                            ? 'bg-white text-slate-950 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-xs bg-slate-950 border border-slate-400 inline-block" />
                        Black QR
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrintQrColor('white')}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                          printQrColor === 'white'
                            ? 'bg-slate-950 text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-xs bg-white border border-slate-400 inline-block" />
                        White QR
                      </button>
                    </div>

                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 px-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showPrintPins}
                        onChange={(e) => setShowPrintPins(e.target.checked)}
                        className="accent-[#FF6B00]"
                      />
                      Show PIN
                    </label>

                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 px-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={printTransparentPreview}
                        onChange={(e) => setPrintTransparentPreview(e.target.checked)}
                        className="accent-[#FF6B00]"
                      />
                      Transparent Preview
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isExportingQrZip || printableCards.length === 0}
                      onClick={() => handleDownloadBatchTransparentZip(printableCards, printQrColor)}
                      className="text-xs font-bold border-slate-300 dark:border-zinc-700"
                      title="Download every card in this batch as its own separate 1024px transparent PNG inside a ZIP archive"
                    >
                      <Layers className="w-3.5 h-3.5 mr-1.5 text-[#FF6B00]" />
                      {isExportingQrZip
                        ? 'Packaging PNGs...'
                        : `All ${printQrColor === 'white' ? 'White' : 'Black'} Transparent PNGs (.zip)`}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadCsv(printableCards)}
                      className="text-xs border-slate-300 dark:border-zinc-700"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                      Encoder CSV ({printableCards.length})
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => window.print()}
                      className="text-xs font-bold"
                    >
                      <Printer className="w-3.5 h-3.5 mr-1.5" />
                      Print Sheet ({printableCards.length})
                    </Button>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-zinc-800/80">
                  <span>
                    Switch between <strong className="text-slate-800 dark:text-slate-200">Black QR</strong> (light cards/paper) and <strong className="text-slate-800 dark:text-slate-200">White QR</strong> (black metal/PVC cards). Every unit below also has direct <strong className="text-slate-800 dark:text-slate-200">1024px Transparent PNG</strong> downloads.
                  </span>
                  <span className="font-mono text-[10px] uppercase">
                    Mode: {printQrColor === 'white' ? 'WHITE QR (#FFFFFF)' : 'BLACK QR (#000000)'}
                  </span>
                </div>
              </div>

              {/* Printable A4 / Letter Grid */}
              <div
                className={`print-sheet-container p-6 rounded-xl border transition-colors ${
                  printQrColor === 'white'
                    ? 'print-sheet-dark bg-[#090D16] border-zinc-800 text-white'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <div
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b ${
                    printQrColor === 'white' ? 'border-zinc-800' : 'border-slate-200'
                  }`}
                >
                  <div>
                    <h2
                      className={`text-base font-bold font-['Outfit',sans-serif] ${
                        printQrColor === 'white' ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      High-Tech Enterprise — NFC Production &amp; Unique Dynamic QR Sheet ({printQrColor === 'white' ? 'White QR' : 'Black QR'})
                    </h2>
                    <p
                      className={`text-[11px] font-mono ${
                        printQrColor === 'white' ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      Generated {new Date().toLocaleDateString()} • Units: {printableCards.length} • 3-Year Free Cloud Hosting Included
                    </p>
                  </div>
                  <div
                    className={`sm:text-right font-mono text-[11px] ${
                      printQrColor === 'white' ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    <div>Box Setup QR: hightechenterprise.xyz/setup</div>
                    <div>NDEF Pattern: hightechenterprise.xyz/&lt;CARD_UID&gt;</div>
                  </div>
                </div>

                {printableCards.length === 0 ? (
                  <div
                    className={`py-12 text-center text-sm ${
                      printQrColor === 'white' ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    No cards match this filter. Adjust the filter above or mint a new batch.
                  </div>
                ) : (
                  <div className={`grid gap-4 ${printColumns === 3 ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'}`}>
                    {printableCards.map((card) => {
                      const activeQrSrc =
                        printQrColor === 'white' ? cardWhiteQrMap[card.card_uid] : cardQrMap[card.card_uid];
                      const isWhiteMode = printQrColor === 'white';
                      const qrBoxBgClass = printTransparentPreview
                        ? isWhiteMode
                          ? 'qr-transparent-checker-dark border-zinc-700'
                          : 'qr-transparent-checker-light border-slate-300'
                        : isWhiteMode
                          ? 'bg-black border-zinc-700'
                          : 'bg-white border-slate-200';
                      const blackKey = `${card.card_uid}-black-transparent`;
                      const whiteKey = `${card.card_uid}-white-transparent`;

                      return (
                        <div
                          key={card.id}
                          className={`print-card-avoid-break p-4 rounded-xl border border-dashed flex flex-col items-center text-center gap-2 ${
                            isWhiteMode
                              ? 'border-zinc-700 bg-[#0D1322] text-white'
                              : 'border-slate-300 bg-white text-slate-900'
                          }`}
                        >
                          <div
                            className={`w-full flex items-center justify-between text-[10px] font-mono uppercase ${
                              isWhiteMode ? 'text-slate-400' : 'text-slate-500'
                            }`}
                          >
                            <span>{PRODUCT_LABELS[card.product_type]}</span>
                            <span>{card.batch_label || 'STANDARD'}</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setModalQrColor(printQrColor);
                              setModalQrBg('transparent');
                              setQrPreviewCard(card);
                            }}
                            title="Inspect & download high-res QR PNG"
                            className={`w-36 h-36 rounded-lg border p-1.5 flex items-center justify-center cursor-pointer transition-transform hover:scale-[1.02] ${qrBoxBgClass}`}
                          >
                            {activeQrSrc ? (
                              <img
                                src={activeQrSrc}
                                alt={`QR ${card.card_uid} (${printQrColor})`}
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <span className="text-xs text-slate-400">Generating...</span>
                            )}
                          </button>

                          <div
                            className={`font-mono text-sm font-black tracking-wider ${
                              isWhiteMode ? 'text-white' : 'text-slate-900'
                            }`}
                          >
                            {card.card_uid}
                          </div>

                          {showPrintPins && (
                            <div
                              className={`px-2.5 py-0.5 rounded border font-mono text-xs font-bold ${
                                isWhiteMode
                                  ? 'bg-zinc-900 border-zinc-700 text-slate-100'
                                  : 'bg-slate-100 border-slate-200 text-slate-800'
                              }`}
                            >
                              PIN: {card.activation_pin}
                            </div>
                          )}

                          <div
                            className={`text-[10px] font-mono break-all ${
                              isWhiteMode ? 'text-slate-400' : 'text-slate-500'
                            }`}
                          >
                            {nfcService.getDynamicCardUrl(card.card_uid)}
                          </div>

                          {/* Individual Transparent PNG Downloads (hidden when printing sheet) */}
                          <div
                            className={`print-hidden w-full pt-2 mt-1 border-t grid grid-cols-2 gap-1.5 ${
                              isWhiteMode ? 'border-zinc-800' : 'border-slate-200'
                            }`}
                          >
                            <button
                              type="button"
                              disabled={downloadingCardKey === blackKey}
                              onClick={() => handleDownloadSingleQrPng(card, 'black', 'transparent')}
                              className={`py-1.5 px-2 rounded-lg border text-[10px] font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                                isWhiteMode
                                  ? 'bg-white text-slate-950 border-white hover:bg-slate-200'
                                  : 'bg-slate-950 text-white border-slate-950 hover:bg-slate-800'
                              }`}
                              title="Download 1024x1024 Transparent Black QR PNG"
                            >
                              <Download className="w-3 h-3" />
                              <span>{downloadingCardKey === blackKey ? 'Saving...' : 'Black PNG'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={downloadingCardKey === whiteKey}
                              onClick={() => handleDownloadSingleQrPng(card, 'white', 'transparent')}
                              className={`py-1.5 px-2 rounded-lg border text-[10px] font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                                isWhiteMode
                                  ? 'bg-zinc-900 text-white border-zinc-600 hover:border-[#FF6B00]'
                                  : 'bg-white text-slate-900 border-slate-300 hover:border-[#FF6B00]'
                              }`}
                              title="Download 1024x1024 Transparent White QR PNG"
                            >
                              <Download className="w-3 h-3" />
                              <span>{downloadingCardKey === whiteKey ? 'Saving...' : 'White PNG'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== SECTION 5: ADMIN & CUSTOMER WORKFLOW GUIDE (SOP) ==================== */}
          {activeSection === 'guide' && (
            <div className="space-y-6">
              {/* Track A: Admin Playbook */}
              <div className="rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-zinc-800">
                  <div>
                    <span className="text-[11px] font-mono font-bold uppercase text-[#D45500] dark:text-[#FF8A33]">
                      PART 1 — ADMIN OPERATIONS PLAYBOOK
                    </span>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                      What Admins Do: From Factory Blank Chip to Active Customer
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                      <span className="w-6 h-6 rounded-lg bg-[#FF6B00] text-white font-mono text-xs flex items-center justify-center">
                        1
                      </span>
                      Mint Blank NFC Hardware Batch
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      Click <strong>Mint NFC Batch</strong>, select the product form factor (Business Card, Review Stand, Social Share, Smart Ring), choose quantity, and name the batch. Every unit automatically receives a unique <strong>Card UID</strong> (e.g. <code className="font-mono">HTC-CARD-4821</code>), a random <strong>4-digit PIN</strong>, and its own permanent <strong>Dynamic QR URL</strong>.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                      <span className="w-6 h-6 rounded-lg bg-[#FF6B00] text-white font-mono text-xs flex items-center justify-center">
                        2
                      </span>
                      Encode NFC Chips &amp; Print Dynamic QRs
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      Open <strong>Batch Print &amp; QR</strong>. Click <strong>Export Encoder CSV</strong> and write each card&apos;s <code className="font-mono">ndef_dynamic_url</code> (<code className="font-mono">https://hightechenterprise.xyz/HTC-CARD-XXXX</code>) onto the NTAG215 chip using NFC Tools. Click <strong>Print Sheet</strong> to engrave or attach each card&apos;s unique QR + PIN slip.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                      <span className="w-6 h-6 rounded-lg bg-[#FF6B00] text-white font-mono text-xs flex items-center justify-center">
                        3
                      </span>
                      Add New Users (2 Ways to Fulfill)
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      <strong>Option A (White-Glove):</strong> Click <strong>Add Client User</strong>, enter their name, email &amp; optional blank Card UID. The system creates their account, default digital profile, activates their <strong>3-Year Free Hosting</strong>, and gives you a 1-click <strong>Copy Onboarding Kit</strong> to send via WhatsApp.<br />
                      <strong>Option B (Self-Service Box):</strong> Ship any blank card with the Universal Box QR pointing to <code className="font-mono">/setup</code>.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                      <span className="w-6 h-6 rounded-lg bg-[#FF6B00] text-white font-mono text-xs flex items-center justify-center">
                        4
                      </span>
                      Lost Cards, Transfers &amp; 3-Year Renewals
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      In <strong>NFC Inventory</strong>: click <strong>Suspend</strong> if a client loses their card (instantly hides their phone/email on tap); click <strong>Transfer</strong> to reassign a card to another employee without re-encoding; click <strong>Unbind</strong> to reset to blank stock; click <strong>+3 Yrs</strong> to extend hosting after 3 years.
                    </p>
                  </div>
                </div>
              </div>

              {/* Track B: Customer Experience Playbook */}
              <div className="rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 p-6 space-y-5">
                <div className="pb-3 border-b border-slate-200 dark:border-zinc-800">
                  <span className="text-[11px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400">
                    PART 2 — CUSTOMER LANDING &amp; TAP JOURNEY
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                    What Customers &amp; Prospects Experience When They Land
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                        LANDING A • UNIVERSAL BOX QR (/setup)
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        Customer scans the QR on their card box → creates an account (Step 1) → builds their live digital profile with photo &amp; live phone preview (Step 2) → enters their Card UID &amp; binds in 1 click (Step 3) → 3-Year Free Hosting activates and their unique Dynamic QR is ready.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onNavigate('setup')}
                      className="w-fit text-xs border-slate-300 dark:border-zinc-700"
                    >
                      <Smartphone className="w-3.5 h-3.5 mr-1.5 text-[#FF6B00]" />
                      Test /setup Onboarding Flow
                    </Button>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                        LANDING B • TAPPING A BLANK CARD (/HTC-BLANK-1001)
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        If a customer taps their new blank card directly before setup, the page automatically recognizes the UID. If signed in, they bind in 1 click; if signed out, buttons carry <code className="font-mono">?claim=UID</code> straight into <code className="font-mono">/setup</code> or <code className="font-mono">/login</code>.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigateToPublicTap(unactivatedCards[0]?.card_uid || 'HTC-BLANK-1001')}
                      className="w-fit text-xs border-slate-300 dark:border-zinc-700"
                    >
                      <QrCode className="w-3.5 h-3.5 mr-1.5 text-[#FF6B00]" />
                      Test Blank Card Tap ({unactivatedCards[0]?.card_uid || 'HTC-BLANK-1001'})
                    </Button>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        LANDING C • PROSPECT TAPS ACTIVE CARD (/HTC-CARD-9901)
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        Opens the mobile digital card in under a second with zero app downloads. Visitors tap <strong>Save Contact (.vcf)</strong>, start WhatsApp chat, open social links, and every tap logs automatically into the owner&apos;s analytics.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigateToPublicTap('HTC-CARD-9901')}
                      className="w-fit text-xs border-slate-300 dark:border-zinc-700"
                    >
                      <ExternalLink className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                      Test Live Active Tap (/HTC-CARD-9901)
                    </Button>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                        LANDING D • RETURNING CLIENT PORTAL (/dashboard)
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        Customers sign in at <code className="font-mono">/login</code> and land on a clean <code className="font-mono">/dashboard</code> showing ONLY their own profiles, bound cards, 3-year hosting countdown, avatar upload, lost-card pause button, and tap analytics.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onNavigate('dashboard')}
                      className="w-fit text-xs border-slate-300 dark:border-zinc-700"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 mr-1.5 text-[#FF6B00]" />
                      Open Client Portal (/dashboard)
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SECTION 6: SUPABASE DATABASE & RLS SETUP ==================== */}
          {activeSection === 'supabase' && (
            <div className="space-y-5">
              {isSupabaseConfigured && missingTables.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Database Tables Pending Setup</div>
                    <p className="text-[11px] mt-0.5">
                      Missing table(s): <span className="font-mono font-semibold">{missingTables.join(', ')}</span>. Copy the SQL script below and run it once in Supabase SQL Editor.
                    </p>
                  </div>
                </div>
              )}

              <div className="p-5 rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  {isSupabaseConfigured ? (
                    <ShieldCheck className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {isSupabaseConfigured
                        ? 'Connected to Live Supabase Postgres & Auth'
                        : 'Running in Local Preview Fallback Mode (Supabase Keys Pending)'}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {isSupabaseConfigured
                        ? 'All users, profiles, NFC cards, 3-year hosting dates, and scan analytics synchronize across all devices.'
                        : 'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment secrets and run the SQL script below once in Supabase SQL Editor to enable real multi-device NFC resolution.'}
                    </p>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadAll}
                  className="shrink-0 text-xs border-slate-300 dark:border-zinc-700"
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                  Refresh Sync
                </Button>
              </div>

              {/* 3-Step Supabase Checklist */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 space-y-1.5">
                  <div className="font-mono text-[11px] font-bold text-[#FF6B00]">STEP 1 • RUN SQL SCHEMA</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Copy the SQL below and paste it into <strong>Supabase Dashboard → SQL Editor → New Query → Run</strong>. It creates <code className="font-mono">users</code>, <code className="font-mono">profiles</code>, <code className="font-mono">nfc_cards</code>, <code className="font-mono">analytics</code>, RLS policies, and the <code className="font-mono">avatars</code> bucket.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 space-y-1.5">
                  <div className="font-mono text-[11px] font-bold text-[#FF6B00]">STEP 2 • ADD PUBLIC KEYS</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Add <code className="font-mono">VITE_SUPABASE_URL</code> and <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in your hosting / Cloudflare Pages / AI Studio environment variables. Never expose your <code className="font-mono">service_role</code> key in the browser.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 space-y-1.5">
                  <div className="font-mono text-[11px] font-bold text-[#FF6B00]">STEP 3 • SUPER ADMIN &amp; TEAM ADMINS</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    <strong>Avi Mistry</strong> is automatically assigned <code className="font-mono">super_admin</code>. Additional administrators can only be added or promoted by the Super Admin inside <code className="font-mono">/admin → Users &amp; Clients → + Add Admin</code>.
                  </p>
                </div>
              </div>

              {/* Copyable Production SQL + RLS Script */}
              <div className="rounded-xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-slate-50 dark:bg-zinc-900/50">
                  <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                    supabase-nfc-production-schema.sql
                  </span>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(SUPABASE_NFC_SCHEMA_SQL);
                      setCopiedSql(true);
                      setTimeout(() => setCopiedSql(false), 2500);
                    }}
                    className="text-xs"
                  >
                    {copiedSql ? (
                      <>
                        <Check className="w-3.5 h-3.5 mr-1.5" /> Copied SQL Script
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 mr-1.5" /> Copy Complete SQL &amp; RLS
                      </>
                    )}
                  </Button>
                </div>
                <pre className="p-4 text-[11px] font-mono text-slate-700 dark:text-slate-300 overflow-x-auto max-h-96 leading-relaxed">
                  {SUPABASE_NFC_SCHEMA_SQL}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ==================== MODAL: MINT NFC BATCH ==================== */}
      {mintModalOpen && (
        <div
          className="print-hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setMintModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                Mint Blank NFC Hardware Batch
              </h3>
              <button type="button" onClick={() => setMintModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleMintBatch} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Hardware Form Factor</label>
                <select
                  value={mintType}
                  onChange={(e) => setMintType(e.target.value as NfcProductType)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#111726] border border-slate-300 dark:border-zinc-700 text-sm text-slate-900 dark:text-white"
                >
                  <option value="business_card">NFC Business Card (HTC-CARD-XXXX)</option>
                  <option value="google_review">Google Review Stand (HTC-STAND-XXXX)</option>
                  <option value="social_share">Social Share Card (HTC-SHARE-XXXX)</option>
                  <option value="smart_ring">NFC Smart Ring / Tag (HTC-RING-XXXX)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Quantity (1–100)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={mintCount}
                    onChange={(e) => setMintCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-zinc-700 text-sm font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Batch Label</label>
                  <input
                    type="text"
                    value={mintBatchLabel}
                    onChange={(e) => setMintBatchLabel(e.target.value)}
                    placeholder="BATCH-2026-11"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-zinc-700 text-sm font-mono text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Each minted unit automatically receives a unique Card UID, random 4-digit PIN, and unique Dynamic QR URL ready for printing and NDEF encoding.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setMintModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="default" size="sm" disabled={isMinting}>
                  {isMinting ? 'Minting...' : `Mint ${mintCount} Unit(s)`}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ADD CLIENT USER ==================== */}
      {addUserModalOpen && (
        <div
          className="print-hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAddUserModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {newUserRole === 'admin' && !onboardingKit && (
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-600 dark:text-amber-300">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                )}
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                  {onboardingKit
                    ? onboardingKit.role === 'admin'
                      ? 'Administrator Created — Credentials Kit'
                      : 'Client Account Created — Onboarding Kit'
                    : newUserRole === 'admin'
                      ? 'Add New Administrator'
                      : 'Add New Client User'}
                </h3>
              </div>
              <button type="button" onClick={() => setAddUserModalOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {onboardingKit ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    {onboardingKit.role === 'admin'
                      ? 'Administrator Account & Digital Profile Ready!'
                      : 'Account & Digital Profile Ready!'}
                  </div>
                  {onboardingKit.needsEmailConfirm && (
                    <p className="text-[11px]">
                      Note: Supabase sent a confirmation email to {onboardingKit.email}. Remind them to confirm their email or disable Confirm Email in Supabase Auth settings for instant sign-in.
                    </p>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 font-mono text-xs space-y-1.5 text-slate-800 dark:text-slate-200">
                  <div><strong>Name:</strong> {onboardingKit.fullName}</div>
                  <div><strong>Role:</strong> {onboardingKit.role === 'admin' ? 'ADMINISTRATOR (/admin + /dashboard)' : 'CUSTOMER (/dashboard)'}</div>
                  <div><strong>Login URL:</strong> https://hightechenterprise.xyz/login</div>
                  <div><strong>Email:</strong> {onboardingKit.email}</div>
                  <div><strong>Temp Password:</strong> {onboardingKit.password}</div>
                  <div><strong>Live Profile:</strong> https://hightechenterprise.xyz/{onboardingKit.slug}</div>
                  {onboardingKit.cardUid && (
                    <>
                      <div><strong>Bound Card UID:</strong> {onboardingKit.cardUid}</div>
                      <div><strong>3-Yr Free Hosting:</strong> ACTIVE</div>
                    </>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <Button variant="default" size="sm" onClick={handleCopyOnboardingKit} className="flex-1">
                    {copiedKit ? <Check className="w-4 h-4 mr-1.5" /> : <Copy className="w-4 h-4 mr-1.5" />}
                    {copiedKit
                      ? 'Copied Kit for WhatsApp/Email!'
                      : onboardingKit.role === 'admin'
                        ? 'Copy Admin Credentials Kit'
                        : 'Copy Client Onboarding Kit'}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setAddUserModalOpen(false)}>
                    Done
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateUser} className="space-y-4">
                {newUserRole === 'admin' && currentUserIsSuperAdmin && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300/70 dark:border-amber-500/30 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
                    <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Super Admin Action:</strong> This account will receive <strong>Administrator</strong> access to manage clients, mint NFC batches, and transfer cards. Only Super Admin (Avi Mistry) can create or remove Admins.
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      placeholder={newUserRole === 'admin' ? 'e.g. Operations Manager' : 'e.g. Rahim Ahmed'}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-zinc-700 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      placeholder={newUserRole === 'admin' ? 'admin@company.com' : 'rahim@company.com'}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-zinc-700 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Temporary Password *</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        required
                        minLength={6}
                        value={newUserPassword}
                        onChange={(e) => setNewUserPassword(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-zinc-700 text-xs font-mono text-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setNewUserPassword(generateTempPassword())}
                        className="px-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs text-slate-600 dark:text-slate-300 hover:border-[#FF6B00] cursor-pointer"
                        title="Generate random password"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Account Role</label>
                    {currentUserIsSuperAdmin ? (
                      <select
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value as 'user' | 'admin')}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111726] border border-slate-300 dark:border-zinc-700 text-xs text-slate-900 dark:text-white"
                      >
                        <option value="user">Customer (/dashboard only)</option>
                        <option value="admin">Administrator (/admin + /dashboard)</option>
                      </select>
                    ) : (
                      <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-600 dark:text-slate-400">
                        Customer (/dashboard only)
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Designation (Optional)</label>
                    <input
                      type="text"
                      value={newUserDesignation}
                      onChange={(e) => setNewUserDesignation(e.target.value)}
                      placeholder={newUserRole === 'admin' ? 'Operations Administrator' : 'Managing Director'}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-zinc-700 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Company (Optional)</label>
                    <input
                      type="text"
                      value={newUserCompany}
                      onChange={(e) => setNewUserCompany(e.target.value)}
                      placeholder="High-Tech Enterprise"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-zinc-700 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Phone / WhatsApp</label>
                    <input
                      type="text"
                      value={newUserPhone}
                      onChange={(e) => setNewUserPhone(e.target.value)}
                      placeholder="+8801XXXXXXXXX"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-zinc-700 text-xs font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Pre-Assign Blank NFC Card (Optional)
                    </label>
                    <select
                      value={newUserCardUid}
                      onChange={(e) => setNewUserCardUid(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111726] border border-slate-300 dark:border-zinc-700 text-xs font-mono text-slate-900 dark:text-white"
                    >
                      <option value="">None (Bind later via /setup)</option>
                      {unactivatedCards.map((c) => (
                        <option key={c.id} value={c.card_uid}>
                          {c.card_uid} ({PRODUCT_LABELS[c.product_type]})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setAddUserModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="default" size="sm" disabled={isCreatingUser}>
                    {isCreatingUser
                      ? 'Provisioning...'
                      : newUserRole === 'admin'
                        ? 'Create Admin & Profile'
                        : 'Create Client & Profile'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODAL: ASSIGN / TRANSFER CARD ==================== */}
      {transferCardTarget && (
        <div
          className="print-hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setTransferCardTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                Assign / Transfer {transferCardTarget.card_uid}
              </h3>
              <button type="button" onClick={() => setTransferCardTarget(null)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmTransfer} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Target Account</label>
                <select
                  value={transferUserId}
                  onChange={(e) => {
                    const uid = e.target.value;
                    setTransferUserId(uid);
                    const matching = profiles.filter((p) => p.user_id === uid);
                    setTransferProfileId(matching[0]?.id || '');
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#111726] border border-slate-300 dark:border-zinc-700 text-xs text-slate-900 dark:text-white"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.full_name} ({u.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Target Digital Profile</label>
                {transferUserProfiles.length === 0 ? (
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    This user has no profiles yet. Select another user or create one first.
                  </p>
                ) : (
                  <select
                    value={transferProfileId}
                    onChange={(e) => setTransferProfileId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#111726] border border-slate-300 dark:border-zinc-700 text-xs text-slate-900 dark:text-white"
                  >
                    {transferUserProfiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.full_name} (/{p.slug})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                No NFC chip rewriting required — the physical card and its engraved Dynamic QR immediately resolve to the new profile.
              </p>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setTransferCardTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="default" size="sm" disabled={!transferProfileId}>
                  Confirm Assignment
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: SUSPEND LOST CARD ==================== */}
      {suspendCardTarget && (
        <div
          className="print-hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSuspendCardTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-red-600 dark:text-red-400 font-['Outfit',sans-serif]">
                Suspend Card {suspendCardTarget.card_uid}
              </h3>
              <button type="button" onClick={() => setSuspendCardTarget(null)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tapping this physical NFC card or scanning its Dynamic QR will immediately stop exposing the owner&apos;s personal details and display a Lost / Suspended protection screen instead.
            </p>
            <form onSubmit={handleConfirmSuspend} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Suspension Reason</label>
                <input
                  type="text"
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-300 dark:border-zinc-700 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setSuspendCardTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="default" size="sm" className="bg-red-600 hover:bg-red-700">
                  Suspend Card Now
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: UNBIND CONFIRMATION ==================== */}
      {unbindCardTarget && (
        <div
          className="print-hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setUnbindCardTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
              Reset {unbindCardTarget.card_uid} to Blank Stock?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              This detaches the physical card from its current user &amp; profile so it can be claimed again via <code className="font-mono">/setup</code> or assigned to another client.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setUnbindCardTarget(null)}>
                Cancel
              </Button>
              <Button variant="default" size="sm" onClick={handleConfirmUnbind}>
                Confirm Unbind
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: UNIQUE DYNAMIC QR INSPECTOR ==================== */}
      {qrPreviewCard && (
        <div
          className="print-hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setQrPreviewCard(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#0B0F1A] border border-slate-200 dark:border-zinc-800 p-6 text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#FF6B00]">{qrPreviewCard.card_uid}</span>
              <button type="button" onClick={() => setQrPreviewCard(null)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Black / White & Transparent / Solid switches */}
            <div className="grid grid-cols-2 gap-2">
              <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setModalQrColor('black')}
                  className={`flex-1 py-1.5 rounded-md text-[11px] font-bold cursor-pointer ${
                    modalQrColor === 'black'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Black QR
                </button>
                <button
                  type="button"
                  onClick={() => setModalQrColor('white')}
                  className={`flex-1 py-1.5 rounded-md text-[11px] font-bold cursor-pointer ${
                    modalQrColor === 'white'
                      ? 'bg-slate-950 text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  White QR
                </button>
              </div>
              <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setModalQrBg('transparent')}
                  className={`flex-1 py-1.5 rounded-md text-[11px] font-bold cursor-pointer ${
                    modalQrBg === 'transparent'
                      ? 'bg-[#FF6B00] text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Transparent
                </button>
                <button
                  type="button"
                  onClick={() => setModalQrBg('solid')}
                  className={`flex-1 py-1.5 rounded-md text-[11px] font-bold cursor-pointer ${
                    modalQrBg === 'solid'
                      ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Solid BG
                </button>
              </div>
            </div>

            {(modalQrColor === 'white' ? cardWhiteQrMap[qrPreviewCard.card_uid] : cardQrMap[qrPreviewCard.card_uid]) && (
              <div
                className={`p-3 rounded-xl border w-fit mx-auto ${
                  modalQrBg === 'transparent'
                    ? modalQrColor === 'white'
                      ? 'qr-transparent-checker-dark border-zinc-700'
                      : 'qr-transparent-checker-light border-slate-300'
                    : modalQrColor === 'white'
                      ? 'bg-black border-zinc-700'
                      : 'bg-white border-slate-200'
                }`}
              >
                <img
                  src={
                    modalQrColor === 'white'
                      ? cardWhiteQrMap[qrPreviewCard.card_uid]
                      : cardQrMap[qrPreviewCard.card_uid]
                  }
                  alt={qrPreviewCard.card_uid}
                  className="w-52 h-52 object-contain"
                />
              </div>
            )}

            <div className="space-y-1">
              <div className="font-mono text-xs text-slate-700 dark:text-slate-300 break-all">
                {nfcService.getDynamicCardUrl(qrPreviewCard.card_uid)}
              </div>
              <div className="font-mono text-xs text-slate-500">
                Activation PIN: <strong className="text-slate-900 dark:text-white">{qrPreviewCard.activation_pin}</strong>
              </div>
            </div>

            <div className="space-y-2">
              <Button
                variant="default"
                size="sm"
                onClick={() => handleDownloadSingleQrPng(qrPreviewCard, modalQrColor, modalQrBg)}
                className="w-full text-xs font-bold"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Download {modalQrColor === 'white' ? 'White' : 'Black'}{' '}
                {modalQrBg === 'transparent' ? 'Transparent' : 'Solid'} PNG (1024px)
              </Button>
              <Button variant="outline" size="sm" onClick={() => setQrPreviewCard(null)} className="w-full text-xs">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
