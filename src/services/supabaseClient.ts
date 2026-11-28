import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { NfcCard, NfcProfile, NfcUser, NfcUserRole } from '../types/nfc';
import { PRIMARY_ADMIN_EMAIL } from '../data/nfcSeedData';

/**
 * Role Hierarchy Helpers
 * - Super Admin: Avi Mistry (PRIMARY_ADMIN_EMAIL) or explicit 'super_admin' role
 * - Admin: 'admin' or Super Admin
 */
export function isSuperAdminUser(user?: Pick<NfcUser, 'role' | 'email'> | null): boolean {
  if (!user) return false;
  return (
    user.role === 'super_admin' ||
    user.email.trim().toLowerCase() === PRIMARY_ADMIN_EMAIL
  );
}

export function isAdminUser(user?: Pick<NfcUser, 'role' | 'email'> | null): boolean {
  if (!user) return false;
  return user.role === 'admin' || isSuperAdminUser(user);
}

export function normalizeUserRoleRecord<T extends Pick<NfcUser, 'role' | 'email'>>(user: T): T {
  if (user.email.trim().toLowerCase() === PRIMARY_ADMIN_EMAIL && user.role !== 'super_admin') {
    return { ...user, role: 'super_admin' as NfcUserRole };
  }
  return user;
}

function isRoleCheckConstraintError(err: any): boolean {
  if (!err) return false;
  const code = String(err.code || '');
  const msg = `${err.message || ''} ${err.details || ''} ${err.hint || ''}`.toLowerCase();
  return code === '23514' || (msg.includes('check constraint') && msg.includes('role'));
}

/**
 * Supabase Client Initialization
 * Reads credentials from Vite public environment variables (defined in .env / .env.example)
 * - VITE_SUPABASE_URL: Your project URL (e.g. https://your-project.supabase.co)
 * - VITE_SUPABASE_ANON_KEY: Your project public anon key (protected by Row Level Security)
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('http') &&
  !supabaseUrl.includes('placeholder')
);

const effectiveUrl = isSupabaseConfigured
  ? supabaseUrl
  : 'https://placeholder-project.supabase.co';
const effectiveKey = isSupabaseConfigured
  ? supabaseAnonKey
  : 'placeholder-anon-key';

// Primary Supabase client (persists authenticated user session)
export const supabase: SupabaseClient = createClient(effectiveUrl, effectiveKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Isolated non-persisting auth client used when Admins provision a new client account
// so creating a customer does NOT sign out the active Admin session.
const supabaseProvisionClient: SupabaseClient = createClient(effectiveUrl, effectiveKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

/**
 * Supabase Authentication Wrapper
 */
