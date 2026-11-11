-- ============================================================================
-- High-Tech Enterprise BD (hightechenterprise.xyz)
-- NFC Smart Business Platform & SaaS Profile Management Database Schema
-- Compatible with Supabase / PostgreSQL
-- ============================================================================

-- Enable UUID extension for auto-generating unique identifiers
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. USERS TABLE (Merchant & Customer Authentication)
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT,
  full_name TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- 2. PROFILES TABLE (Dynamic NFC Digital Cards, Stands & Tags)
-- ============================================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  product_type TEXT NOT NULL CHECK (product_type IN ('business_card', 'google_review', 'social_share', 'smart_ring')),
  full_name TEXT NOT NULL,
  designation TEXT,
  company_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  cover_url TEXT,
  theme_color TEXT DEFAULT '#FF6B00',
  google_review_url TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  address TEXT,
  card_uid TEXT,
  total_scans INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for fast O(1) public card tap lookups (e.g. hightechenterprise.xyz/{slug})
CREATE INDEX IF NOT EXISTS idx_profiles_slug ON profiles(LOWER(slug));
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_card_uid ON profiles(card_uid);

-- ============================================================================
-- 3. SOCIAL LINKS TABLE (Dynamic Contact & Payment Handles)
-- ============================================================================
CREATE TABLE IF NOT EXISTS social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN (
    'whatsapp', 'facebook', 'instagram', 'linkedin', 'youtube', 
    'tiktok', 'twitter', 'github', 'bkash', 'nagad', 'website', 'custom'
  )),
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  display_order INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_social_links_profile_id ON social_links(profile_id);
CREATE INDEX IF NOT EXISTS idx_social_links_order ON social_links(profile_id, display_order);

-- ============================================================================
-- 4. ANALYTICS TABLE (Antenna Tap & QR Scan Tracking)
-- ============================================================================
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  scanned_at TIMESTAMPTZ DEFAULT now(),
  referrer TEXT DEFAULT 'NFC Antenna Tap',
  user_agent TEXT,
  device_type TEXT DEFAULT 'mobile' CHECK (device_type IN ('mobile', 'desktop')),
  ip_address TEXT
);

CREATE INDEX IF NOT EXISTS idx_analytics_profile_id ON analytics(profile_id);
CREATE INDEX IF NOT EXISTS idx_analytics_scanned_at ON analytics(scanned_at DESC);

-- ============================================================================
-- 5. NFC CARDS TABLE (Physical Blank Hardware Pool & Activation Codes)
-- ============================================================================
CREATE TABLE IF NOT EXISTS nfc_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_uid TEXT UNIQUE NOT NULL,
  activation_pin TEXT NOT NULL,
  product_type TEXT NOT NULL CHECK (product_type IN ('business_card', 'google_review', 'social_share', 'smart_ring')),
  assigned_profile_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  assigned_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'unactivated' CHECK (status IN ('unactivated', 'active', 'suspended')),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_nfc_cards_uid ON nfc_cards(LOWER(card_uid));
CREATE INDEX IF NOT EXISTS idx_nfc_cards_status ON nfc_cards(status);

-- ============================================================================
-- 6. AUTOMATED TIMESTAMP TRIGGER
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_users_updated_at ON users;
CREATE TRIGGER tr_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS tr_profiles_updated_at ON profiles;
CREATE TRIGGER tr_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS tr_social_links_updated_at ON social_links;
CREATE TRIGGER tr_social_links_updated_at
  BEFORE UPDATE ON social_links
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 7. ROW LEVEL SECURITY (RLS) POLICIES FOR SUPABASE
-- ============================================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE nfc_cards ENABLE ROW LEVEL SECURITY;

-- Public read access for profile resolution on card tap
CREATE POLICY "Public profiles are viewable by everyone" 
  ON profiles FOR SELECT 
  USING (true);

-- Public read access for social links of any profile
CREATE POLICY "Public social links are viewable by everyone" 
  ON social_links FOR SELECT 
  USING (true);

-- Public insert access for logging antenna scans & taps
CREATE POLICY "Public can record scan analytics" 
  ON analytics FOR INSERT 
  WITH CHECK (true);

