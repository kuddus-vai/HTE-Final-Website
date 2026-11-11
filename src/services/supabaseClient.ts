import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { NfcProfile, NfcUser } from '../types/nfc';

/**
 * Supabase Client Initialization
 * Reads credentials from environment variables (defined in .env / .env.example)
 * - VITE_SUPABASE_URL: Your project URL (e.g. https://your-project.supabase.co)
 * - VITE_SUPABASE_ANON_KEY: Your project public anon key
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Status flag indicating whether valid Supabase credentials have been injected
export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl.startsWith('http') && 
  !supabaseUrl.includes('placeholder')
);

// Fallback dummy credentials to prevent module crash when .env credentials are being configured
const effectiveUrl = isSupabaseConfigured 
  ? supabaseUrl 
  : 'https://placeholder-project.supabase.co';
const effectiveKey = isSupabaseConfigured 
  ? supabaseAnonKey 
  : 'placeholder-anon-key';

// Initialized Supabase client instance for database interactions
export const supabase: SupabaseClient = createClient(effectiveUrl, effectiveKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

/**
 * High-Level CRUD Operations for Users Table
 */
export const supabaseUsers = {
  // Read user by ID
  async getById(id: string): Promise<NfcUser | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await (supabase.from('users') as any)
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as NfcUser;
    } catch (err) {
      console.warn('Supabase users.getById error:', err);
      return null;
    }
  },

  // Read user by Email
  async getByEmail(email: string): Promise<NfcUser | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await (supabase.from('users') as any)
        .select('*')
        .eq('email', email.trim().toLowerCase())
        .single();
      if (error) throw error;
      return data as NfcUser;
    } catch (err) {
      console.warn('Supabase users.getByEmail error:', err);
      return null;
    }
  },

  // Insert or Upsert user
  async upsert(user: Partial<NfcUser> & { email: string }): Promise<NfcUser | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const payload = {
        id: user.id || `usr-${Date.now()}`,
        email: user.email.trim().toLowerCase(),
        full_name: user.full_name || user.email.split('@')[0],
        role: user.role || 'user',
        created_at: user.created_at || new Date().toISOString()
      };
      const { data, error } = await (supabase.from('users') as any)
        .upsert(payload)
        .select()
        .single();
      if (error) throw error;
      return data as NfcUser;
    } catch (err) {
      console.warn('Supabase users.upsert error:', err);
      return null;
    }
  },

  // Update user fields
  async update(id: string, updates: Partial<NfcUser>): Promise<NfcUser | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await (supabase.from('users') as any)
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as NfcUser;
    } catch (err) {
      console.warn('Supabase users.update error:', err);
      return null;
    }
  },

  // Delete user
  async delete(id: string): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const { error } = await (supabase.from('users') as any)
        .delete()
        .eq('id', id);
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase users.delete error:', err);
      return false;
    }
  }
};

/**
 * High-Level CRUD Operations for Profiles Table
 */
export const supabaseProfiles = {
  // Read all profiles (optionally filtered by user_id)
  async getAll(userId?: string): Promise<NfcProfile[]> {
    if (!isSupabaseConfigured) return [];
    try {
      let query = (supabase.from('profiles') as any).select('*').order('created_at', { ascending: false });
      if (userId) {
        query = query.eq('user_id', userId);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as NfcProfile[];
    } catch (err) {
      console.warn('Supabase profiles.getAll error:', err);
      return [];
    }
  },

  // Read single profile by unique URL slug (e.g. /avimistry)
  async getBySlug(slug: string): Promise<NfcProfile | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const cleanSlug = slug.trim().toLowerCase();
      const { data, error } = await (supabase.from('profiles') as any)
        .select('*')
        .eq('slug', cleanSlug)
        .single();
      if (error) throw error;
      return data as NfcProfile;
    } catch (err) {
      console.warn('Supabase profiles.getBySlug error:', err);
      return null;
    }
  },

  // Read single profile by ID
  async getById(id: string): Promise<NfcProfile | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await (supabase.from('profiles') as any)
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data as NfcProfile;
    } catch (err) {
      console.warn('Supabase profiles.getById error:', err);
      return null;
    }
  },

  // Insert or Upsert profile
  async upsert(profile: NfcProfile): Promise<NfcProfile | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const now = new Date().toISOString();
      const payload: NfcProfile = {
        ...profile,
        updated_at: now
      };
      const { data, error } = await (supabase.from('profiles') as any)
        .upsert(payload)
        .select()
        .single();
      if (error) throw error;
      return data as NfcProfile;
    } catch (err) {
      console.warn('Supabase profiles.upsert error:', err);
      return null;
    }
  },

  // Update specific fields of a profile
  async update(id: string, updates: Partial<NfcProfile>): Promise<NfcProfile | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const payload = {
        ...updates,
        updated_at: new Date().toISOString()
      };
      const { data, error } = await (supabase.from('profiles') as any)
        .update(payload)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as NfcProfile;
    } catch (err) {
      console.warn('Supabase profiles.update error:', err);
      return null;
    }
  },

  // Delete profile by ID
  async delete(id: string): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const { error } = await (supabase.from('profiles') as any)
        .delete()
        .eq('id', id);
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase profiles.delete error:', err);
      return false;
    }
  },

  // Increment total_scans counter
  async incrementScanCount(id: string, currentScans = 0): Promise<number | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const newCount = currentScans + 1;
      const { error } = await (supabase.from('profiles') as any)
        .update({ total_scans: newCount, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
      return newCount;
    } catch (err) {
      console.warn('Supabase profiles.incrementScanCount error:', err);
      return null;
    }
  }
};

