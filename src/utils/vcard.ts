import { NfcProfile } from '../types/nfc';

/**
 * Escapes reserved characters for RFC 6350 / RFC 2426 vCard format
 */
function escapeVCard(str: string): string {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/**
 * Generates an RFC 6350 / RFC 2426 compliant vCard (VCF format 3.0)
 * dynamically populated with user's Supabase profile data.
 * Allows smartphones (iOS & Android) to import the contact in 1 tap.
 */
export function generateVCard(profile: NfcProfile): string {
  const cleanName = (profile.full_name || 'Smart Card Contact').trim();
  const nameParts = cleanName.split(/\s+/);
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
  const firstName = nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : cleanName;

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${escapeVCard(cleanName)}`,
    `N:${escapeVCard(lastName)};${escapeVCard(firstName)};;;`,
    profile.company_name ? `ORG:${escapeVCard(profile.company_name)}` : '',
    profile.designation ? `TITLE:${escapeVCard(profile.designation)}` : '',
    profile.phone ? `TEL;TYPE=CELL,VOICE,PREF:${profile.phone.replace(/[\s()-]/g, '')}` : '',
    profile.email ? `EMAIL;TYPE=WORK,INTERNET:${profile.email.trim()}` : '',
    profile.website ? `URL;TYPE=WORK:${profile.website.trim()}` : '',
    `URL;TYPE=NFC-Profile:https://hightechenterprise.xyz/${profile.slug}`,
  ];

  // Add social channels as X-SOCIALPROFILE
  if (profile.social_links && profile.social_links.length > 0) {
    profile.social_links.forEach(link => {
      if (link.is_active && link.url) {
        lines.push(`X-SOCIALPROFILE;TYPE=${link.platform}:${link.url}`);
      }
    });
  }

  if (profile.address) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCard(profile.address)};;;;`);
  }

  const noteDetails = [
    profile.bio ? profile.bio.trim() : '',
    profile.card_uid ? `NFC Hardware Card UID: ${profile.card_uid}` : '',
    `Digital Card: https://hightechenterprise.xyz/${profile.slug}`,
    'High-Tech Enterprise BD — Smart NFC Business Card'
  ].filter(Boolean).join('\n');

  if (noteDetails) {
    lines.push(`NOTE:${escapeVCard(noteDetails)}`);
  }

  if (profile.avatar_url && profile.avatar_url.startsWith('http')) {
    lines.push(`PHOTO;VALUE=URI:${profile.avatar_url}`);
  }

  lines.push('PRODID:-//High-Tech Enterprise BD//NFC Smart Business Platform v2.0//EN');
  lines.push(`REV:${new Date().toISOString()}`);
  lines.push('END:VCARD');

  return lines.filter(Boolean).join('\r\n');
}

/**
 * Backward compatibility alias for generateVCard
 */
export const generateVCardString = generateVCard;

/**
 * Triggers instant browser download of the .vcf contact file
 */
export function downloadVCard(profile: NfcProfile) {
  if (typeof window !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate([30, 40, 30]);
    } catch {}
  }

  const vcard = generateVCard(profile);
  const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  const safeFilename = (profile.slug || profile.full_name || 'contact')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_');
  link.setAttribute('download', `${safeFilename}.vcf`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

