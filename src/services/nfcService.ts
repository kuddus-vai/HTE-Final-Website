import { NfcProfile, NfcCard, NfcUser, NfcProductType } from '../types/nfc';
import { INITIAL_NFC_PROFILES, INITIAL_NFC_CARDS, INITIAL_USER } from '../data/nfcSeedData';
import { 
  supabase, 
  isSupabaseConfigured, 
  supabaseProfiles, 
  supabaseUsers, 
  supabaseStorage, 
  supabaseAnalytics,
  AnalyticsScanEntry
} from './supabaseClient';

export { 
  supabase, 
  isSupabaseConfigured, 
  supabaseProfiles, 
  supabaseUsers, 
  supabaseStorage, 
  supabaseAnalytics 
};
export type { AnalyticsScanEntry };

// Local persistent keys
const PROFILES_STORAGE_KEY = 'htc_nfc_profiles_v1';
const CARDS_STORAGE_KEY = 'htc_nfc_cards_v1';
const USER_STORAGE_KEY = 'htc_nfc_current_user_v1';

// Initializer helper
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
 * NFC Platform Data Service
 * Supports transparent fallback to persistent localStorage and real-time event broadcasting
 */
export const nfcService = {
  // Current logged in user state
  getCurrentUser(): NfcUser | null {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return INITIAL_USER; // Default logged-in demo user for instant testing
  },

  setCurrentUser(user: NfcUser | null) {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
    notifyUpdate({ type: 'user_changed', user });
  },

  logout() {
    this.setCurrentUser(null);
  },

  login(email: string, _password?: string): NfcUser {
    const user: NfcUser = {
      id: INITIAL_USER.id,
      email: email.trim().toLowerCase(),
      full_name: email.split('@')[0] || 'Merchant User',
      role: 'user',
      created_at: new Date().toISOString()
    };
    this.setCurrentUser(user);
    return user;
  },

  // Fetch all profiles belonging to a user (or all if admin)
  async getProfiles(userId?: string): Promise<NfcProfile[]> {
    if (isSupabaseConfigured) {
      const data = await supabaseProfiles.getAll(userId);
      if (data && data.length > 0) return data;
    }
    const local = loadLocalProfiles();
    return userId ? local.filter(p => p.user_id === userId) : local;
  },

  // Lookup profile by slug (e.g. /avimistry) or by physical Card UID
  async getProfileBySlug(slug: string): Promise<NfcProfile | null> {
    const cleanSlug = slug.toLowerCase().trim();

    // 1. Try Supabase query by slug
    if (isSupabaseConfigured) {
      const data = await supabaseProfiles.getBySlug(cleanSlug);
      if (data) return data;
    }

    const localProfiles = loadLocalProfiles();
    
    // 2. Direct slug match
    const matchedProfile = localProfiles.find(p => p.slug.toLowerCase() === cleanSlug);
    if (matchedProfile) return matchedProfile;

    // 3. Fallback: check if the slug is actually an NFC Hardware Card UID (e.g. /HTC-STAND-3320 or /HTC-BLANK-1001)
    const localCards = loadLocalCards();
    let matchedCard = localCards.find(c => c.card_uid.toLowerCase() === cleanSlug);
    
    // Auto-recognize any unassigned HTC hardware card UID format (e.g., HTC-BLANK-1001, HTC-CARD-5521)
    if (!matchedCard && cleanSlug.toUpperCase().startsWith('HTC-')) {
      matchedCard = {
        id: `card-${cleanSlug.toUpperCase()}`,
        card_uid: cleanSlug.toUpperCase(),
        activation_pin: '0000',
        product_type: 'business_card',
        status: 'unactivated',
        created_at: new Date().toISOString()
      };
      localCards.push(matchedCard);
      saveLocalCards(localCards);
    }

    if (matchedCard) {
      if (matchedCard.assigned_profile_id) {
        const boundProfile = localProfiles.find(p => p.id === matchedCard.assigned_profile_id);
        if (boundProfile) return boundProfile;
      }

      // Card is recognized but unassigned/unactivated
      return {
        id: `unassigned-${matchedCard.card_uid}`,
        user_id: '',
        slug: matchedCard.card_uid.toLowerCase(),
        product_type: matchedCard.product_type,
        full_name: 'Unassigned NFC Smart Card',
        designation: 'Ready for Activation',
        company_name: 'High-Tech Enterprise BD',
        bio: `This NFC card with hardware UID ${matchedCard.card_uid} is unactivated. Log in or scan packaging QR to claim and link your profile.`,
        avatar_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=80',
        cover_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
        theme_color: '#FF6B00',
        phone: '+880 1996-921149',
        email: 'support@hightechenterprise.xyz',
        website: 'https://hightechenterprise.xyz',
        address: 'Dhaka, Savar, Bangladesh, 1217',
        social_links: [],
        card_uid: matchedCard.card_uid,
        total_scans: 0,
        is_unactivated: true,
        created_at: matchedCard.created_at,
        updated_at: new Date().toISOString()
      };
    }

    return null;
  },

  // Save / Update profile dynamically
  async saveProfile(profile: NfcProfile): Promise<NfcProfile> {
    const now = new Date().toISOString();
    const updated = { ...profile, updated_at: now };

    if (isSupabaseConfigured) {
      await supabaseProfiles.upsert(updated);
    }

    const local = loadLocalProfiles();
    const index = local.findIndex(p => p.id === updated.id);
    if (index >= 0) {
      local[index] = updated;
    } else {
      local.unshift(updated);
    }
    saveLocalProfiles(local);
    notifyUpdate({ type: 'profile_saved', profile: updated });
    return updated;
  },

  // Dynamically create a brand-new profile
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
  }): Promise<NfcProfile> {
    const currentUser = this.getCurrentUser();
    const userId = currentUser ? currentUser.id : 'usr-1';

    // Generate clean unique slug
    let baseSlug = (data.slug || data.full_name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || `card-${Math.floor(1000 + Math.random() * 9000)}`;

    const local = loadLocalProfiles();
    let finalSlug = baseSlug;
    let counter = 2;
    while (local.some(p => p.slug.toLowerCase() === finalSlug.toLowerCase())) {
      finalSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    const now = new Date().toISOString();
    const newProfile: NfcProfile = {
      id: `prof-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      user_id: userId,
      slug: finalSlug,
      product_type: data.product_type,
      full_name: data.full_name.trim(),
      designation: data.designation.trim() || 'Professional',
      company_name: data.company_name.trim() || 'High-Tech Enterprise',
      bio: data.bio?.trim() || `Tap to connect with ${data.full_name.trim()}. Powered by High-Tech Enterprise NFC platform.`,
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
      cover_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
      theme_color: data.product_type === 'google_review' ? '#10B981' : data.product_type === 'social_share' ? '#8B5CF6' : '#FF6B00',
      phone: data.phone?.trim() || '+880 1996-921149',
      email: data.email?.trim() || `${finalSlug}@hightechenterprise.xyz`,
      website: data.website?.trim() || `https://hightechenterprise.xyz/${finalSlug}`,
      address: 'Savar, Dhaka, Bangladesh',
      google_review_url: data.google_review_url?.trim() || 'https://maps.google.com',
      social_links: [
        { id: `l-${Date.now()}-1`, platform: 'whatsapp', title: 'WhatsApp Direct', url: 'https://wa.me/8801996921149', display_order: 1, is_active: true },
        { id: `l-${Date.now()}-2`, platform: 'facebook', title: 'Facebook Page', url: 'https://facebook.com', display_order: 2, is_active: true },
        { id: `l-${Date.now()}-3`, platform: 'website', title: 'Official Website', url: `https://hightechenterprise.xyz/${finalSlug}`, display_order: 3, is_active: true }
      ],
      total_scans: 1,
      created_at: now,
      updated_at: now
    };

    local.unshift(newProfile);
    saveLocalProfiles(local);
    notifyUpdate({ type: 'profile_created', profile: newProfile });
    return newProfile;
  },

  // Upload avatar image to Supabase Storage and link to profile
  async uploadAvatar(file: File, profileId: string): Promise<{ url: string; isRemote: boolean; error?: string }> {
    const result = await supabaseStorage.uploadAvatar(file, profileId);

    // Auto-update active profile if found locally
    const local = loadLocalProfiles();
    const prof = local.find(p => p.id === profileId);
    if (prof) {
      prof.avatar_url = result.url;
      await this.saveProfile(prof);
    }

    notifyUpdate({ type: 'avatar_uploaded', profileId, url: result.url, isRemote: result.isRemote });
    return result;
  },

  // Delete a profile dynamically
  async deleteProfile(profileId: string): Promise<boolean> {
    const local = loadLocalProfiles();
    const updated = local.filter(p => p.id !== profileId);
    if (updated.length === local.length) return false;

    saveLocalProfiles(updated);

    // Unassign cards that were mapped to this profile
    const cards = loadLocalCards();
    cards.forEach(c => {
      if (c.assigned_profile_id === profileId) {
        c.assigned_profile_id = undefined;
        c.status = 'unactivated';
      }
    });
    saveLocalCards(cards);

    notifyUpdate({ type: 'profile_deleted', profileId });
    return true;
  },

  // Record a card scan / tap dynamically
  async recordScan(slug: string, deviceType: 'mobile' | 'desktop' = 'mobile'): Promise<void> {
    const profile = await this.getProfileBySlug(slug);
    if (!profile || profile.is_unactivated) return;

    profile.total_scans = (profile.total_scans || 0) + 1;
    const referrer = typeof document !== 'undefined' ? (document.referrer || 'NFC Antenna Tap') : 'NFC Antenna Tap';
    const now = new Date().toISOString();

    // 1. Insert into Supabase 'analytics' table
    if (isSupabaseConfigured) {
      await supabaseAnalytics.recordScan({
        profile_id: profile.id,
        device_type: deviceType,
        referrer
      });
    }
    
    // 2. Save analytics entry in local persistent storage
    try {
      const existing = JSON.parse(localStorage.getItem(`htc_scans_${profile.id}`) || '[]');
      existing.unshift({
        id: `scan-${Date.now()}`,
        profile_id: profile.id,
        scanned_at: now,
        device_type: deviceType,
        referrer
      });
      localStorage.setItem(`htc_scans_${profile.id}`, JSON.stringify(existing.slice(0, 100)));
    } catch {}

    await this.saveProfile(profile);
    notifyUpdate({ type: 'scan_recorded', slug, total_scans: profile.total_scans });
  },

  // Query 30-day scan frequency from Supabase 'analytics' table with smart fallback
  async getAnalyticsLast30Days(profileIds?: string[] | string): Promise<AnalyticsScanEntry[]> {
    if (isSupabaseConfigured) {
      const remoteData = await supabaseAnalytics.getScansLast30Days(profileIds);
      if (remoteData && remoteData.length > 0) {
        return remoteData;
      }
    }

    // Fallback: Read local persistent logs or generate 30-day realistic historical distribution
    const ids: string[] = Array.isArray(profileIds) 
      ? profileIds 
      : profileIds 
      ? [profileIds] 
      : (loadLocalProfiles().map(p => p.id));

    const localEntries: AnalyticsScanEntry[] = [];
    ids.forEach(pid => {
      try {
        const raw = localStorage.getItem(`htc_scans_${pid}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          localEntries.push(...parsed);
        }
      } catch {}
    });

    if (localEntries.length >= 10) {
      return localEntries;
    }

    // Seed realistic 30-day curve matching profile total_scans
    const generated: AnalyticsScanEntry[] = [...localEntries];
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    ids.forEach((pid, pIdx) => {
      const prof = loadLocalProfiles().find(p => p.id === pid);
      const total = prof?.total_scans || (15 + pIdx * 10);
      const dailyBase = Math.max(1, Math.floor(total / 24));

      for (let day = 29; day >= 0; day--) {
        const dayTime = now - day * dayMs;
        // Natural distribution with slight weekday variance
        const dayOfWeek = new Date(dayTime).getDay();
        const factor = (dayOfWeek === 0 || dayOfWeek === 6) ? 1.4 : 0.9;
        const count = Math.max(0, Math.round(dailyBase * factor + (Math.sin(day * 0.4) * 2)));

        for (let i = 0; i < count; i++) {
          const isMob = Math.random() > 0.15;
          generated.push({
            id: `gen-${pid}-${day}-${i}`,
            profile_id: pid,
            scanned_at: new Date(dayTime + (i * 3600000 * 2)).toISOString(),
            device_type: isMob ? 'mobile' : 'desktop',
            referrer: isMob ? 'NFC Antenna Tap' : 'QR Code Camera Scan'
          });
        }
      }
    });

    return generated;
  },

  // Get scan history for analytics table
  getScanHistory(profileId: string) {
    try {
      const raw = localStorage.getItem(`htc_scans_${profileId}`);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [
      { id: '1', profile_id: profileId, scanned_at: new Date(Date.now() - 3600000 * 1.5).toISOString(), device_type: 'mobile', referrer: 'NFC Antenna Tap (iOS Safari)' },
      { id: '2', profile_id: profileId, scanned_at: new Date(Date.now() - 3600000 * 5).toISOString(), device_type: 'mobile', referrer: 'NFC Antenna Tap (Android Chrome)' },
      { id: '3', profile_id: profileId, scanned_at: new Date(Date.now() - 3600000 * 18).toISOString(), device_type: 'desktop', referrer: 'QR Code Camera Scan' },
    ];
  },

  // Get NFC hardware cards
  async getCards(userId?: string): Promise<NfcCard[]> {
    const local = loadLocalCards();
    return userId ? local.filter(c => c.assigned_user_id === userId) : local;
  },

  // Dynamically generate a new batch of blank NFC hardware cards
  async generateBatchCards(count = 3, productType: NfcProductType = 'business_card'): Promise<NfcCard[]> {
    const cards = loadLocalCards();
    const newCards: NfcCard[] = [];

    const prefixMap: Record<NfcProductType, string> = {
      business_card: 'HTC-CARD',
      google_review: 'HTC-STAND',
      social_share: 'HTC-SHARE',
      smart_ring: 'HTC-RING'
    };

    const prefix = prefixMap[productType] || 'HTC-BLANK';

    for (let i = 0; i < count; i++) {
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const pin = `${Math.floor(1000 + Math.random() * 9000)}`;
      const newCard: NfcCard = {
        id: `card-gen-${Date.now()}-${i}`,
        card_uid: `${prefix}-${randomNum}`,
        activation_pin: pin,
        product_type: productType,
        status: 'unactivated',
        created_at: new Date().toISOString()
      };
      newCards.push(newCard);
      cards.push(newCard);
    }

    saveLocalCards(cards);
    notifyUpdate({ type: 'cards_generated', count: newCards.length });
    return newCards;
  },

  // Activate / claim a blank card
  async activateCard(cardUid: string, activationPin: string, profileId: string, userId: string): Promise<{ success: boolean; message: string }> {
    const cards = loadLocalCards();
    const card = cards.find(c => c.card_uid.toLowerCase() === cardUid.toLowerCase().trim());

    if (!card) {
      return { success: false, message: 'Card UID not found. Please check the code printed on your NFC card or package.' };
    }

    if (card.status === 'active' && card.assigned_user_id && card.assigned_user_id !== userId) {
      return { success: false, message: 'This card has already been activated to another account. Contact support to transfer.' };
    }

    if (card.activation_pin !== activationPin.trim()) {
      return { success: false, message: 'Invalid 4-digit security PIN.' };
    }

    card.status = 'active';
    card.assigned_profile_id = profileId;
    card.assigned_user_id = userId;
    saveLocalCards(cards);

    // Also bind card UID into the profile
    const profiles = loadLocalProfiles();
    const prof = profiles.find(p => p.id === profileId);
    if (prof) {
      prof.card_uid = card.card_uid;
      saveLocalProfiles(profiles);
    }

    notifyUpdate({ type: 'card_activated', cardUid: card.card_uid, profileId });
    return { success: true, message: `Card ${card.card_uid} successfully activated and linked to profile!` };
  },

  // 1-Click Permanent Card Binding (when user is authenticated)
  async bindCardPermanently(cardUid: string, profileId: string, userId: string): Promise<{ success: boolean; message: string; profile?: NfcProfile }> {
    const cards = loadLocalCards();
    const cleanUid = cardUid.trim();
    let card = cards.find(c => c.card_uid.toLowerCase() === cleanUid.toLowerCase());

    if (!card) {
      // Auto-register card if it's a valid HTC hardware identifier
      card = {
        id: `card-reg-${Date.now()}`,
        card_uid: cleanUid.toUpperCase(),
        activation_pin: '0000',
        product_type: 'business_card',
        status: 'unactivated',
        created_at: new Date().toISOString()
      };
      cards.push(card);
    }

    if (card.status === 'active' && card.assigned_user_id && card.assigned_user_id !== userId) {
      return { success: false, message: 'This card has already been claimed by another user account.' };
    }

    card.status = 'active';
    card.assigned_profile_id = profileId;
    card.assigned_user_id = userId;
    saveLocalCards(cards);

    // Also bind card UID into the profile
    const profiles = loadLocalProfiles();
    const prof = profiles.find(p => p.id === profileId);
    if (prof) {
      prof.card_uid = card.card_uid;
      prof.is_unactivated = false;
      saveLocalProfiles(profiles);
    }

    // If Supabase is connected, update DB
    if (isSupabaseConfigured) {
      try {
        await (supabase.from('nfc_cards') as any).upsert({
          card_uid: card.card_uid,
          assigned_user_id: userId,
          assigned_profile_id: profileId,
          status: 'active',
          updated_at: new Date().toISOString()
        });
        await (supabase.from('profiles') as any).update({
          card_uid: card.card_uid
        }).eq('id', profileId);
      } catch (err) {
        console.warn('Supabase remote sync failed, saved locally:', err);
      }
    }

    notifyUpdate({ type: 'card_activated', cardUid: card.card_uid, profileId });
    return { 
      success: true, 
      message: `Card ${card.card_uid} permanently bound to your profile! Any tap will now display your live profile.`,
      profile: prof
    };
  },

  // Unbind / release a card
  async unbindCard(cardUid: string, userId: string): Promise<{ success: boolean; message: string }> {
    const cards = loadLocalCards();
    const card = cards.find(c => c.card_uid.toLowerCase() === cardUid.toLowerCase().trim());
    if (!card) {
      return { success: false, message: 'Card not found' };
    }
    if (card.assigned_user_id !== userId) {
      return { success: false, message: 'Unauthorized: you do not own this card' };
    }
    const previousProfileId = card.assigned_profile_id;
    card.status = 'unactivated';
    card.assigned_profile_id = undefined;
    card.assigned_user_id = undefined;
    saveLocalCards(cards);

    if (previousProfileId) {
      const profiles = loadLocalProfiles();
      const prof = profiles.find(p => p.id === previousProfileId);
      if (prof && prof.card_uid === card.card_uid) {
        prof.card_uid = undefined;
        saveLocalProfiles(profiles);
      }
    }

    notifyUpdate({ type: 'card_unbound', cardUid });
    return { success: true, message: `Card ${cardUid} has been released.` };
  }
};