export const supabaseAuth = {
  async signIn(email: string, password: string): Promise<{ user: NfcUser | null; error?: string }> {
    if (!isSupabaseConfigured) return { user: null, error: 'Supabase not configured' };
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error || !data.user) {
        return { user: null, error: error?.message || 'Invalid email or password.' };
      }

      const cleanAuthEmail = (data.user.email || email).trim().toLowerCase();
      const isPrimaryOwner = cleanAuthEmail === PRIMARY_ADMIN_EMAIL;
      const existing = await supabaseUsers.getById(data.user.id);
      if (existing) {
        if (isPrimaryOwner && existing.role !== 'super_admin') {
          const promoted = await supabaseUsers.upsert({ ...existing, role: 'super_admin' });
          return { user: normalizeUserRoleRecord(promoted || { ...existing, role: 'super_admin' }) };
        }
        return { user: normalizeUserRoleRecord(existing) };
      }

      // Ensure corresponding row exists in public.users
      const metaName = (data.user.user_metadata?.full_name as string) || cleanAuthEmail.split('@')[0] || 'NFC Member';
      const defaultRole: NfcUserRole = isPrimaryOwner ? 'super_admin' : 'user';
      const created = await supabaseUsers.upsert({
        id: data.user.id,
        email: cleanAuthEmail,
        full_name: metaName,
        role: defaultRole,
        created_at: data.user.created_at || new Date().toISOString(),
      });

      return {
        user: normalizeUserRoleRecord(
          created || {
            id: data.user.id,
            email: cleanAuthEmail,
            full_name: metaName,
            role: defaultRole,
            created_at: data.user.created_at || new Date().toISOString(),
          }
        ),
      };
    } catch (err: any) {
      return { user: null, error: err?.message || 'Authentication failed.' };
    }
  },

  async signUp(
    email: string,
    password: string,
    fullName: string,
    _requestedRole: NfcUserRole = 'user'
  ): Promise<{ user: NfcUser | null; needsEmailConfirm?: boolean; error?: string }> {
    if (!isSupabaseConfigured) return { user: null, error: 'Supabase not configured' };
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = fullName.trim() || cleanEmail.split('@')[0];
      // Public self-registration is strictly 'user' except for the designated Super Admin email
      const effectiveRole: NfcUserRole = cleanEmail === PRIMARY_ADMIN_EMAIL ? 'super_admin' : 'user';

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName },
        },
      });
      if (error || !data.user) {
        return { user: null, error: error?.message || 'Could not create account.' };
      }

      // Supabase returns empty identities array if the email is already registered when email confirmation is on
      if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        return {
          user: null,
          error: 'This email is already registered in Supabase. Please use Sign In instead.',
        };
      }

      const userRecord: NfcUser = {
        id: data.user.id,
        email: cleanEmail,
        full_name: cleanName,
        role: effectiveRole,
        created_at: new Date().toISOString(),
      };

      // Only attempt direct public.users upsert if we have an active session (otherwise DB trigger handles it)
      const saved = data.session ? await supabaseUsers.upsert(userRecord) : null;
      return {
        user: normalizeUserRoleRecord(saved || userRecord),
        needsEmailConfirm: !data.session,
      };
    } catch (err: any) {
      return { user: null, error: err?.message || 'Registration failed.' };
    }
  },

  /**
   * Provisions a new client or admin user from the Admin Console without altering the active Admin's session.
   */
  async adminProvisionUser(
    email: string,
    password: string,
    fullName: string,
    role: 'user' | 'admin' = 'user',
    phone?: string
  ): Promise<{ user: NfcUser | null; needsEmailConfirm?: boolean; error?: string }> {
    if (!isSupabaseConfigured) return { user: null, error: 'Supabase not configured' };
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = fullName.trim() || cleanEmail.split('@')[0];
      const safeRole: NfcUserRole =
        cleanEmail === PRIMARY_ADMIN_EMAIL ? 'super_admin' : role === 'admin' ? 'admin' : 'user';

      const { data, error } = await supabaseProvisionClient.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName },
        },
      });
      if (error || !data.user) {
        return { user: null, error: error?.message || 'Failed to create account in Supabase Auth.' };
      }

      const userRecord: NfcUser = {
        id: data.user.id,
        email: cleanEmail,
        full_name: cleanName,
        role: safeRole,
        phone: phone?.trim() || undefined,
        created_at: new Date().toISOString(),
      };

      // Uses primary Admin/Super Admin session (authorized by RLS policies) to insert public.users row
      const saved = await supabaseUsers.upsert(userRecord);
      return {
        user: normalizeUserRoleRecord(saved || userRecord),
        needsEmailConfirm: !data.session,
      };
    } catch (err: any) {
      return { user: null, error: err?.message || 'Failed to provision user.' };
    }
  },

  async getSessionUser(): Promise<NfcUser | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session?.user) return null;
      const authUser = data.session.user;
      const cleanEmail = (authUser.email || '').trim().toLowerCase();
      const isPrimaryOwner = cleanEmail === PRIMARY_ADMIN_EMAIL;
      const dbUser = await supabaseUsers.getById(authUser.id);
      if (dbUser) {
        return normalizeUserRoleRecord(dbUser);
      }
      return {
        id: authUser.id,
        email: cleanEmail,
        full_name: (authUser.user_metadata?.full_name as string) || cleanEmail.split('@')[0] || 'Member',
        role: isPrimaryOwner ? 'super_admin' : 'user',
        created_at: authUser.created_at || new Date().toISOString(),
      };
    } catch {
      return null;
    }
  },

  async signOut(): Promise<void> {
    if (!isSupabaseConfigured) return;
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Supabase signOut warning:', err);
    }
  },
};

/**
 * Checks whether the required NFC tables exist in the connected Supabase database
 */
