import bcrypt from 'bcryptjs';
import {
  CardHostingInfo,
  NfcCard,
  NfcProductType,
  NfcProfile,
  NfcSocialLink,
  NfcUser,
} from '../types/nfc';
import {
  INITIAL_NFC_CARDS,
  INITIAL_NFC_PROFILES,
  INITIAL_NFC_USERS,
  PRIMARY_ADMIN_EMAIL,
  PRIMARY_ADMIN_NAME,
} from '../data/nfcSeedData';
import { SHOW_URBAN_BEAST_BD } from '../data/liveDemos';
import {
  AnalyticsScanEntry,
  isAdminUser,
  isSuperAdminUser,
  isSupabaseConfigured,
  normalizeUserRoleRecord,
  SUPABASE_NFC_SCHEMA_SQL,
  supabase,
  supabaseAnalytics,
  supabaseAuth,
  supabaseCards,
  supabaseHealth,
  supabaseProfiles,
  supabaseStorage,
  supabaseUsers,
} from './supabaseClient';

export {
  supabase,
  isSupabaseConfigured,
  isAdminUser,
  isSuperAdminUser,
  normalizeUserRoleRecord,
  supabaseAuth,
  supabaseHealth,
  supabaseProfiles,
  supabaseUsers,
  supabaseCards,
  supabaseStorage,
  supabaseAnalytics,
  SUPABASE_NFC_SCHEMA_SQL,
  PRIMARY_ADMIN_EMAIL,
  PRIMARY_ADMIN_NAME,
};
export type { AnalyticsScanEntry };

// Local persistent keys (used as cache & offline preview fallback)
const PROFILES_STORAGE_KEY = 'htc_nfc_profiles_v2';
const CARDS_STORAGE_KEY = 'htc_nfc_cards_v2';
const USERS_STORAGE_KEY = 'htc_nfc_users_v2';
const CREDENTIALS_STORAGE_KEY = 'htc_nfc_local_creds_v2';
const CURRENT_USER_STORAGE_KEY = 'htc_nfc_session_user_v2';

interface LocalCredentialRecord {
  userId: string;
  email: string;
  passwordHash: string;
}

/**
 * URL safety sanitizer — prevents javascript:, data:, or vbscript: injection in links
 */
export function sanitizeExternalUrl(raw?: string, fallback = ''): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return fallback;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return fallback;
  }
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-zA-Z0-9][a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return fallback;
}

/**
 * Platform-aware social link normalizer:
 * Converts WhatsApp numbers, @handles, bare domains, or full URLs into safe external URLs
 * without silently replacing valid user inputs with a fallback homepage URL.
 */
export function normalizeSocialLinkUrl(
  platform: NfcSocialLink['platform'],
  raw?: string
): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';

  // Already a valid scheme
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) {
    return trimmed;
  }

  // WhatsApp phone number (e.g. +8801996921149, 01996921149, 880 1996-921149)
  if (platform === 'whatsapp') {
    const digitsOnly = trimmed.replace(/[^0-9]/g, '');
    if (digitsOnly.length >= 7 && /^[+\d\s\-().]+$/.test(trimmed)) {
      const intl =
        digitsOnly.length === 11 && digitsOnly.startsWith('01')
          ? `88${digitsOnly}`
          : digitsOnly;
      return `https://wa.me/${intl}`;
    }
  }

  // bKash / Nagad direct phone/merchant number
  if (platform === 'bkash' || platform === 'nagad') {
    const digitsOnly = trimmed.replace(/[^0-9]/g, '');
    if (digitsOnly.length >= 7 && /^[+\d\s\-().]+$/.test(trimmed)) {
      return `tel:${trimmed.startsWith('+') ? `+${digitsOnly}` : digitsOnly}`;
    }
  }

  // Bare domain or domain/path (e.g. instagram.com/brand, fb.me/page, wa.me/880...)
  if (/^[a-zA-Z0-9][a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(trimmed)) {
    return `https://${trimmed}`;
  }

  // Social @handle or single username token
  const cleanHandle = trimmed.replace(/^@+/, '').replace(/\s+/g, '');
  if (cleanHandle && !cleanHandle.includes('://')) {
    switch (platform) {
      case 'instagram':
        return `https://instagram.com/${cleanHandle}`;
      case 'facebook':
        return `https://facebook.com/${cleanHandle}`;
      case 'messenger':
        return `https://m.me/${cleanHandle}`;
      case 'linkedin':
        return `https://linkedin.com/in/${cleanHandle}`;
      case 'youtube':
        return `https://youtube.com/@${cleanHandle}`;
      case 'tiktok':
        return `https://tiktok.com/@${cleanHandle}`;
      case 'twitter':
        return `https://x.com/${cleanHandle}`;
      case 'threads':
        return `https://threads.net/@${cleanHandle}`;
      case 'telegram':
        return `https://t.me/${cleanHandle}`;
      case 'snapchat':
        return `https://snapchat.com/add/${cleanHandle}`;
      case 'pinterest':
        return `https://pinterest.com/${cleanHandle}`;
      case 'discord':
        return `https://discord.gg/${cleanHandle}`;
      case 'github':
        return `https://github.com/${cleanHandle}`;
      case 'behance':
        return `https://behance.net/${cleanHandle}`;
      case 'dribbble':
        return `https://dribbble.com/${cleanHandle}`;
      default:
        break;
    }
  }

  return sanitizeExternalUrl(trimmed, '');
}

/**
 * Safe card UID normalizer (alphanumeric + hyphen only)
 */
export function sanitizeCardUid(raw?: string): string {
  return (raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
}

/**
 * Adds N calendar years to an ISO timestamp (default 3 years free cloud hosting)
 */
export function addYearsIso(baseIso?: string, years = 3): string {
  const d = baseIso ? new Date(baseIso) : new Date();
  if (Number.isNaN(d.getTime())) {
    const fallback = new Date();
    fallback.setFullYear(fallback.getFullYear() + years);
    return fallback.toISOString();
  }
  d.setFullYear(d.getFullYear() + years);
  return d.toISOString();
}

/**
 * Computes 3-year free cloud hosting status, remaining days, and display labels
 */
export function getCardHostingInfo(card: NfcCard): CardHostingInfo {
  if (card.status === 'unactivated' || !card.hosting_expires_at) {
    return {
      status: 'unactivated',
      daysRemaining: null,
      activatedAtLabel: card.activated_at
        ? new Date(card.activated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
        : 'Not activated',
      expiresAtLabel: 'Starts on activation (+3 yrs)',
      percentRemaining: 100,
    };
  }

  const now = Date.now();
  const expiresMs = new Date(card.hosting_expires_at).getTime();
  const activatedMs = card.activated_at ? new Date(card.activated_at).getTime() : expiresMs - 3 * 365 * 86400000;
  const totalSpan = Math.max(1, expiresMs - activatedMs);
  const diffMs = expiresMs - now;
  const daysRemaining = Math.ceil(diffMs / 86400000);
  const percentRemaining = Math.max(0, Math.min(100, Math.round((diffMs / totalSpan) * 100)));

  const fmt = (iso?: string) =>
    iso
      ? new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
      : '—';

  if (daysRemaining <= 0) {
    return {
      status: 'expired',
      daysRemaining: 0,
      activatedAtLabel: fmt(card.activated_at),
      expiresAtLabel: fmt(card.hosting_expires_at),
      percentRemaining: 0,
    };
  }

  if (daysRemaining <= 60) {
    return {
      status: 'expiring_soon',
      daysRemaining,
      activatedAtLabel: fmt(card.activated_at),
      expiresAtLabel: fmt(card.hosting_expires_at),
      percentRemaining,
    };
  }

  return {
    status: 'active',
    daysRemaining,
    activatedAtLabel: fmt(card.activated_at),
    expiresAtLabel: fmt(card.hosting_expires_at),
    percentRemaining,
  };
}

// ---------- Local Persistent Store Helpers ----------

function loadLocalUsers(): NfcUser[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as NfcUser[];
      return parsed.map((u) => normalizeUserRoleRecord(u));
    }
  } catch (err) {
    console.warn('Failed reading localStorage users', err);
  }
  saveLocalUsers(INITIAL_NFC_USERS);
  return INITIAL_NFC_USERS;
}

