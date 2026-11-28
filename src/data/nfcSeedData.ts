import { NfcProfile, NfcCard, NfcUser } from '../types/nfc';

// Designated primary owner identity (email only — password is never hardcoded in source code)
export const PRIMARY_ADMIN_EMAIL = 'avimistry48@gmail.com';
export const PRIMARY_ADMIN_NAME = 'Avi Mistry';

// Initial seeded user directory (no hardcoded passwords — authentication uses Supabase Auth or local bcrypt setup)
export const INITIAL_NFC_USERS: NfcUser[] = [
  {
    id: 'usr-1',
    email: PRIMARY_ADMIN_EMAIL,
    full_name: PRIMARY_ADMIN_NAME,
    role: 'super_admin',
    phone: '+8801996921149',
    created_at: '2026-10-15T10:00:00Z'
  },
  {
    id: 'usr-2',
    email: 'tanzim@gridlabs.xyz',
    full_name: 'Dr. Tanzim Rahman',
    role: 'user',
    phone: '+8801711000000',
    created_at: '2026-10-20T10:00:00Z'
  }
];

// Initial pre-configured seed profiles for all 4 products
export const INITIAL_NFC_PROFILES: NfcProfile[] = [
  {
    id: 'prof-ceo-1',
    user_id: 'usr-1',
    slug: 'avimistry',
    product_type: 'business_card',
    full_name: 'Avi Mistry',
    designation: 'Founder & Principal Systems Architect',
    company_name: 'High-Tech Enterprise BD Ltd.',
    bio: 'Architecting 24/7 autonomous WhatsApp AI bots, sub-second web platforms, and NFC smart hardware systems in Savar, Dhaka.',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
    cover_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    theme_color: '#FF6B00',
    phone: '+8801996921149',
    email: 'hightechenterprisebd@gmail.com',
    website: 'https://hightechenterprise.xyz',
    address: 'Savar Headquarters, Dhaka 1217, Bangladesh',
    card_uid: 'HTC-CARD-9901',
    total_scans: 148,
    created_at: '2026-10-15T10:00:00Z',
    updated_at: '2026-11-01T14:20:00Z',
    social_links: [
      { id: 'l1', platform: 'whatsapp', title: 'WhatsApp Direct', url: 'https://wa.me/8801996921149', display_order: 1, is_active: true },
      { id: 'l2', platform: 'linkedin', title: 'LinkedIn Profile', url: 'https://linkedin.com', display_order: 2, is_active: true },
      { id: 'l3', platform: 'facebook', title: 'Facebook Page', url: 'https://facebook.com/HighTechEnterprise48', display_order: 3, is_active: true },
      { id: 'l4', platform: 'website', title: 'Agency Website', url: 'https://hightechenterprise.xyz', display_order: 4, is_active: true },
      { id: 'l5', platform: 'bkash', title: 'bKash Merchant Pay', url: 'https://shop.bkash.com', display_order: 5, is_active: true },
    ]
  },
  {
    id: 'prof-review-2',
    user_id: 'usr-1',
    slug: 'urban-beast-review',
    product_type: 'google_review',
    full_name: 'Urban Beast BD Storefront',
    designation: 'Customer Experience & Flagship Outlet',
    company_name: 'Urban Beast Streetwear',
    bio: 'Loved your drip? Tap to share a 5-star Google Review and receive an instant 10% discount coupon on your next outfit.',
    avatar_url: 'https://kuddus-vai.github.io/Urban-Beast-BD-/banners/702919686_1508813661029736_2615736338465446558_n.jpeg',
    cover_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&auto=format&fit=crop&q=80',
    theme_color: '#F59E0B',
    phone: '+8801996921149',
    email: 'support@urbanbeast.xyz',
    website: 'https://kuddus-vai.github.io/Urban-Beast-BD-/',
    address: 'Gulshan 2, Dhaka, Bangladesh',
    google_review_url: 'https://g.page/r/urban-beast-review/review',
    card_uid: 'HTC-STAND-3320',
    total_scans: 312,
    created_at: '2026-10-18T10:00:00Z',
    updated_at: '2026-11-04T12:00:00Z',
    social_links: [
      { id: 'l21', platform: 'instagram', title: 'Instagram @urbanbeast', url: 'https://instagram.com', display_order: 1, is_active: true },
      { id: 'l22', platform: 'facebook', title: 'Facebook VIP Community', url: 'https://facebook.com', display_order: 2, is_active: true },
      { id: 'l23', platform: 'whatsapp', title: 'VIP Support Hotline', url: 'https://wa.me/8801996921149', display_order: 3, is_active: true },
    ]
  },
  {
    id: 'prof-social-3',
    user_id: 'usr-2',
    slug: 'aumecho',
    product_type: 'social_share',
    full_name: 'AumEcho Creator Channel',
    designation: 'Vedic Media & Sacred Audio Sanctuary',
    company_name: 'AumEcho YouTube',
    bio: 'Atmospheric digital sanctuary with sacred Sanskrit mantras, Hindi bhajans, 108x Vedic japa counters, and tranquil audio streams.',
    avatar_url: 'https://storage.googleapis.com/gpt-engineer-file-uploads/CnE95iaVJRU3T3nDyvyFEzucYY92/social-images/social-1777315086034-AumEcho_thumbnail.webp',
    cover_url: 'https://images.unsplash.com/photo-1507692049790-de58290a4334?w=1200&auto=format&fit=crop&q=80',
    theme_color: '#E11D48',
    phone: '',
    email: 'contact@aumecho.pages.dev',
    website: 'https://aumecho-sanctuary.pages.dev/',
    address: 'Worldwide Creator Channel',
    card_uid: 'HTC-SHARE-7741',
    total_scans: 520,
    created_at: '2026-10-20T10:00:00Z',
    updated_at: '2026-11-06T09:15:00Z',
    social_links: [
      { id: 'l31', platform: 'youtube', title: 'YouTube Channel (Subscribe)', url: 'https://aumecho-sanctuary.pages.dev/', display_order: 1, is_active: true },
      { id: 'l32', platform: 'instagram', title: 'Daily Mantras Instagram', url: 'https://instagram.com', display_order: 2, is_active: true },
      { id: 'l33', platform: 'website', title: 'Web Audio Sanctuary', url: 'https://aumecho-sanctuary.pages.dev/', display_order: 3, is_active: true },
    ]
  },
  {
    id: 'prof-ring-4',
    user_id: 'usr-2',
    slug: 'smartring-vip',
    product_type: 'smart_ring',
    full_name: 'Dr. Tanzim Rahman',
    designation: 'Lead Robotics & IoT Systems Engineer',
    company_name: 'Autonomous Grid Labs',
    bio: 'Smart Ring tap: Instant SOS emergency badge, clinical credentials, and encrypted lab passkey.',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
    cover_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
    theme_color: '#06B6D4',
    phone: '+8801711000000',
    email: 'tanzim@gridlabs.xyz',
    website: 'https://hightechenterprise.xyz',
    address: 'Dhaka High-Tech Park, Bangladesh',
    card_uid: 'HTC-RING-5502',
    total_scans: 89,
    created_at: '2026-10-25T10:00:00Z',
    updated_at: '2026-11-07T11:45:00Z',
    social_links: [
      { id: 'l41', platform: 'whatsapp', title: 'Emergency WhatsApp Contact', url: 'https://wa.me/8801996921149', display_order: 1, is_active: true },
      { id: 'l42', platform: 'linkedin', title: 'Medical & IoT Research', url: 'https://linkedin.com', display_order: 2, is_active: true },
    ]
  }
];