export const supabaseHealth = {
  async checkTables(): Promise<{ configured: boolean; tablesReady: boolean; missingTables: string[] }> {
    if (!isSupabaseConfigured) {
      return { configured: false, tablesReady: false, missingTables: [] };
    }
    const tables = ['users', 'profiles', 'nfc_cards', 'analytics'];
    const missing: string[] = [];
    for (const table of tables) {
      try {
        const { error } = await (supabase.from(table) as any).select('id').limit(1);
        if (
          error &&
          (error.code === '42P01' ||
            error.code === 'PGRST205' ||
            String(error.message || '').toLowerCase().includes('could not find the table') ||
            String(error.message || '').toLowerCase().includes('does not exist'))
        ) {
          missing.push(table);
        }
      } catch {
        // ignore transient network errors
      }
    }
    return {
      configured: true,
      tablesReady: missing.length === 0,
      missingTables: missing,
    };
  },
};

/**
 * High-Level CRUD Operations for Users Table
 */
export const supabaseUsers = {
  async getAll(): Promise<NfcUser[]> {
    if (!isSupabaseConfigured) return [];
    try {
      const { data, error } = await (supabase.from('users') as any)
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return ((data || []) as NfcUser[]).map((u) => normalizeUserRoleRecord(u));
    } catch (err) {
      console.warn('Supabase users.getAll error:', err);
      return [];
    }
  },

  async getById(id: string): Promise<NfcUser | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await (supabase.from('users') as any)
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return normalizeUserRoleRecord(data as NfcUser);
    } catch (err) {
      console.warn('Supabase users.getById error:', err);
      return null;
    }
  },

  async getByEmail(email: string): Promise<NfcUser | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await (supabase.from('users') as any)
        .select('*')
        .eq('email', email.trim().toLowerCase())
        .single();
      if (error) throw error;
      return normalizeUserRoleRecord(data as NfcUser);
    } catch (err) {
      console.warn('Supabase users.getByEmail error:', err);
      return null;
    }
  },

  async upsert(user: Partial<NfcUser> & { email: string }): Promise<NfcUser | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const cleanEmail = user.email.trim().toLowerCase();
      const desiredRole: NfcUserRole =
        cleanEmail === PRIMARY_ADMIN_EMAIL ? 'super_admin' : user.role || 'user';
      const payload = {
        id: user.id || `usr-${Date.now()}`,
        email: cleanEmail,
        full_name: user.full_name || cleanEmail.split('@')[0],
        role: desiredRole,
        phone: user.phone || null,
        created_at: user.created_at || new Date().toISOString(),
      };
      const { data, error } = await (supabase.from('users') as any)
        .upsert(payload)
        .select()
        .single();
      if (error) {
        // Live DB backward-compatibility: if existing check constraint only permits ('user','admin'),
        // persist 'admin' in DB while normalizing Avi Mistry to 'super_admin' in app state.
        if (desiredRole === 'super_admin' && isRoleCheckConstraintError(error)) {
          const fallbackRes = await (supabase.from('users') as any)
            .upsert({ ...payload, role: 'admin' })
            .select()
            .single();
          if (fallbackRes.error) throw fallbackRes.error;
          return normalizeUserRoleRecord(fallbackRes.data as NfcUser);
        }
        throw error;
      }
      return normalizeUserRoleRecord(data as NfcUser);
    } catch (err) {
      console.warn('Supabase users.upsert error:', err);
      return null;
    }
  },

  async update(id: string, updates: Partial<NfcUser>): Promise<NfcUser | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await (supabase.from('users') as any)
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) {
        if (updates.role === 'super_admin' && isRoleCheckConstraintError(error)) {
          const fallbackRes = await (supabase.from('users') as any)
            .update({ ...updates, role: 'admin' })
            .eq('id', id)
            .select()
            .single();
          if (fallbackRes.error) throw fallbackRes.error;
          return normalizeUserRoleRecord(fallbackRes.data as NfcUser);
        }
        throw error;
      }
      return normalizeUserRoleRecord(data as NfcUser);
    } catch (err) {
      console.warn('Supabase users.update error:', err);
      return null;
    }
  },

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
  },
};

/**
 * High-Level CRUD Operations for Profiles Table
 */
function isMissingColumnError(err: any, columnName: string): boolean {
  if (!err) return false;
  const code = String(err.code || '');
  const msg = `${err.message || ''} ${err.details || ''} ${err.hint || ''}`.toLowerCase();
  return (
    (code === '42703' || code === 'PGRST204' || msg.includes('schema cache') || msg.includes('does not exist')) &&
    msg.includes(columnName.toLowerCase())
  );
}