function saveLocalUsers(users: NfcUser[]) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (err) {
    console.warn('Failed saving localStorage users', err);
  }
}

function loadLocalCredentials(): LocalCredentialRecord[] {
  try {
    const raw = localStorage.getItem(CREDENTIALS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function saveLocalCredentials(records: LocalCredentialRecord[]) {
  try {
    localStorage.setItem(CREDENTIALS_STORAGE_KEY, JSON.stringify(records));
  } catch {}
}

function loadLocalProfiles(): NfcProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed reading localStorage profiles', err);
  }
  saveLocalProfiles(INITIAL_NFC_PROFILES);
  return INITIAL_NFC_PROFILES;
}

function saveLocalProfiles(profiles: NfcProfile[]) {
  try {
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  } catch (err) {
    console.warn('Failed saving localStorage profiles', err);
  }
}

function loadLocalCards(): NfcCard[] {
  try {
    const raw = localStorage.getItem(CARDS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed reading localStorage cards', err);
  }
  saveLocalCards(INITIAL_NFC_CARDS);
  return INITIAL_NFC_CARDS;
}

function saveLocalCards(cards: NfcCard[]) {
  try {
    localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(cards));
  } catch (err) {
    console.warn('Failed saving localStorage cards', err);
  }
}

function notifyUpdate(detail: Record<string, unknown> = {}) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('htc_nfc_update', { detail }));
  }
}

/**
 * Unified NFC Platform Data & Auth Service
 * Uses Supabase (Auth + Postgres + RLS + Storage) when configured,
 * with a secure bcrypt-backed local preview fallback when env keys are pending.
 */