export const INITIAL_NFC_CARDS: NfcCard[] = [
  {
    id: 'card-1',
    card_uid: 'HTC-CARD-9901',
    activation_pin: '8821',
    product_type: 'business_card',
    assigned_profile_id: 'prof-ceo-1',
    assigned_user_id: 'usr-1',
    status: 'active',
    activated_at: '2026-10-15T10:00:00Z',
    hosting_expires_at: '2029-10-15T10:00:00Z',
    batch_label: 'BATCH-2026-Q4',
    created_at: '2026-10-15T10:00:00Z'
  },
  {
    id: 'card-2',
    card_uid: 'HTC-STAND-3320',
    activation_pin: '4490',
    product_type: 'google_review',
    assigned_profile_id: 'prof-review-2',
    assigned_user_id: 'usr-1',
    status: 'active',
    activated_at: '2026-10-18T10:00:00Z',
    hosting_expires_at: '2029-10-18T10:00:00Z',
    batch_label: 'BATCH-2026-Q4',
    created_at: '2026-10-18T10:00:00Z'
  },
  {
    id: 'card-3',
    card_uid: 'HTC-SHARE-7741',
    activation_pin: '1299',
    product_type: 'social_share',
    assigned_profile_id: 'prof-social-3',
    assigned_user_id: 'usr-2',
    status: 'active',
    activated_at: '2026-10-20T10:00:00Z',
    hosting_expires_at: '2029-10-20T10:00:00Z',
    batch_label: 'BATCH-2026-Q4',
    created_at: '2026-10-20T10:00:00Z'
  },
  {
    id: 'card-4',
    card_uid: 'HTC-RING-5502',
    activation_pin: '9002',
    product_type: 'smart_ring',
    assigned_profile_id: 'prof-ring-4',
    assigned_user_id: 'usr-2',
    status: 'active',
    activated_at: '2023-12-10T10:00:00Z',
    hosting_expires_at: '2026-12-10T10:00:00Z',
    batch_label: 'BATCH-2023-EARLY',
    created_at: '2023-12-10T10:00:00Z'
  },
  // Blank cards ready for activation or pre-assignment
  {
    id: 'card-5',
    card_uid: 'HTC-BLANK-1001',
    activation_pin: '7732',
    product_type: 'business_card',
    status: 'unactivated',
    batch_label: 'STOCK-NOV-2026',
    created_at: '2026-11-01T10:00:00Z'
  },
  {
    id: 'card-6',
    card_uid: 'HTC-BLANK-2002',
    activation_pin: '6641',
    product_type: 'google_review',
    status: 'unactivated',
    batch_label: 'STOCK-NOV-2026',
    created_at: '2026-11-01T10:00:00Z'
  },
  {
    id: 'card-7',
    card_uid: 'HTC-BLANK-3003',
    activation_pin: '5518',
    product_type: 'smart_ring',
    status: 'unactivated',
    batch_label: 'STOCK-NOV-2026',
    created_at: '2026-11-01T10:00:00Z'
  }
];