function normalizeSocialLinksArray(raw: any): NfcProfile['social_links'] {
  if (Array.isArray(raw)) {
    return raw.map((item, idx) => ({
      id: String(item?.id || `link-${idx + 1}`),
      platform: item?.platform || 'custom',
      title: String(item?.title || item?.platform || 'Link'),
      url: String(item?.url || ''),
      display_order: typeof item?.display_order === 'number' ? item.display_order : idx + 1,
      is_active: item?.is_active !== false,
    }));
  }
  if (typeof raw === 'string' && raw.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(raw);
      return normalizeSocialLinksArray(parsed);
    } catch {
      return [];
    }
  }
  return [];
}

async function hydrateLegacySocialLinks(rows: any[]): Promise<NfcProfile[]> {
  if (rows.length === 0) return [];
  // Check if any row lacks the embedded `social_links` JSONB column (legacy schema.sql layout)
  const needsLegacyJoin = rows.some((r) => r && !Object.prototype.hasOwnProperty.call(r, 'social_links'));
  let linksByProfileId: Record<string, NfcProfile['social_links']> = {};

  if (needsLegacyJoin) {
    try {
      const ids = rows.map((r) => r.id).filter(Boolean);
      const { data: legacyLinks, error } = await (supabase.from('social_links') as any)
        .select('*')
        .in('profile_id', ids)
        .order('display_order', { ascending: true });
      if (!error && Array.isArray(legacyLinks)) {
        for (const l of legacyLinks) {
          const pid = String(l.profile_id);
          if (!linksByProfileId[pid]) linksByProfileId[pid] = [];
          linksByProfileId[pid].push({
            id: String(l.id),
            platform: l.platform || 'custom',
            title: String(l.title || l.platform || 'Link'),
            url: String(l.url || ''),
            display_order: typeof l.display_order === 'number' ? l.display_order : linksByProfileId[pid].length + 1,
            is_active: l.is_active !== false,
          });
        }
      }
    } catch {
      // Legacy social_links table not present; fall back to empty array
    }
  }

  return rows.map((row) => ({
    ...row,
    social_links: Object.prototype.hasOwnProperty.call(row, 'social_links')
      ? normalizeSocialLinksArray(row.social_links)
      : linksByProfileId[String(row.id)] || [],
  })) as NfcProfile[];
}

async function syncLegacySocialLinksTable(
  profileId: string,
  links: NfcProfile['social_links']
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { error: delErr } = await (supabase.from('social_links') as any)
      .delete()
      .eq('profile_id', profileId);
    if (delErr) {
      return { ok: false, error: delErr.message };
    }
    if (links.length > 0) {
      const insertRows = links.map((l, idx) => ({
        profile_id: profileId,
        platform: l.platform || 'custom',
        title: l.title || l.platform || 'Link',
        url: l.url,
        display_order: typeof l.display_order === 'number' ? l.display_order : idx + 1,
        is_active: l.is_active !== false,
      }));
      const { error: insErr } = await (supabase.from('social_links') as any).insert(insertRows);
      if (insErr) {
        return { ok: false, error: insErr.message };
      }
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed syncing legacy social_links table.' };
  }
}