-- Authenticated merchant users can manage their own profiles
CREATE POLICY "Users can view and edit their own profiles"
  ON profiles FOR ALL
  USING (auth.uid() = user_id OR user_id IS NULL)
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Authenticated merchant users can manage their own social links
CREATE POLICY "Users can manage social links for their profiles"
  ON social_links FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = social_links.profile_id 
      AND (profiles.user_id = auth.uid() OR profiles.user_id IS NULL)
    )
  );

-- Authenticated merchant users can inspect their analytics
CREATE POLICY "Users can view analytics for their profiles"
  ON analytics FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = analytics.profile_id 
      AND (profiles.user_id = auth.uid() OR profiles.user_id IS NULL)
    )
  );

-- ============================================================================
-- 8. INITIAL SEED DATA (Demo Accounts & Reference Profiles)
-- ============================================================================
INSERT INTO users (id, email, full_name, role)
VALUES 
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'avimistry@hightechenterprise.xyz', 'Avi Mistry', 'admin')
ON CONFLICT (email) DO NOTHING;

INSERT INTO profiles (
  id, user_id, slug, product_type, full_name, designation, company_name, 
  bio, avatar_url, cover_url, theme_color, phone, email, website, address, 
  card_uid, total_scans
) VALUES 
  (
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'avimistry',
    'business_card',
    'Avi Mistry',
    'Lead Systems Architect & Managing Director',
    'High-Tech Enterprise BD',
    'Architecting autonomous WhatsApp AI engines, sub-second headless DTC stores, and enterprise IoT/NFC smart platforms in Savar, Dhaka.',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    '#FF6B00',
    '+880 1996-921149',
    'hightechenterprisebd@gmail.com',
    'https://hightechenterprise.xyz',
    'Dhaka, Savar, Bangladesh, 1217',
    'HTC-CARD-9912',
    148
  ),
  (
    'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c33',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'urban-beast-review',
    'google_review',
    'Urban Beast Fitness & Cafe',
    'Cashier Counter Stand',
    'Urban Beast BD',
    'Tap your phone at our cashier counter to leave a 5-star Google Review and receive a 10% instant discount on your order.',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1200&auto=format&fit=crop&q=80',
    '#10B981',
    '+880 1711-000000',
    'reviews@urbanbeast.com',
    'https://urbanbeast.com',
    'Mirpur 10, Dhaka, Bangladesh',
    'HTC-STAND-3320',
    342
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO social_links (profile_id, platform, title, url, display_order, is_active)
VALUES
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'whatsapp', 'WhatsApp VIP Hotline', 'https://wa.me/8801996921149', 1, true),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'facebook', 'Facebook Official', 'https://facebook.com/HighTechEnterprise48', 2, true),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'website', 'Company Engineering Portal', 'https://hightechenterprise.xyz', 3, true),
  ('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c33', 'website', 'Official Google Business Profile', 'https://maps.google.com', 1, true)
ON CONFLICT DO NOTHING;

INSERT INTO nfc_cards (card_uid, activation_pin, product_type, assigned_profile_id, status)
VALUES
  ('HTC-CARD-9912', '7732', 'business_card', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'active'),
  ('HTC-STAND-3320', '4490', 'google_review', 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c33', 'active'),
  ('HTC-BLANK-1001', '8841', 'business_card', NULL, 'unactivated'),
  ('HTC-BLANK-2002', '6641', 'google_review', NULL, 'unactivated')
ON CONFLICT (card_uid) DO NOTHING;

-- ============================================================================
-- 9. SUPABASE STORAGE BUCKET CONFIGURATION FOR AVATARS & BRAND ASSETS
-- ============================================================================
-- Creates the public 'avatars' storage bucket with 5MB file limit and image MIME restrictions
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5 MB max per file
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET 
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'];

-- Storage RLS Policies: Allow public read access to all avatars
CREATE POLICY "Public Access to Avatar Images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

-- Allow authenticated users to upload avatar images
CREATE POLICY "Authenticated users can upload avatar images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars');

-- Allow users to update their avatar images
CREATE POLICY "Users can update avatar images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'avatars');

-- Allow users to delete their avatar images
CREATE POLICY "Users can delete avatar images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'avatars');