/**
 * Supabase Storage Service
 * Handles uploading avatar images and media to the Supabase Storage 'avatars' bucket
 * with automatic fallback to local DataURL when remote credentials or bucket are pending
 */
export const supabaseStorage = {
  /**
   * Upload an avatar image file for an NFC profile
   * @param file User selected File object (e.g. JPG, PNG, WEBP)
   * @param profileId NFC profile ID or unique identifier
   */
  async uploadAvatar(
    file: File,
    profileId: string
  ): Promise<{ url: string; isRemote: boolean; error?: string }> {
    // 1. If Supabase credentials are configured, attempt upload to 'avatars' storage bucket
    if (isSupabaseConfigured) {
      try {
        const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const cleanProfileId = (profileId || 'user').replace(/[^a-zA-Z0-9_-]/g, '_');
        const filePath = `${cleanProfileId}-${Date.now()}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true,
            contentType: file.type || 'image/jpeg',
          });

        if (uploadError) {
          console.warn('Supabase Storage avatar upload warning:', uploadError.message);
          throw uploadError;
        }

        if (uploadData?.path) {
          const { data: publicUrlData } = supabase.storage
            .from('avatars')
            .getPublicUrl(uploadData.path);

          if (publicUrlData?.publicUrl) {
            return {
              url: publicUrlData.publicUrl,
              isRemote: true,
            };
          }
        }
      } catch (err: any) {
        console.warn('Falling back to local DataURL preview after Supabase upload attempt:', err?.message || err);
      }
    }

    // 2. Safe Fallback: Convert to DataURL for immediate preview & persistence
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Failed reading image file as data URL'));
      };
      reader.onerror = () => reject(reader.error || new Error('FileReader error'));
      reader.readAsDataURL(file);
    });

    return {
      url: dataUrl,
      isRemote: false,
      error: !isSupabaseConfigured 
        ? 'Using local storage (Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for cloud CDN hosting)' 
        : 'Saved locally (Ensure public "avatars" bucket is created in your Supabase project)'
    };
  }
};

/**
 * Supabase Analytics Entry Type
 */
export interface AnalyticsScanEntry {
  id: string;
  profile_id: string;
  scanned_at: string;
  referrer?: string;
  device_type?: 'mobile' | 'desktop';
  user_agent?: string;
  ip_address?: string;
}

/**
 * Supabase Analytics Service
 * Real-time antenna tap & QR scan event querying and persistence
 */
export const supabaseAnalytics = {
  // Record a scan event into the Supabase 'analytics' table
  async recordScan(entry: {
    profile_id: string;
    device_type?: 'mobile' | 'desktop';
    referrer?: string;
    user_agent?: string;
  }): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    try {
      const payload = {
        id: `scan-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        profile_id: entry.profile_id,
        device_type: entry.device_type || 'mobile',
        referrer: entry.referrer || 'NFC Antenna Tap',
        user_agent: entry.user_agent || (typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown'),
        scanned_at: new Date().toISOString()
      };
      const { error } = await (supabase.from('analytics') as any).insert(payload);
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase analytics.recordScan warning:', err);
      return false;
    }
  },

  // Query scans from the last 30 days for user-managed profiles
  async getScansLast30Days(profileIds?: string[] | string): Promise<AnalyticsScanEntry[]> {
    if (!isSupabaseConfigured) return [];
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const isoThreshold = thirtyDaysAgo.toISOString();

      let query = (supabase.from('analytics') as any)
        .select('*')
        .gte('scanned_at', isoThreshold)
        .order('scanned_at', { ascending: true });

      if (Array.isArray(profileIds) && profileIds.length > 0) {
        query = query.in('profile_id', profileIds);
      } else if (typeof profileIds === 'string' && profileIds) {
        query = query.eq('profile_id', profileIds);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as AnalyticsScanEntry[];
    } catch (err) {
      console.warn('Supabase analytics.getScansLast30Days error:', err);
      return [];
    }
  }
};

export default supabase;