export const supabaseProfiles = {
  async getAll(userId?: string): Promise<NfcProfile[]> {
    if (!isSupabaseConfigured) return [];
    try {
      let query = (supabase.from('profiles') as any)
        .select('*')
        .order('created_at', { ascending: false });
      if (userId) {
        query = query.eq('user_id', userId);
      }
      const { data, error } = await query;
      if (error) throw error;
      return await hydrateLegacySocialLinks(data || []);
    } catch (err) {
      console.warn('Supabase profiles.getAll error:', err);
      return [];
    }
  },

  async getBySlug(slug: string): Promise<NfcProfile | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const cleanSlug = slug.trim().toLowerCase();
      const { data, error } = await (supabase.from('profiles') as any)
        .select('*')
        .eq('slug', cleanSlug)
        .single();
      if (error) throw error;
      const hydrated = await hydrateLegacySocialLinks(data ? [data] : []);
      return hydrated[0] || null;
    } catch {
      return null;
    }
  },

  async getById(id: string): Promise<NfcProfile | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const { data, error } = await (supabase.from('profiles') as any)
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      const hydrated = await hydrateLegacySocialLinks(data ? [data] : []);
      return hydrated[0] || null;
    } catch {
      return null;
    }
  },

  async upsertWithStatus(
    profile: NfcProfile
  ): Promise<{ data: NfcProfile | null; error?: string }> {
    if (!isSupabaseConfigured) {
      return { data: null, error: 'Supabase not configured' };
    }

    const {
      is_unactivated: _u,
      is_suspended: _s,
      suspended_reason: _sr,
      is_hosting_expired: _he,
      hosting_expires_at: _hea,
      ...dbProfile
    } = profile;

    const cleanLinks = normalizeSocialLinksArray(profile.social_links);
    const payload: Record<string, any> = {
      ...dbProfile,
      social_links: cleanLinks,
      updated_at: new Date().toISOString(),
    };

    let syncLegacyTable = false;

    const attemptWrite = async (body: Record<string, any>) => {
      const upsertRes = await (supabase.from('profiles') as any)
        .upsert(body)
        .select()
        .single();

      if (!upsertRes.error) return upsertRes;

      // If upsert hit an INSERT-policy block on an existing record, try direct UPDATE by id
      const errMsg = String(upsertRes.error.message || '').toLowerCase();
      if (
        body.id &&
        (upsertRes.error.code === '42501' || errMsg.includes('row-level security'))
      ) {
        const { id: _rowId, created_at: _createdAt, ...updateBody } = body;
        const updateRes = await (supabase.from('profiles') as any)
          .update(updateBody)
          .eq('id', body.id)
          .select()
          .single();
        if (!updateRes.error) return updateRes;
      }

      return upsertRes;
    };

    try {
      let currentPayload = { ...payload };
      let res = await attemptWrite(currentPayload);

      // Schema-resilient retries (up to 3 passes if theme_id, theme_mode, and/or social_links column is absent)
      for (let attempt = 0; attempt < 3 && res.error; attempt++) {
        let modified = false;
        if ('theme_id' in currentPayload && isMissingColumnError(res.error, 'theme_id')) {
          delete currentPayload.theme_id;
          modified = true;
        }
        if ('theme_mode' in currentPayload && isMissingColumnError(res.error, 'theme_mode')) {
          delete currentPayload.theme_mode;
          modified = true;
        }
        if ('social_links' in currentPayload && isMissingColumnError(res.error, 'social_links')) {
          delete currentPayload.social_links;
          syncLegacyTable = true;
          modified = true;
        }
        if (!modified) break;
        res = await attemptWrite(currentPayload);
      }

      if (res.error) {
        console.warn('Supabase profiles.upsertWithStatus error:', res.error);
        return {
          data: null,
          error: res.error.message || 'Could not sync profile changes to Supabase.',
        };
      }

      if (syncLegacyTable && res.data?.id) {
        const legacySync = await syncLegacySocialLinksTable(res.data.id, cleanLinks);
        if (!legacySync.ok) {
          console.warn('Legacy social_links table sync error:', legacySync.error);
          return {
            data: {
              ...(res.data as NfcProfile),
              theme_id: profile.theme_id,
              theme_mode: profile.theme_mode,
              social_links: cleanLinks,
            },
            error: `Profile saved, but social links table returned: ${legacySync.error}`,
          };
        }
      }

      const savedRow: NfcProfile = {
        ...(res.data as NfcProfile),
        theme_id: (res.data as any)?.theme_id || profile.theme_id,
        theme_mode: (res.data as any)?.theme_mode || profile.theme_mode,
        social_links: syncLegacyTable
          ? cleanLinks
          : normalizeSocialLinksArray((res.data as any)?.social_links ?? cleanLinks),
      };
      return { data: savedRow };
    } catch (err: any) {
      console.warn('Supabase profiles.upsertWithStatus exception:', err);
      return {
        data: null,
        error: err?.message || 'Unexpected error saving profile to Supabase.',
      };
    }
  },

  async upsert(profile: NfcProfile): Promise<NfcProfile | null> {
    const res = await this.upsertWithStatus(profile);
    return res.data;
  },

  async update(id: string, updates: Partial<NfcProfile>): Promise<NfcProfile | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const payload: Record<string, any> = {
        ...updates,
        updated_at: new Date().toISOString(),
      };
      let res = await (supabase.from('profiles') as any)
        .update(payload)
        .eq('id', id)
        .select()
        .single();

      for (let attempt = 0; attempt < 2 && res.error; attempt++) {
        let modified = false;
        if ('theme_id' in payload && isMissingColumnError(res.error, 'theme_id')) {
          delete payload.theme_id;
          modified = true;
        }
        if ('theme_mode' in payload && isMissingColumnError(res.error, 'theme_mode')) {
          delete payload.theme_mode;
          modified = true;
        }
        if (!modified) break;
        res = await (supabase.from('profiles') as any)
          .update(payload)
          .eq('id', id)
          .select()
          .single();
      }

      if (res.error) throw res.error;
      const hydrated = await hydrateLegacySocialLinks(res.data ? [res.data] : []);
      return hydrated[0] || null;
    } catch (err) {
      console.warn('Supabase profiles.update error:', err);
      return null;
    }
  },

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
  },
};