export const nfcService = {
  // ---------------- AUTH & SESSION ----------------

  getCurrentUser(): NfcUser | null {
    try {
      const raw = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
      if (raw) return normalizeUserRoleRecord(JSON.parse(raw) as NfcUser);
    } catch {}
    return null;
  },

  setCurrentUser(user: NfcUser | null) {
    const normalized = user ? normalizeUserRoleRecord(user) : null;
    try {
      if (normalized) {
        localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(normalized));
      } else {
        localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
      }
    } catch {}
    notifyUpdate({ type: 'user_changed', user: normalized });
  },

  async syncSessionFromSupabase(): Promise<NfcUser | null> {
    if (!isSupabaseConfigured) {
      return this.getCurrentUser();
    }
    const remoteUser = await supabaseAuth.getSessionUser();
    if (remoteUser) {
      this.setCurrentUser(remoteUser);
      return remoteUser;
    }
    // If Supabase is active and no remote session exists, clear stale session
    this.setCurrentUser(null);
    return null;
  },

  /**
   * Checks whether an Admin credential has been initialized in local preview mode
   * (allows zero-hardcoded-password first-run admin bootstrap).
   */
  hasInitializedLocalAdmin(): boolean {
    if (isSupabaseConfigured) return true;
    const creds = loadLocalCredentials();
    const users = loadLocalUsers();
    const adminIds = new Set(users.filter((u) => isAdminUser(u)).map((u) => u.id));
    return creds.some((c) => adminIds.has(c.userId));
  },

  /**
   * First-time Local Preview Super Admin Initialization (Locks automatically once claimed; hashes password via bcryptjs)
   */
  async setupInitialAdmin(params: {
    fullName: string;
    email: string;
    password: string;
  }): Promise<{ success: boolean; user?: NfcUser; needsEmailConfirm?: boolean; message: string }> {
    const cleanEmail = params.email.trim().toLowerCase();
    const cleanName = params.fullName.trim() || PRIMARY_ADMIN_NAME;
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, message: 'Please enter a valid admin email address.' };
    }
    if (!params.password || params.password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters long.' };
    }

    if (isSupabaseConfigured) {
      const requestedRole = cleanEmail === PRIMARY_ADMIN_EMAIL ? 'super_admin' : 'user';
      const res = await supabaseAuth.signUp(cleanEmail, params.password, cleanName, requestedRole);
      if (!res.user) {
        return { success: false, message: res.error || 'Could not create account.' };
      }
      if (!res.needsEmailConfirm) {
        this.setCurrentUser(res.user);
      }
      return {
        success: true,
        user: res.user,
        needsEmailConfirm: res.needsEmailConfirm,
        message: res.needsEmailConfirm
          ? `Account created in Supabase! Check ${cleanEmail} for the confirmation email, then Sign In.`
          : 'Account created in Supabase! Opening Console.',
      };
    }

    if (this.hasInitializedLocalAdmin()) {
      return {
        success: false,
        message: 'The primary Super Admin account is already set up. Please sign in instead.',
      };
    }

    // Local preview mode: bind credentials to seeded Super Admin 'usr-1' (Avi Mistry)
    const users = loadLocalUsers();
    let adminUser = users.find((u) => u.id === 'usr-1' || isSuperAdminUser(u));
    if (adminUser) {
      adminUser.email = cleanEmail;
      adminUser.full_name = cleanName;
      adminUser.role = 'super_admin';
    } else {
      adminUser = {
        id: `usr-admin-${Date.now()}`,
        email: cleanEmail,
        full_name: cleanName,
        role: 'super_admin',
        created_at: new Date().toISOString(),
      };
      users.unshift(adminUser);
    }
    saveLocalUsers(users);

    const passwordHash = await bcrypt.hash(params.password, 10);
    const creds = loadLocalCredentials().filter((c) => c.userId !== adminUser!.id && c.email !== cleanEmail);
    creds.push({ userId: adminUser.id, email: cleanEmail, passwordHash });
    saveLocalCredentials(creds);

    this.setCurrentUser(adminUser);
    return {
      success: true,
      user: adminUser,
      message: 'Super Admin account initialized securely. Welcome to the NFC Admin Console.',
    };
  },

  /**
   * Customer Self-Registration (/login or /setup)
   */
  async registerUser(params: {
    fullName: string;
    email: string;
    password: string;
  }): Promise<{ success: boolean; user?: NfcUser; needsEmailConfirm?: boolean; message: string }> {
    const cleanEmail = params.email.trim().toLowerCase();
    const cleanName = params.fullName.trim() || cleanEmail.split('@')[0];

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }
    if (!params.password || params.password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters long.' };
    }

    if (isSupabaseConfigured) {
      const requestedRole = cleanEmail === PRIMARY_ADMIN_EMAIL ? 'super_admin' : 'user';
      const res = await supabaseAuth.signUp(cleanEmail, params.password, cleanName, requestedRole);
      if (!res.user) {
        return { success: false, message: res.error || 'Registration failed.' };
      }
      if (!res.needsEmailConfirm) {
        this.setCurrentUser(res.user);
      }
      return {
        success: true,
        user: res.user,
        needsEmailConfirm: res.needsEmailConfirm,
        message: res.needsEmailConfirm
          ? 'Account created! Please check your email inbox to confirm your address before signing in.'
          : 'Account created and signed in.',
      };
    }

    // If Avi Mistry registers before local Super Admin is claimed, claim Super Admin automatically
    if (!this.hasInitializedLocalAdmin() && cleanEmail === PRIMARY_ADMIN_EMAIL) {
      return this.setupInitialAdmin({
        fullName: cleanName || PRIMARY_ADMIN_NAME,
        email: cleanEmail,
        password: params.password,
      });
    }

    // Local preview fallback with bcrypt password hashing
    const users = loadLocalUsers();
    const creds = loadLocalCredentials();
    if (creds.some((c) => c.email === cleanEmail) || users.some((u) => u.email === cleanEmail)) {
      return { success: false, message: 'An account with this email already exists. Please sign in instead.' };
    }

    const newUser: NfcUser = {
      id: `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      email: cleanEmail,
      full_name: cleanName,
      role: 'user',
      created_at: new Date().toISOString(),
    };
    const passwordHash = await bcrypt.hash(params.password, 10);

    users.unshift(newUser);
    creds.push({ userId: newUser.id, email: cleanEmail, passwordHash });
    saveLocalUsers(users);
    saveLocalCredentials(creds);

    this.setCurrentUser(newUser);
    return { success: true, user: newUser, message: 'Account created successfully.' };
  },

  /**
   * Real Email + Password Authentication (/login or /setup)
   */
  async authenticateUser(
    email: string,
    password: string
  ): Promise<{ success: boolean; user?: NfcUser; message: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { success: false, message: 'Please enter both your email and password.' };
    }

    if (isSupabaseConfigured) {
      const res = await supabaseAuth.signIn(cleanEmail, password);
      if (!res.user) {
        return { success: false, message: res.error || 'Invalid email or password.' };
      }
      this.setCurrentUser(res.user);
      return { success: true, user: res.user, message: 'Signed in successfully.' };
    }

    // Local preview verification via bcryptjs
    const creds = loadLocalCredentials();
    const cred = creds.find((c) => c.email === cleanEmail);
    if (!cred) {
      return {
        success: false,
        message: 'No account found for this email. Register a new account or initialize Admin first.',
      };
    }

    const matches = await bcrypt.compare(password, cred.passwordHash);
    if (!matches) {
      return { success: false, message: 'Incorrect password. Please try again.' };
    }

    const users = loadLocalUsers();
    const user = users.find((u) => u.id === cred.userId || u.email === cleanEmail);
    if (!user) {
      return { success: false, message: 'User record could not be loaded.' };
    }

    this.setCurrentUser(user);
    return { success: true, user, message: 'Signed in successfully.' };
  },

  async logout(): Promise<void> {
    if (isSupabaseConfigured) {
      await supabaseAuth.signOut();
    }
    this.setCurrentUser(null);
  },

  // ---------------- ADMIN USER MANAGEMENT ----------------

  async getUsers(): Promise<NfcUser[]> {
    if (isSupabaseConfigured) {
      const remote = await supabaseUsers.getAll();
      if (remote.length > 0) {
        saveLocalUsers(remote);
        return remote;
      }
    }
    return loadLocalUsers();
  },

  async createUserByAdmin(params: {
    fullName: string;
    email: string;
    password: string;
    role: 'user' | 'admin';
    designation?: string;
    companyName?: string;
    phone?: string;
    preassignCardUid?: string;
  }): Promise<{
    success: boolean;
    user?: NfcUser;
    profile?: NfcProfile;
    card?: NfcCard;
    needsEmailConfirm?: boolean;
    message: string;
  }> {
    const actor = this.getCurrentUser();
    if (!actor || !isAdminUser(actor)) {
      return { success: false, message: 'Unauthorized: Admin privileges required to create users.' };
    }

    // Only Super Admin (Avi Mistry) can provision new Admin accounts
    const requestedRole: 'user' | 'admin' = params.role === 'admin' ? 'admin' : 'user';
    if (requestedRole === 'admin' && !isSuperAdminUser(actor)) {
      return {
        success: false,
        message: 'Unauthorized: Only Super Admin (Avi Mistry) can add new Admin accounts.',
      };
    }

    const cleanEmail = params.email.trim().toLowerCase();
    const cleanName = params.fullName.trim();
    if (!cleanName || !cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { success: false, message: 'Please provide a valid full name and email address.' };
    }
    if (!params.password || params.password.length < 6) {
      return { success: false, message: 'Temporary password must be at least 6 characters.' };
    }

    let createdUser: NfcUser | null = null;
    let needsEmailConfirm = false;

    if (isSupabaseConfigured) {
      const res = await supabaseAuth.adminProvisionUser(
        cleanEmail,
        params.password,
        cleanName,
        requestedRole,
        params.phone
      );
      if (!res.user) {
        return { success: false, message: res.error || 'Could not create user in Supabase.' };
      }
      createdUser = res.user;
      needsEmailConfirm = Boolean(res.needsEmailConfirm);
    } else {
      const existingUsers = loadLocalUsers();
      const existingCreds = loadLocalCredentials();
      if (existingUsers.some((u) => u.email === cleanEmail) || existingCreds.some((c) => c.email === cleanEmail)) {
        return { success: false, message: 'A user with this email already exists.' };
      }

      createdUser = normalizeUserRoleRecord({
        id: `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        email: cleanEmail,
        full_name: cleanName,
        role: requestedRole,
        phone: params.phone?.trim() || undefined,
        created_at: new Date().toISOString(),
      });
      const passwordHash = await bcrypt.hash(params.password, 10);

      existingUsers.unshift(createdUser);
      existingCreds.push({ userId: createdUser.id, email: cleanEmail, passwordHash });
      saveLocalUsers(existingUsers);
      saveLocalCredentials(existingCreds);
    }

    // Auto-scaffold default NFC Digital Profile for the new user
    const initialProfile = await this.createProfileForUser(createdUser.id, {
      full_name: cleanName,
      designation: params.designation?.trim() || (requestedRole === 'admin' ? 'Platform Administrator' : 'Business Professional'),
      company_name: params.companyName?.trim() || 'High-Tech Enterprise',
      product_type: 'business_card',
      phone: params.phone?.trim() || '',
      email: cleanEmail,
    });

    // Optional immediate pre-assignment of an unactivated NFC card
    let boundCard: NfcCard | undefined;
    const cleanUid = sanitizeCardUid(params.preassignCardUid);
    if (cleanUid) {
      const bindRes = await this.transferCard(cleanUid, createdUser.id, initialProfile.id);
      if (bindRes.success && bindRes.card) {
        boundCard = bindRes.card;
      }
    }

    notifyUpdate({ type: 'user_created', user: createdUser });
    const roleLabel = requestedRole === 'admin' ? 'Admin' : 'Client';
    return {
      success: true,
      user: createdUser,
      profile: initialProfile,
      card: boundCard,
      needsEmailConfirm,
      message: boundCard
        ? `${roleLabel} ${cleanName} created and card ${boundCard.card_uid} pre-assigned with 3-Year Free Hosting.`
        : `${roleLabel} ${cleanName} created with default profile /${initialProfile.slug}.`,
    };
  },

  async updateUserRole(targetUserId: string, newRole: 'user' | 'admin'): Promise<{ success: boolean; message: string }> {
    const actor = this.getCurrentUser();
    if (!actor || !isSuperAdminUser(actor)) {
      return {
        success: false,
        message: 'Unauthorized: Only Super Admin (Avi Mistry) can promote or demote Admin accounts.',
      };
    }

    const users = await this.getUsers();
    const target = users.find((u) => u.id === targetUserId);
    if (!target) return { success: false, message: 'User not found.' };

    if (isSuperAdminUser(target)) {
      return {
        success: false,
        message: 'Super Admin (Avi Mistry) is permanently protected and cannot be demoted.',
      };
    }

    const safeRole: 'user' | 'admin' = newRole === 'admin' ? 'admin' : 'user';

    if (isSupabaseConfigured) {
      await supabaseUsers.update(targetUserId, { role: safeRole });
    }

    const local = loadLocalUsers().map((u) => (u.id === targetUserId ? { ...u, role: safeRole } : u));
    saveLocalUsers(local);

    notifyUpdate({ type: 'user_role_updated', targetUserId, newRole: safeRole });
    return { success: true, message: `${target.full_name} is now ${safeRole.toUpperCase()}.` };
  },

  // ---------------- PROFILES ----------------

  async getProfiles(userId?: string): Promise<NfcProfile[]> {
    const filterVisible = (list: NfcProfile[]) =>
      SHOW_URBAN_BEAST_BD ? list : list.filter((p) => p.slug !== 'urban-beast-review');

    if (isSupabaseConfigured) {
      const data = await supabaseProfiles.getAll(userId);
      if (data.length > 0 || userId) {
        if (!userId) saveLocalProfiles(data);
        return filterVisible(data);
      }
    }
    const local = loadLocalProfiles();
    const scoped = userId ? local.filter((p) => p.user_id === userId) : local;
    return filterVisible(scoped);
  },

  /**
   * Public Resolution for /<slug> OR /<CARD_UID> (Physical Tap or Unique Dynamic QR)
   * Enforces Suspended (Lost) privacy shield & 3-Year Free Hosting expiry checks!
   */
  async getProfileBySlug(slug: string): Promise<NfcProfile | null> {
    const cleanSlug = slug.toLowerCase().trim();
    const candidateUid = sanitizeCardUid(slug);

    if (!SHOW_URBAN_BEAST_BD && (cleanSlug === 'urban-beast-review' || candidateUid === 'HTC-STAND-3320')) {
      return null;
    }

    // Helper to resolve a matched NfcCard record into the appropriate public view state
    const resolveCardToPublicProfile = async (card: NfcCard): Promise<NfcProfile> => {
      // 1. Suspended / Reported Lost -> privacy shield (hide personal contact data)
      if (card.status === 'suspended') {
        return {
          id: `suspended-${card.card_uid}`,
          user_id: card.assigned_user_id || '',
          slug: card.card_uid.toLowerCase(),
          product_type: card.product_type,
          full_name: 'Card Temporarily Suspended',
          designation: 'Protected by High-Tech Enterprise NFC Security',
          company_name: 'High-Tech Enterprise BD',
          bio: card.suspended_reason || 'This NFC smart card has been suspended by its owner or administrator.',
          avatar_url: '',
          cover_url: '',
          theme_color: '#DC2626',
          phone: '+880 1996-921149',
          email: 'support@hightechenterprise.xyz',
          website: 'https://hightechenterprise.xyz',
          address: 'Savar, Dhaka, Bangladesh',
          social_links: [],
          card_uid: card.card_uid,
          total_scans: 0,
          is_suspended: true,
          suspended_reason: card.suspended_reason || 'Reported lost or temporarily paused by owner.',
          created_at: card.created_at,
          updated_at: card.updated_at || card.created_at,
        };
      }

      // 2. Active card -> check 3-year hosting expiry then load bound profile
      if (card.status === 'active' && card.assigned_profile_id) {
        const hostingInfo = getCardHostingInfo(card);
        let boundProfile: NfcProfile | null = null;
        if (isSupabaseConfigured) {
          boundProfile = await supabaseProfiles.getById(card.assigned_profile_id);
        }
        if (!boundProfile) {
          boundProfile = loadLocalProfiles().find((p) => p.id === card.assigned_profile_id) || null;
        }

        if (hostingInfo.status === 'expired') {
          return {
            ...(boundProfile || {
              id: `expired-${card.card_uid}`,
              user_id: card.assigned_user_id || '',
              slug: card.card_uid.toLowerCase(),
              product_type: card.product_type,
              full_name: 'Cloud Hosting Renewal Required',
              designation: '3-Year Free Hosting Ended',
              company_name: 'High-Tech Enterprise BD',
              bio: 'The 3-year complimentary cloud profile hosting for this NFC card has expired.',
              avatar_url: '',
              cover_url: '',
              theme_color: '#D97706',
              phone: '+880 1996-921149',
              email: 'support@hightechenterprise.xyz',
              website: 'https://hightechenterprise.xyz',
              address: '',
              social_links: [],
              total_scans: 0,
              created_at: card.created_at,
              updated_at: new Date().toISOString(),
            }),
            card_uid: card.card_uid,
            is_hosting_expired: true,
            hosting_expires_at: card.hosting_expires_at,
          };
        }

        if (boundProfile) {
          return {
            ...boundProfile,
            card_uid: card.card_uid,
            hosting_expires_at: card.hosting_expires_at,
          };
        }
      }

      // 3. Unactivated blank card -> claim flow
      return {
        id: `unassigned-${card.card_uid}`,
        user_id: '',
        slug: card.card_uid.toLowerCase(),
        product_type: card.product_type,
        full_name: 'Unassigned NFC Smart Card',
        designation: 'Ready for Activation',
        company_name: 'High-Tech Enterprise BD',
        bio: `Hardware UID ${card.card_uid} is blank and ready to link to your digital profile with 3 years free cloud hosting.`,
        avatar_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80',
        cover_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
        theme_color: '#FF6B00',
        phone: '+880 1996-921149',
        email: 'support@hightechenterprise.xyz',
        website: 'https://hightechenterprise.xyz',
        address: 'Dhaka, Savar, Bangladesh, 1217',
        social_links: [],
        card_uid: card.card_uid,
        total_scans: 0,
        is_unactivated: true,
        created_at: card.created_at,
        updated_at: new Date().toISOString(),
      };
    };

    // A. Try Supabase direct card UID lookup first if it looks like an HTC card UID
    if (isSupabaseConfigured && candidateUid.startsWith('HTC-')) {
      const remoteCard = await supabaseCards.getByUid(candidateUid);
      if (remoteCard) {
        return resolveCardToPublicProfile(remoteCard);
      }
    }

    // B. Try Supabase profile lookup by slug
    if (isSupabaseConfigured) {
      const remoteProfile = await supabaseProfiles.getBySlug(cleanSlug);
      if (remoteProfile) return remoteProfile;
    }

    // C. Local direct profile slug lookup
    const localProfiles = loadLocalProfiles();
    const matchedProfile = localProfiles.find((p) => p.slug.toLowerCase() === cleanSlug);
    if (matchedProfile) return matchedProfile;

    // D. Local card UID lookup (or recognize any unassigned HTC-* hardware UID)
    const localCards = loadLocalCards();
    let matchedCard = localCards.find((c) => c.card_uid.toLowerCase() === cleanSlug);

    if (!matchedCard && candidateUid.startsWith('HTC-')) {
      matchedCard = {
        id: `card-${candidateUid}`,
        card_uid: candidateUid,
        activation_pin: '0000',
        product_type: 'business_card',
        status: 'unactivated',
        created_at: new Date().toISOString(),
      };
      localCards.push(matchedCard);
      saveLocalCards(localCards);
    }

    if (matchedCard) {
      return resolveCardToPublicProfile(matchedCard);
    }

    return null;
  },

  async saveProfileDetailed(
    profile: NfcProfile
  ): Promise<{ profile: NfcProfile; syncedToCloud: boolean; error?: string }> {
    const now = new Date().toISOString();
    const cleanedLinks = (Array.isArray(profile.social_links) ? profile.social_links : [])
      .map((l, idx) => {
        const normalizedUrl = normalizeSocialLinkUrl(l.platform, l.url);
        return {
          ...l,
          id: l.id || `link-${Date.now()}-${idx}`,
          title: (l.title || '').trim() || l.platform,
          url: normalizedUrl,
          display_order: typeof l.display_order === 'number' ? l.display_order : idx + 1,
          is_active: l.is_active !== false,
        };
      })
      .filter((l) => Boolean(l.url));

    const updated: NfcProfile = {
      ...profile,
      slug: (profile.slug || '').trim().toLowerCase(),
      website: sanitizeExternalUrl(profile.website, ''),
      google_review_url: profile.google_review_url
        ? sanitizeExternalUrl(profile.google_review_url, '')
        : profile.google_review_url,
      social_links: cleanedLinks,
      updated_at: now,
    };

    let syncedToCloud = false;
    let cloudError: string | undefined;
    let finalProfile: NfcProfile = updated;

    if (isSupabaseConfigured) {
      const cloudRes = await supabaseProfiles.upsertWithStatus(updated);
      if (cloudRes.data && !cloudRes.error) {
        syncedToCloud = true;
        finalProfile = {
          ...updated,
          ...cloudRes.data,
          theme_id: cloudRes.data.theme_id || updated.theme_id,
          theme_mode: cloudRes.data.theme_mode || updated.theme_mode,
          social_links:
            Array.isArray(cloudRes.data.social_links)
              ? cloudRes.data.social_links
              : updated.social_links,
        };
      } else {
        cloudError = cloudRes.error || 'Could not sync profile changes to Supabase.';
      }
    }

    const local = loadLocalProfiles();
    const index = local.findIndex((p) => p.id === finalProfile.id);
    if (index >= 0) {
      local[index] = finalProfile;
    } else {
      local.unshift(finalProfile);
    }
    saveLocalProfiles(local);

    if (syncedToCloud || !isSupabaseConfigured) {
      notifyUpdate({ type: 'profile_saved', profile: finalProfile });
    }

    return {
      profile: finalProfile,
      syncedToCloud,
      error: cloudError,
    };
  },

  async saveProfile(profile: NfcProfile): Promise<NfcProfile> {
    const res = await this.saveProfileDetailed(profile);
    return res.profile;
  },

  async createProfileForUser(
    userId: string,
    data: {
      full_name: string;
      designation: string;
      company_name: string;
      product_type: NfcProductType;
      slug?: string;
      phone?: string;
      email?: string;
      website?: string;
      bio?: string;
      google_review_url?: string;
      avatar_url?: string;
      theme_color?: string;
    }
  ): Promise<NfcProfile> {
    const baseSlug =
      (data.slug || data.full_name)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9_-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || `card-${Math.floor(1000 + Math.random() * 9000)}`;

    const existing = await this.getProfiles();
    let finalSlug = baseSlug;
    let counter = 2;
    while (existing.some((p) => p.slug.toLowerCase() === finalSlug.toLowerCase())) {
      finalSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    const now = new Date().toISOString();
    const cleanPhone = (data.phone || '').trim();
    const cleanWebsite = sanitizeExternalUrl(data.website, `https://hightechenterprise.xyz/${finalSlug}`);

    const newProfile: NfcProfile = {
      id: `prof-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      user_id: userId,
      slug: finalSlug,
      product_type: data.product_type,
      full_name: data.full_name.trim(),
      designation: data.designation.trim() || 'Professional',
      company_name: data.company_name.trim() || 'High-Tech Enterprise',
      bio:
        data.bio?.trim() ||
        `Tap to connect with ${data.full_name.trim()}. Powered by High-Tech Enterprise NFC platform.`,
      avatar_url:
        data.avatar_url ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
      cover_url:
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
      theme_color:
        data.theme_color ||
        (data.product_type === 'google_review'
          ? '#10B981'
          : data.product_type === 'social_share'
            ? '#8B5CF6'
            : '#FF6B00'),
      phone: cleanPhone,
      email: data.email?.trim() || '',
      website: cleanWebsite,
      address: 'Dhaka, Bangladesh',
      google_review_url: data.google_review_url
        ? sanitizeExternalUrl(data.google_review_url, 'https://maps.google.com')
        : undefined,
      social_links: [
        ...(cleanPhone
          ? [
              {
                id: `l-${Date.now()}-1`,
                platform: 'whatsapp' as const,
                title: 'WhatsApp Direct',
                url: `https://wa.me/${cleanPhone.replace(/[^0-9]/g, '')}`,
                display_order: 1,
                is_active: true,
              },
            ]
          : []),
        {
          id: `l-${Date.now()}-2`,
          platform: 'website',
          title: 'Official Website',
          url: cleanWebsite,
          display_order: 2,
          is_active: true,
        },
      ],
      total_scans: 0,
      created_at: now,
      updated_at: now,
    };

    if (isSupabaseConfigured) {
      await supabaseProfiles.upsert(newProfile);
    }

    const local = loadLocalProfiles();
    local.unshift(newProfile);
    saveLocalProfiles(local);
    notifyUpdate({ type: 'profile_created', profile: newProfile });
    return newProfile;
  },

  async createProfile(data: {
    full_name: string;
    designation: string;
    company_name: string;
    product_type: NfcProductType;
    slug?: string;
    phone?: string;
    email?: string;
    website?: string;
    bio?: string;
    google_review_url?: string;
    avatar_url?: string;
    theme_color?: string;
  }): Promise<NfcProfile> {
    const currentUser = this.getCurrentUser();
    if (!currentUser) {
      throw new Error('Authentication required to create a profile.');
    }
    return this.createProfileForUser(currentUser.id, data);
  },

  async uploadAvatar(file: File, profileId: string): Promise<{ url: string; isRemote: boolean; error?: string }> {
    const result = await supabaseStorage.uploadAvatar(file, profileId);

    const local = loadLocalProfiles();
    const prof = local.find((p) => p.id === profileId);
    if (prof) {
      prof.avatar_url = result.url;
      await this.saveProfile(prof);
    }

    notifyUpdate({ type: 'avatar_uploaded', profileId, url: result.url, isRemote: result.isRemote });
    return result;
  },

  async deleteProfile(profileId: string): Promise<boolean> {
    const actor = this.getCurrentUser();
    if (!actor) return false;

    const profiles = await this.getProfiles();
    const target = profiles.find((p) => p.id === profileId);
    if (!target) return false;
    if (target.user_id !== actor.id && !isAdminUser(actor)) return false;

    if (isSupabaseConfigured) {
      await supabaseProfiles.delete(profileId);
    }

    const local = loadLocalProfiles().filter((p) => p.id !== profileId);
    saveLocalProfiles(local);

    // Unbind any cards linked to the deleted profile
    const cards = loadLocalCards();
    for (const c of cards) {
      if (c.assigned_profile_id === profileId) {
        c.assigned_profile_id = undefined;
        c.status = 'unactivated';
        if (isSupabaseConfigured) {
          await supabaseCards.updateByUid(c.card_uid, {
            assigned_profile_id: undefined,
            status: 'unactivated',
          });
        }
      }
    }
    saveLocalCards(cards);

    notifyUpdate({ type: 'profile_deleted', profileId });
    return true;
  },

  // ---------------- ANALYTICS ----------------

  async recordScan(slug: string, deviceType: 'mobile' | 'desktop' = 'mobile'): Promise<void> {
    const profile = await this.getProfileBySlug(slug);
    if (!profile || profile.is_unactivated || profile.is_suspended || profile.is_hosting_expired) return;

    profile.total_scans = (profile.total_scans || 0) + 1;
    const referrer = typeof document !== 'undefined' ? document.referrer || 'NFC Antenna Tap' : 'NFC Antenna Tap';
    const now = new Date().toISOString();

    if (isSupabaseConfigured) {
      await supabaseAnalytics.recordScan({
        profile_id: profile.id,
        device_type: deviceType,
        referrer,
      });
      await supabaseProfiles.incrementScanCount(profile.id, profile.total_scans - 1);
    }

    try {
      const existing = JSON.parse(localStorage.getItem(`htc_scans_${profile.id}`) || '[]');
      existing.unshift({
        id: `scan-${Date.now()}`,
        profile_id: profile.id,
        scanned_at: now,
        device_type: deviceType,
        referrer,
      });
      localStorage.setItem(`htc_scans_${profile.id}`, JSON.stringify(existing.slice(0, 100)));
    } catch {}

    const local = loadLocalProfiles();
    const idx = local.findIndex((p) => p.id === profile.id);
    if (idx >= 0) {
      local[idx] = { ...local[idx], total_scans: profile.total_scans, updated_at: now };
      saveLocalProfiles(local);
    }
    notifyUpdate({ type: 'scan_recorded', slug, total_scans: profile.total_scans });
  },

  async getAnalyticsLast30Days(profileIds?: string[] | string): Promise<AnalyticsScanEntry[]> {
    if (isSupabaseConfigured) {
      const remoteData = await supabaseAnalytics.getScansLast30Days(profileIds);
      if (remoteData && remoteData.length > 0) {
        return remoteData;
      }
    }

    const ids: string[] = Array.isArray(profileIds)
      ? profileIds
      : profileIds
        ? [profileIds]
        : loadLocalProfiles().map((p) => p.id);

    const localEntries: AnalyticsScanEntry[] = [];
    ids.forEach((pid) => {
      try {
        const raw = localStorage.getItem(`htc_scans_${pid}`);
        if (raw) {
          localEntries.push(...JSON.parse(raw));
        }
      } catch {}
    });

    if (localEntries.length >= 10) {
      return localEntries;
    }

    const generated: AnalyticsScanEntry[] = [...localEntries];
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    ids.forEach((pid, pIdx) => {
      const prof = loadLocalProfiles().find((p) => p.id === pid);
      const total = prof?.total_scans || 12 + pIdx * 8;
      const dailyBase = Math.max(1, Math.floor(total / 24));

      for (let day = 29; day >= 0; day--) {
        const dayTime = now - day * dayMs;
        const dayOfWeek = new Date(dayTime).getDay();
        const factor = dayOfWeek === 0 || dayOfWeek === 6 ? 1.35 : 0.9;
        const count = Math.max(0, Math.round(dailyBase * factor + Math.sin(day * 0.4) * 2));

        for (let i = 0; i < count; i++) {
          const isMob = (day + i) % 5 !== 0;
          generated.push({
            id: `gen-${pid}-${day}-${i}`,
            profile_id: pid,
            scanned_at: new Date(dayTime + i * 3600000 * 2).toISOString(),
            device_type: isMob ? 'mobile' : 'desktop',
            referrer: isMob ? 'NFC Antenna Tap' : 'QR Code Camera Scan',
          });
        }
      }
    });

    return generated;
  },

  getScanHistory(profileId: string) {
    try {
      const raw = localStorage.getItem(`htc_scans_${profileId}`);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [
      {
        id: '1',
        profile_id: profileId,
        scanned_at: new Date(Date.now() - 3600000 * 1.5).toISOString(),
        device_type: 'mobile',
        referrer: 'NFC Antenna Tap (iOS Safari)',
      },
      {
        id: '2',
        profile_id: profileId,
        scanned_at: new Date(Date.now() - 3600000 * 5).toISOString(),
        device_type: 'mobile',
        referrer: 'NFC Antenna Tap (Android Chrome)',
      },
      {
        id: '3',
        profile_id: profileId,
        scanned_at: new Date(Date.now() - 3600000 * 18).toISOString(),
        device_type: 'desktop',
        referrer: 'Unique Dynamic QR Scan',
      },
    ];
  },

  // ---------------- NFC HARDWARE CARDS & LIFECYCLE ----------------

  async getCards(userId?: string): Promise<NfcCard[]> {
    if (isSupabaseConfigured) {
      const remote = await supabaseCards.getAll(userId);
      if (remote.length > 0 || userId) {
        if (!userId) saveLocalCards(remote);
        return remote;
      }
    }
    const local = loadLocalCards();
    return userId ? local.filter((c) => c.assigned_user_id === userId) : local;
  },

  getDynamicCardUrl(cardUid: string): string {
    return `https://hightechenterprise.xyz/${sanitizeCardUid(cardUid)}`;
  },

  /**
   * Admin: Mint a new batch of blank NFC hardware cards with unique UIDs, 4-digit PINs & batch label
   */
  async generateBatchCards(
    count = 3,
    productType: NfcProductType = 'business_card',
    batchLabel?: string
  ): Promise<NfcCard[]> {
    const safeCount = Math.max(1, Math.min(100, Math.floor(count)));
    const existingCards = await this.getCards();
    const existingUids = new Set(existingCards.map((c) => c.card_uid.toUpperCase()));
    const newCards: NfcCard[] = [];

    const prefixMap: Record<NfcProductType, string> = {
      business_card: 'HTC-CARD',
      google_review: 'HTC-STAND',
      social_share: 'HTC-SHARE',
      smart_ring: 'HTC-RING',
    };
    const prefix = prefixMap[productType] || 'HTC-CARD';
    const label =
      batchLabel?.trim() ||
      `BATCH-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`;

    for (let i = 0; i < safeCount; i++) {
      let candidateUid = '';
      let attempts = 0;
      do {
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        candidateUid = `${prefix}-${randomNum}`;
        attempts++;
      } while (existingUids.has(candidateUid.toUpperCase()) && attempts < 80);

      existingUids.add(candidateUid.toUpperCase());
      const pin = `${Math.floor(1000 + Math.random() * 9000)}`;
      const now = new Date().toISOString();
      const newCard: NfcCard = {
        id: `card-gen-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`,
        card_uid: candidateUid,
        activation_pin: pin,
        product_type: productType,
        status: 'unactivated',
        batch_label: label,
        created_at: now,
        updated_at: now,
      };
      newCards.push(newCard);
    }

    if (isSupabaseConfigured) {
      await supabaseCards.insertBatch(newCards);
    }

    const local = loadLocalCards();
    saveLocalCards([...newCards, ...local]);
    notifyUpdate({ type: 'cards_generated', count: newCards.length, cards: newCards });
    return newCards;
  },

  /**
   * Customer: Activate a blank card with UID + 4-digit PIN (starts 3-Year Free Cloud Hosting clock)
   */
  async activateCard(
    cardUid: string,
    activationPin: string,
    profileId: string,
    userId: string
  ): Promise<{ success: boolean; message: string; card?: NfcCard }> {
    const cleanUid = sanitizeCardUid(cardUid);
    const cards = await this.getCards();
    const card = cards.find((c) => c.card_uid.toUpperCase() === cleanUid);

    if (!card) {
      return { success: false, message: 'Card UID not found. Please check the serial printed on your card.' };
    }
    if (card.status === 'suspended') {
      return { success: false, message: 'This card is currently suspended. Please contact High-Tech Enterprise support.' };
    }
    if (card.status === 'active' && card.assigned_user_id && card.assigned_user_id !== userId) {
      return { success: false, message: 'This card is already active on another account. Contact support to transfer.' };
    }
    if (card.activation_pin !== activationPin.trim()) {
      return { success: false, message: 'Invalid 4-digit activation PIN.' };
    }

    const now = new Date().toISOString();
    const updatedCard: NfcCard = {
      ...card,
      status: 'active',
      assigned_profile_id: profileId,
      assigned_user_id: userId,
      activated_at: card.activated_at || now,
      hosting_expires_at: card.hosting_expires_at || addYearsIso(now, 3),
      suspended_reason: undefined,
      updated_at: now,
    };

    if (isSupabaseConfigured) {
      await supabaseCards.upsert(updatedCard);
      await supabaseProfiles.update(profileId, { card_uid: updatedCard.card_uid });
    }

    const localCards = loadLocalCards();
    const cIdx = localCards.findIndex((c) => c.card_uid.toUpperCase() === cleanUid);
    if (cIdx >= 0) localCards[cIdx] = updatedCard;
    else localCards.unshift(updatedCard);
    saveLocalCards(localCards);

    const localProfiles = loadLocalProfiles();
    const prof = localProfiles.find((p) => p.id === profileId);
    if (prof) {
      prof.card_uid = updatedCard.card_uid;
      saveLocalProfiles(localProfiles);
    }

    notifyUpdate({ type: 'card_activated', cardUid: updatedCard.card_uid, profileId });
    return {
      success: true,
      card: updatedCard,
      message: `Card ${updatedCard.card_uid} activated! Your 3-Year Free Cloud Hosting is active until ${new Date(updatedCard.hosting_expires_at!).toLocaleDateString()}.`,
    };
  },

  /**
   * Authenticated 1-Click Permanent Card Binding (/setup or tapping a blank card while signed in)
   */
  async bindCardPermanently(
    cardUid: string,
    profileId: string,
    userId: string
  ): Promise<{ success: boolean; message: string; profile?: NfcProfile; card?: NfcCard }> {
    const cleanUid = sanitizeCardUid(cardUid);
    if (!cleanUid) {
      return { success: false, message: 'Please enter a valid Card UID (e.g. HTC-BLANK-1001).' };
    }

    const cards = await this.getCards();
    let card = cards.find((c) => c.card_uid.toUpperCase() === cleanUid);

    if (!card) {
      card = {
        id: `card-reg-${Date.now()}`,
        card_uid: cleanUid,
        activation_pin: `${Math.floor(1000 + Math.random() * 9000)}`,
        product_type: 'business_card',
        status: 'unactivated',
        created_at: new Date().toISOString(),
      };
    }

    if (card.status === 'suspended') {
      return { success: false, message: 'This card is suspended and cannot be claimed. Contact High-Tech Enterprise.' };
    }
    if (card.status === 'active' && card.assigned_user_id && card.assigned_user_id !== userId) {
      return { success: false, message: 'This card has already been claimed by another user account.' };
    }

    const now = new Date().toISOString();
    const updatedCard: NfcCard = {
      ...card,
      status: 'active',
      assigned_profile_id: profileId,
      assigned_user_id: userId,
      activated_at: card.activated_at || now,
      hosting_expires_at: card.hosting_expires_at || addYearsIso(now, 3),
      suspended_reason: undefined,
      updated_at: now,
    };

    if (isSupabaseConfigured) {
      await supabaseCards.upsert(updatedCard);
      await supabaseProfiles.update(profileId, { card_uid: updatedCard.card_uid });
    }

    const localCards = loadLocalCards();
    const idx = localCards.findIndex((c) => c.card_uid.toUpperCase() === cleanUid);
    if (idx >= 0) localCards[idx] = updatedCard;
    else localCards.unshift(updatedCard);
    saveLocalCards(localCards);

    const localProfiles = loadLocalProfiles();
    let prof = localProfiles.find((p) => p.id === profileId);
    if (prof) {
      prof.card_uid = updatedCard.card_uid;
      prof.is_unactivated = false;
      saveLocalProfiles(localProfiles);
    } else if (isSupabaseConfigured) {
      prof = (await supabaseProfiles.getById(profileId)) || undefined;
    }

    notifyUpdate({ type: 'card_activated', cardUid: updatedCard.card_uid, profileId });
    return {
      success: true,
      card: updatedCard,
      profile: prof,
      message: `Card ${updatedCard.card_uid} bound! 3-Year Free Hosting active until ${new Date(updatedCard.hosting_expires_at!).toLocaleDateString()}.`,
    };
  },

  /**
   * Suspend a lost card OR reactivate it (allowed for card owner or Admin)
   */
  async setCardSuspended(
    cardUid: string,
    suspended: boolean,
    reason?: string
  ): Promise<{ success: boolean; message: string; card?: NfcCard }> {
    const actor = this.getCurrentUser();
    if (!actor) return { success: false, message: 'Authentication required.' };

    const cleanUid = sanitizeCardUid(cardUid);
    const cards = await this.getCards();
    const card = cards.find((c) => c.card_uid.toUpperCase() === cleanUid);
    if (!card) return { success: false, message: 'Card not found.' };

    if (!isAdminUser(actor) && card.assigned_user_id !== actor.id) {
      return { success: false, message: 'Unauthorized: you can only modify your own cards.' };
    }

    const nextStatus = suspended
      ? 'suspended'
      : card.assigned_profile_id
        ? 'active'
        : 'unactivated';

    const updatedCard: NfcCard = {
      ...card,
      status: nextStatus,
      suspended_reason: suspended
        ? reason?.trim() || 'Reported lost / temporarily suspended.'
        : undefined,
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      await supabaseCards.upsert(updatedCard);
    }

    const local = loadLocalCards();
    const idx = local.findIndex((c) => c.card_uid.toUpperCase() === cleanUid);
    if (idx >= 0) local[idx] = updatedCard;
    else local.unshift(updatedCard);
    saveLocalCards(local);

    notifyUpdate({ type: 'card_status_changed', cardUid: cleanUid, status: nextStatus });
    return {
      success: true,
      card: updatedCard,
      message: suspended
        ? `Card ${cleanUid} suspended. Tapping it now displays a privacy protection notice.`
        : `Card ${cleanUid} reactivated and live again.`,
    };
  },

  /**
   * Admin: Assign or Transfer a physical NFC card to any user & profile
   */
  async transferCard(
    cardUid: string,
    targetUserId: string,
    targetProfileId: string
  ): Promise<{ success: boolean; message: string; card?: NfcCard }> {
    const actor = this.getCurrentUser();
    if (!actor || !isAdminUser(actor)) {
      return { success: false, message: 'Unauthorized: Admin access required to transfer cards.' };
    }

    const cleanUid = sanitizeCardUid(cardUid);
    const cards = await this.getCards();
    const card = cards.find((c) => c.card_uid.toUpperCase() === cleanUid);
    if (!card) return { success: false, message: `Card ${cleanUid} not found in inventory.` };

    const previousProfileId = card.assigned_profile_id;
    const now = new Date().toISOString();

    const updatedCard: NfcCard = {
      ...card,
      status: 'active',
      assigned_user_id: targetUserId,
      assigned_profile_id: targetProfileId,
      activated_at: card.activated_at || now,
      hosting_expires_at: card.hosting_expires_at || addYearsIso(now, 3),
      suspended_reason: undefined,
      updated_at: now,
    };

    if (isSupabaseConfigured) {
      await supabaseCards.upsert(updatedCard);
      if (previousProfileId && previousProfileId !== targetProfileId) {
        await supabaseProfiles.update(previousProfileId, { card_uid: undefined });
      }
      await supabaseProfiles.update(targetProfileId, { card_uid: updatedCard.card_uid });
    }

    const localCards = loadLocalCards();
    const idx = localCards.findIndex((c) => c.card_uid.toUpperCase() === cleanUid);
    if (idx >= 0) localCards[idx] = updatedCard;
    else localCards.unshift(updatedCard);
    saveLocalCards(localCards);

    const localProfiles = loadLocalProfiles();
    localProfiles.forEach((p) => {
      if (previousProfileId && p.id === previousProfileId && p.card_uid === updatedCard.card_uid) {
        p.card_uid = undefined;
      }
      if (p.id === targetProfileId) {
        p.card_uid = updatedCard.card_uid;
      }
    });
    saveLocalProfiles(localProfiles);

    notifyUpdate({ type: 'card_transferred', cardUid: cleanUid, targetUserId, targetProfileId });
    return {
      success: true,
      card: updatedCard,
      message: `Card ${cleanUid} assigned and active with 3-Year Free Cloud Hosting.`,
    };
  },

  /**
   * Admin: Extend a card's cloud hosting by +3 years
   */
  async extendHosting3Years(cardUid: string): Promise<{ success: boolean; message: string; card?: NfcCard }> {
    const actor = this.getCurrentUser();
    if (!actor || !isAdminUser(actor)) {
      return { success: false, message: 'Unauthorized: Admin access required to extend hosting.' };
    }

    const cleanUid = sanitizeCardUid(cardUid);
    const cards = await this.getCards();
    const card = cards.find((c) => c.card_uid.toUpperCase() === cleanUid);
    if (!card) return { success: false, message: 'Card not found.' };

    const nowMs = Date.now();
    const currentExpiryMs = card.hosting_expires_at ? new Date(card.hosting_expires_at).getTime() : 0;
    const baseIso = currentExpiryMs > nowMs ? card.hosting_expires_at! : new Date().toISOString();
    const newExpiry = addYearsIso(baseIso, 3);

    const updatedCard: NfcCard = {
      ...card,
      activated_at: card.activated_at || new Date().toISOString(),
      hosting_expires_at: newExpiry,
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      await supabaseCards.upsert(updatedCard);
    }

    const local = loadLocalCards();
    const idx = local.findIndex((c) => c.card_uid.toUpperCase() === cleanUid);
    if (idx >= 0) local[idx] = updatedCard;
    else local.unshift(updatedCard);
    saveLocalCards(local);

    notifyUpdate({ type: 'hosting_extended', cardUid: cleanUid, hosting_expires_at: newExpiry });
    return {
      success: true,
      card: updatedCard,
      message: `Hosting for ${cleanUid} extended by +3 years (valid until ${new Date(newExpiry).toLocaleDateString()}).`,
    };
  },

  /**
   * Unbind / factory-reset a card (allowed for card owner OR Admin)
   */
  async unbindCard(cardUid: string, actorUserId?: string): Promise<{ success: boolean; message: string }> {
    const actor = this.getCurrentUser();
    const cleanUid = sanitizeCardUid(cardUid);
    const cards = await this.getCards();
    const card = cards.find((c) => c.card_uid.toUpperCase() === cleanUid);

    if (!card) {
      return { success: false, message: 'Card not found.' };
    }

    const isAdmin = isAdminUser(actor);
    const isOwner = card.assigned_user_id && (card.assigned_user_id === actor?.id || card.assigned_user_id === actorUserId);
    if (!isAdmin && !isOwner) {
      return { success: false, message: 'Unauthorized: you do not own this card.' };
    }

    const previousProfileId = card.assigned_profile_id;
    const resetCard: NfcCard = {
      ...card,
      status: 'unactivated',
      assigned_profile_id: undefined,
      assigned_user_id: undefined,
      suspended_reason: undefined,
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      await supabaseCards.upsert(resetCard);
      if (previousProfileId) {
        await supabaseProfiles.update(previousProfileId, { card_uid: undefined });
      }
    }

    const localCards = loadLocalCards();
    const idx = localCards.findIndex((c) => c.card_uid.toUpperCase() === cleanUid);
    if (idx >= 0) localCards[idx] = resetCard;
    saveLocalCards(localCards);

    if (previousProfileId) {
      const profiles = loadLocalProfiles();
      const prof = profiles.find((p) => p.id === previousProfileId);
      if (prof && prof.card_uid === card.card_uid) {
        prof.card_uid = undefined;
        saveLocalProfiles(profiles);
      }
    }

    notifyUpdate({ type: 'card_unbound', cardUid: cleanUid });
    return { success: true, message: `Card ${cleanUid} has been unbound and returned to blank stock.` };
  },

  /**
   * Generates a clean CSV for NFC desktop encoder tools (NDEF URI + UID + PIN)
   */
  buildEncoderCsv(cards: NfcCard[]): string {
    const escapeCell = (val?: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const headers = ['card_uid', 'ndef_dynamic_url', 'activation_pin', 'product_type', 'status', 'batch_label', 'hosting_expires_at'];
    const rows = cards.map((c) =>
      [
        escapeCell(c.card_uid),
        escapeCell(this.getDynamicCardUrl(c.card_uid)),
        escapeCell(c.activation_pin),
        escapeCell(c.product_type),
        escapeCell(c.status),
        escapeCell(c.batch_label || ''),
        escapeCell(c.hosting_expires_at || ''),
      ].join(',')
    );
    return [headers.join(','), ...rows].join('\n');
  },
};
