export type NfcProductType = 'business_card' | 'google_review' | 'social_share' | 'smart_ring';

export interface NfcSocialLink {
  id: string;
  platform: 'whatsapp' | 'facebook' | 'instagram' | 'linkedin' | 'youtube' | 'tiktok' | 'twitter' | 'github' | 'bkash' | 'nagad' | 'website' | 'custom';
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
  created_at: string;
}

export interface NfcUser {
  id: string;
  email: string;
  full_name: string;
  role: 'user' | 'admin';
  created_at: string;
}

export interface ScanAnalyticsEntry {
  id: string;
  profile_id: string;
  scanned_at: string;
  device_type: 'mobile' | 'desktop';
  referrer: string;
}