/**
 * High-Level CRUD Operations for NFC Hardware Cards Table (nfc_cards)
 */
export const supabaseCards = {
  async getAll(userId?: string): Promise<NfcCard[]> {
    if (!isSupabaseConfigured) return [];
    try {
      let query = (supabase.from('nfc_cards') as any)
        .select('*')
        .order('created_at', { ascending: false });
      if (userId) {
        query = query.eq('assigned_user_id', userId);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as NfcCard[];
    } catch (err) {
      console.warn('Supabase nfc_cards.getAll error:', err);
      return [];
    }
  },

  async getByUid(cardUid: string): Promise<NfcCard | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const cleanUid = cardUid.trim().toUpperCase();
      const { data, error } = await (supabase.from('nfc_cards') as any)
        .select('*')
        .ilike('card_uid', cleanUid)
        .single();
      if (error) throw error;
      return data as NfcCard;
    } catch {
      return null;
    }
  },

  async insertBatch(cards: NfcCard[]): Promise<NfcCard[]> {
    if (!isSupabaseConfigured || cards.length === 0) return [];
    try {
      const payload = cards.map((c) => ({
        id: c.id,
        card_uid: c.card_uid.toUpperCase(),
        activation_pin: c.activation_pin,
        product_type: c.product_type,
        assigned_profile_id: c.assigned_profile_id || null,
        assigned_user_id: c.assigned_user_id || null,
        status: c.status,
        activated_at: c.activated_at || null,
        hosting_expires_at: c.hosting_expires_at || null,
        suspended_reason: c.suspended_reason || null,
        batch_label: c.batch_label || null,
        created_at: c.created_at,
        updated_at: new Date().toISOString(),
      }));
      const { data, error } = await (supabase.from('nfc_cards') as any)
        .upsert(payload, { onConflict: 'card_uid' })
        .select();
      if (error) throw error;
      return (data || []) as NfcCard[];
    } catch (err) {
      console.warn('Supabase nfc_cards.insertBatch error:', err);
      return [];
    }
  },

  async upsert(card: NfcCard): Promise<NfcCard | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const payload = {
        id: card.id,
        card_uid: card.card_uid.toUpperCase(),
        activation_pin: card.activation_pin,
        product_type: card.product_type,
        assigned_profile_id: card.assigned_profile_id || null,
        assigned_user_id: card.assigned_user_id || null,
        status: card.status,
        activated_at: card.activated_at || null,
        hosting_expires_at: card.hosting_expires_at || null,
        suspended_reason: card.suspended_reason || null,
        batch_label: card.batch_label || null,
        created_at: card.created_at,
        updated_at: new Date().toISOString(),
      };
      const { data, error } = await (supabase.from('nfc_cards') as any)
        .upsert(payload, { onConflict: 'card_uid' })
        .select()
        .single();
      if (error) throw error;
      return data as NfcCard;
    } catch (err) {
      console.warn('Supabase nfc_cards.upsert error:', err);
      return null;
    }
  },

  async updateByUid(cardUid: string, updates: Partial<NfcCard>): Promise<NfcCard | null> {
    if (!isSupabaseConfigured) return null;
    try {
      const payload = {
        ...updates,
        updated_at: new Date().toISOString(),
      };
      const { data, error } = await (supabase.from('nfc_cards') as any)
        .update(payload)
        .ilike('card_uid', cardUid.trim().toUpperCase())
        .select()
        .single();
      if (error) throw error;
      return data as NfcCard;
    } catch (err) {
      console.warn('Supabase nfc_cards.updateByUid error:', err);
      return null;
    }
  },
};

/**
 * Supabase Storage Service
 */
export const supabaseStorage = {
  async uploadAvatar(
    file: File,
    profileId: string
  ): Promise<{ url: string; isRemote: boolean; error?: string }> {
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

        if (uploadError) throw uploadError;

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
        ? 'Saved locally (Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for cloud CDN hosting)'
        : 'Saved locally (Ensure public "avatars" bucket exists in Supabase Storage)',
    };
  },
};

