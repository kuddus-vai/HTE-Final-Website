export type NfcProductType = 'business_card' | 'google_review' | 'social_share' | 'smart_ring';

export type NfcProfileThemeId =
  | 'royal-gold'
  | 'executive-banner'
  | 'atelier-portrait'
  | 'bento-modular'
  | 'swiss-monolith'
  | 'emerald-salon';

export type NfcProfileThemeMode = 'dark' | 'light';

export type HostingStatus = 'unactivated' | 'active' | 'expiring_soon' | 'expired';

export type NfcSocialPlatform =
  | 'whatsapp'
  | 'facebook'
  | 'messenger'
  | 'instagram'
  | 'linkedin'
  | 'youtube'
  | 'tiktok'
  | 'twitter'
  | 'threads'
  | 'telegram'
  | 'snapchat'
  | 'pinterest'
  | 'discord'
  | 'github'
  | 'behance'
  | 'dribbble'
  | 'spotify'
  | 'google_maps'
  | 'bkash'
  | 'nagad'
  | 'website'
  | 'custom';

export interface NfcSocialLink {
  id: string;
  platform: NfcSocialPlatform;
  title: string;
  url: string;
  display_order: number;
  is_active: boolean;
}

export interface NfcProfile {
  id: string;
  user_id: string;
  slug: string;
  product_type: NfcProductType;
  full_name: string;
  designation: string;
  company_name: string;
  bio: string;
  avatar_url: string;
  cover_url: string;
  theme_id?: NfcProfileThemeId;
  theme_mode?: NfcProfileThemeMode;
  theme_color: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  google_review_url?: string;
  social_links: NfcSocialLink[];
  card_uid?: string;
  total_scans: number;
  is_unactivated?: boolean;
  is_suspended?: boolean;
  suspended_reason?: string;
  is_hosting_expired?: boolean;
  hosting_expires_at?: string;
  created_at: string;
  updated_at: string;
}

export interface NfcCard {
  id: string;
  card_uid: string;
  activation_pin: string;
  product_type: NfcProductType;
  assigned_profile_id?: string;
  assigned_user_id?: string;
  status: 'unactivated' | 'active' | 'suspended';
  activated_at?: string;
  hosting_expires_at?: string;
  suspended_reason?: string;
  batch_label?: string;
  created_at: string;
  updated_at?: string;
}

export type NfcUserRole = 'user' | 'admin' | 'super_admin';

export interface NfcUser {
  id: string;
  email: string;
  full_name: string;
  role: NfcUserRole;
  phone?: string;
  created_at: string;
}

export interface ScanAnalyticsEntry {
  id: string;
  profile_id: string;
  scanned_at: string;
  device_type: 'mobile' | 'desktop';
  referrer: string;
}

export interface CardHostingInfo {
  status: HostingStatus;
  daysRemaining: number | null;
  activatedAtLabel: string;
  expiresAtLabel: string;
  percentRemaining: number;
}