/**
 * Supabase Analytics Entry Type & Service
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

export const supabaseAnalytics = {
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
        scanned_at: new Date().toISOString(),
      };
      const { error } = await (supabase.from('analytics') as any).insert(payload);
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase analytics.recordScan warning:', err);
      return false;
    }
  },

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
  },
};

/**
 * Complete Production SQL Schema + Row Level Security (RLS) + Storage Policies
 * Paste once into your Supabase Dashboard -> SQL Editor -> Run.
 */
export const SUPABASE_NFC_SCHEMA_SQL = `-- ============================================================================
-- HIGH-TECH ENTERPRISE — PRODUCTION NFC MANAGEMENT SYSTEM (SUPABASE SQL + RLS)
-- Paste into Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

-- 1. USERS TABLE (mirrors auth.users with RBAC role: 'super_admin' | 'admin' | 'user')
create table if not exists public.users (
  id text primary key,
  email text unique not null,
  full_name text not null,
  role text not null default 'user' check (role in ('user', 'admin', 'super_admin')),
  phone text,
  created_at timestamptz not null default now()
);

-- Upgrade existing role constraint cleanly to support 'super_admin'
alter table public.users drop constraint if exists users_role_check;
alter table public.users add constraint users_role_check check (role in ('user', 'admin', 'super_admin'));

-- 2. PROFILES TABLE (dynamic digital business cards, review stands, smart rings)
create table if not exists public.profiles (
  id text primary key,
  user_id text not null references public.users(id) on delete cascade,
  slug text unique not null,
  product_type text not null default 'business_card',
  full_name text not null,
  designation text default '',
  company_name text default '',
  bio text default '',
  avatar_url text default '',
  cover_url text default '',
  theme_id text default 'royal-gold',
  theme_mode text default 'dark',
  theme_color text default '#D4AF37',
  phone text default '',
  email text default '',
  website text default '',
  address text default '',
  google_review_url text,
  social_links jsonb not null default '[]'::jsonb,
  card_uid text,
  total_scans integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe idempotent column migrations for existing deployments
alter table public.profiles add column if not exists theme_id text default 'royal-gold';
alter table public.profiles add column if not exists theme_mode text default 'dark';
alter table public.profiles add column if not exists social_links jsonb not null default '[]'::jsonb;

-- 3. NFC CARDS INVENTORY & 3-YEAR FREE HOSTING TABLE
create table if not exists public.nfc_cards (
  id text primary key,
  card_uid text unique not null,
  activation_pin text not null,
  product_type text not null default 'business_card',
  assigned_profile_id text references public.profiles(id) on delete set null,
  assigned_user_id text references public.users(id) on delete set null,
  status text not null default 'unactivated' check (status in ('unactivated', 'active', 'suspended')),
  activated_at timestamptz,
  hosting_expires_at timestamptz,
  suspended_reason text,
  batch_label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. ANALYTICS TABLE (NFC antenna taps & Dynamic QR scan events)
create table if not exists public.analytics (
  id text primary key,
  profile_id text not null references public.profiles(id) on delete cascade,
  device_type text default 'mobile',
  referrer text default 'NFC Antenna Tap',
  user_agent text,
  scanned_at timestamptz not null default now()
);

create index if not exists idx_profiles_user_id on public.profiles(user_id);
create index if not exists idx_profiles_slug on public.profiles(slug);
create index if not exists idx_nfc_cards_uid on public.nfc_cards(card_uid);
create index if not exists idx_nfc_cards_user on public.nfc_cards(assigned_user_id);
create index if not exists idx_analytics_profile_time on public.analytics(profile_id, scanned_at desc);

-- 5. SECURITY HELPERS: Verify Super Admin (Avi Mistry) and Admin roles
create or replace function public.is_super_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid()::text
      and (role = 'super_admin' or lower(email) = 'avimistry48@gmail.com')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid()::text
      and (role in ('admin', 'super_admin') or lower(email) = 'avimistry48@gmail.com')
  );
$$;

-- 6. ENABLE ROW LEVEL SECURITY (RLS) ON ALL TABLES
alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.nfc_cards enable row level security;
alter table public.analytics enable row level security;

-- AUTO-SYNC NEW SUPABASE AUTH SIGNUPS INTO public.users
-- Automatically grants 'super_admin' role to Avi Mistry (avimistry48@gmail.com)
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  assigned_role text;
begin
  if lower(coalesce(new.email, '')) = 'avimistry48@gmail.com' then
    assigned_role := 'super_admin';
  else
    assigned_role := 'user';
  end if;

  insert into public.users (id, email, full_name, role, created_at)
  values (
    new.id::text,
    lower(new.email),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    assigned_role,
    now()
  )
  on conflict (id) do update
    set role = case when lower(excluded.email) = 'avimistry48@gmail.com' then 'super_admin' else public.users.role end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

-- USERS POLICIES (Only Super Admin can create/promote/demote Admins; Super Admin cannot be demoted)
drop policy if exists "Users read own row or admin reads all" on public.users;
create policy "Users read own row or admin reads all"
  on public.users for select
  using (auth.uid()::text = id or public.is_admin());

drop policy if exists "Users insert self as user or admin inserts any" on public.users;
create policy "Users insert self as user or admin inserts any"
  on public.users for insert
  with check (
    (auth.uid()::text = id and (role = 'user' or (lower(email) = 'avimistry48@gmail.com' and role in ('admin', 'super_admin'))))
    or (public.is_super_admin() and role in ('user', 'admin'))
    or (public.is_admin() and role = 'user')
  );

drop policy if exists "Users update own name or admin updates any" on public.users;
create policy "Users update own name or admin updates any"
  on public.users for update
  using (auth.uid()::text = id or public.is_admin())
  with check (
    (public.is_super_admin() and (lower(email) <> 'avimistry48@gmail.com' or role = 'super_admin'))
    or (public.is_admin() and lower(email) <> 'avimistry48@gmail.com' and role = 'user')
    or (auth.uid()::text = id and role = (select role from public.users where id = auth.uid()::text))
  );

-- PROFILES POLICIES
drop policy if exists "Public can read profiles for NFC tap resolution" on public.profiles;
create policy "Public can read profiles for NFC tap resolution"
  on public.profiles for select
  using (true);

drop policy if exists "Owners and admins can insert profiles" on public.profiles;
create policy "Owners and admins can insert profiles"
  on public.profiles for insert
  with check (auth.uid()::text = user_id or public.is_admin());

drop policy if exists "Owners and admins can update profiles" on public.profiles;
create policy "Owners and admins can update profiles"
  on public.profiles for update
  using (auth.uid()::text = user_id or public.is_admin());

drop policy if exists "Owners and admins can delete profiles" on public.profiles;
create policy "Owners and admins can delete profiles"
  on public.profiles for delete
  using (auth.uid()::text = user_id or public.is_admin());

-- NFC CARDS POLICIES
drop policy if exists "Public can resolve cards by UID" on public.nfc_cards;
create policy "Public can resolve cards by UID"
  on public.nfc_cards for select
  using (true);

drop policy if exists "Admins mint new NFC cards" on public.nfc_cards;
create policy "Admins mint new NFC cards"
  on public.nfc_cards for insert
  with check (public.is_admin());

drop policy if exists "Users claim blank or manage own cards; admins manage all" on public.nfc_cards;
create policy "Users claim blank or manage own cards; admins manage all"
  on public.nfc_cards for update
  using (
    public.is_admin()
    or assigned_user_id = auth.uid()::text
    or status = 'unactivated'
  );

drop policy if exists "Admins delete cards" on public.nfc_cards;
create policy "Admins delete cards"
  on public.nfc_cards for delete
  using (public.is_admin());

-- ANALYTICS POLICIES
drop policy if exists "Anyone can record NFC scan events" on public.analytics;
create policy "Anyone can record NFC scan events"
  on public.analytics for insert
  with check (true);

drop policy if exists "Profile owners and admins read analytics" on public.analytics;
create policy "Profile owners and admins read analytics"
  on public.analytics for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.profiles p
      where p.id = analytics.profile_id and p.user_id = auth.uid()::text
    )
  );

-- 7. STORAGE BUCKET FOR PROFILE AVATARS
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "Public avatar read" on storage.objects;
create policy "Public avatar read"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Authenticated avatar upload" on storage.objects;
create policy "Authenticated avatar upload"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.role() = 'authenticated');

-- 8. SUPER ADMIN AUTO-PROMOTION (AVI MISTRY)
-- avimistry48@gmail.com is permanently designated as 'super_admin'.
update public.users set role = 'super_admin' where lower(email) = 'avimistry48@gmail.com';
`;

export default supabase;
