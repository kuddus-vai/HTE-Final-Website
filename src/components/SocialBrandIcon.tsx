import React from 'react';
import { NfcSocialPlatform } from '../types/nfc';
import { Globe, Link2 } from 'lucide-react';

interface BrandStyleSpec {
  background: string;
  foreground: string;
  ring?: string;
}

export const SOCIAL_BRAND_STYLES: Record<NfcSocialPlatform, BrandStyleSpec> = {
  whatsapp: {
    background: '#25D366',
    foreground: '#FFFFFF',
  },
  facebook: {
    background: '#1877F2',
    foreground: '#FFFFFF',
  },
  messenger: {
    background: 'linear-gradient(135deg, #00B2FF 0%, #006AFF 52%, #A033FF 100%)',
    foreground: '#FFFFFF',
  },
  instagram: {
    background: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 52%, #8134AF 100%)',
    foreground: '#FFFFFF',
  },
  linkedin: {
    background: '#0A66C2',
    foreground: '#FFFFFF',
  },
  youtube: {
    background: '#FF0000',
    foreground: '#FFFFFF',
  },
  tiktok: {
    background: '#111114',
    foreground: '#FFFFFF',
    ring: 'rgba(255,255,255,0.22)',
  },
  twitter: {
    background: '#0F1419',
    foreground: '#FFFFFF',
    ring: 'rgba(255,255,255,0.22)',
  },
  threads: {
    background: '#101012',
    foreground: '#FFFFFF',
    ring: 'rgba(255,255,255,0.22)',
  },
  telegram: {
    background: '#229ED9',
    foreground: '#FFFFFF',
  },
  snapchat: {
    background: '#FFFC00',
    foreground: '#111111',
    ring: 'rgba(0,0,0,0.16)',
  },
  pinterest: {
    background: '#E60023',
    foreground: '#FFFFFF',
  },
  discord: {
    background: '#5865F2',
    foreground: '#FFFFFF',
  },
  github: {
    background: '#181717',
    foreground: '#FFFFFF',
    ring: 'rgba(255,255,255,0.22)',
  },
  behance: {
    background: '#1769FF',
    foreground: '#FFFFFF',
  },
  dribbble: {
    background: '#EA4C89',
    foreground: '#FFFFFF',
  },
  spotify: {
    background: '#1DB954',
    foreground: '#FFFFFF',
  },
  google_maps: {
    background: '#1A73E8',
    foreground: '#FFFFFF',
  },
  bkash: {
    background: '#E2136E',
    foreground: '#FFFFFF',
  },
  nagad: {
    background: 'linear-gradient(135deg, #F7941D 0%, #ED1C24 100%)',
    foreground: '#FFFFFF',
  },
  website: {
    background: '#0F172A',
    foreground: '#FFFFFF',
    ring: 'rgba(255,255,255,0.18)',
  },
  custom: {
    background: '#FF6B00',
    foreground: '#FFFFFF',
  },
};

export interface SocialBrandIconProps {
  platform: NfcSocialPlatform | string;
  className?: string;
}

/**
 * Authentic, zero-dependency inline SVG brand marks for all supported social,
 * messaging, portfolio, creator, and local payment platforms.
 */
export const SocialBrandIcon: React.FC<SocialBrandIconProps> = ({
  platform,
  className = 'w-4 h-4',
}) => {
  switch (platform) {
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.82 13.99c-.24.68-1.42 1.3-1.96 1.38-.5.08-1.15.11-1.85-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.06.91 2.21.08.15.13.32.02.52-.1.2-.15.32-.3.5-.15.17-.32.39-.45.52-.15.15-.3.31-.13.61.18.3.78 1.29 1.67 2.09 1.15 1.02 2.12 1.34 2.42 1.49.3.15.47.12.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.08.12.08.72-.16 1.4z" />
        </svg>
      );

    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M13.85 21v-7.98h2.68l.4-3.11h-3.08V7.92c0-.9.25-1.52 1.54-1.52h1.65V3.62c-.29-.04-1.27-.12-2.41-.12-2.39 0-4.02 1.46-4.02 4.13v2.28H7.93v3.11h2.68V21h3.24z" />
        </svg>
      );

    case 'messenger':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.14.26.35.27.57l.05 1.78c.02.57.61.94 1.13.71l1.98-.87c.17-.08.36-.09.54-.04.9.25 1.87.38 2.89.38 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2zm5.99 7.46-2.93 4.66c-.47.74-1.47.92-2.16.4l-2.34-1.75a.6.6 0 0 0-.72 0l-3.15 2.39c-.42.32-.97-.18-.69-.63l2.93-4.66c.47-.74 1.47-.92 2.16-.4l2.34 1.75c.21.16.51.16.72 0l3.15-2.39c.42-.32.97.18.69.63z" />
        </svg>
      );

    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.43.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.43.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.43-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.43-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07zm0 1.8c-3.15 0-3.52.01-4.77.07-.99.05-1.53.21-1.89.35-.47.18-.81.4-1.17.76-.36.36-.58.7-.76 1.17-.14.36-.3.9-.35 1.89-.06 1.25-.07 1.62-.07 4.77s.01 3.52.07 4.77c.05.99.21 1.53.35 1.89.18.47.4.81.76 1.17.36.36.7.58 1.17.76.36.14.9.3 1.89.35 1.25.06 1.62.07 4.77.07s3.52-.01 4.77-.07c.99-.05 1.53-.21 1.89-.35.47-.18.81-.4 1.17-.76.36-.36.58-.7.76-1.17.14-.36.3-.9.35-1.89.06-1.25.07-1.62.07-4.77s-.01-3.52-.07-4.77c-.05-.99-.21-1.53-.35-1.89a3.13 3.13 0 0 0-.76-1.17 3.13 3.13 0 0 0-1.17-.76c-.36-.14-.9-.3-1.89-.35-1.25-.06-1.62-.07-4.77-.07zm0 3.04a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 8.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zm6.4-8.4a1.17 1.17 0 1 1-2.34 0 1.17 1.17 0 0 1 2.34 0z" />
        </svg>
      );

    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM20.44 13.02c0-3.03-1.62-4.72-4.13-4.72-1.88 0-2.85 1.03-3.33 1.78V8.5H9.6c.04.98 0 11 0 11h3.38v-6.14c0-.33.03-.66.12-.9.26-.65.86-1.33 1.87-1.33 1.32 0 1.85 1 1.85 2.47V19.5h3.62v-6.48Z" />
        </svg>
      );

    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42a2.5 2.5 0 0 0-1.76 1.77C2 8.77 2 12 2 12s0 3.23.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.23 22 12 22 12s0-3.23-.42-4.81ZM10 15.05V8.95L15.2 12 10 15.05Z" />
        </svg>
      );

    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.13V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1Z" />
        </svg>
      );

    case 'twitter':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      );

    case 'threads':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M16.57 11.23c-.12-.06-.25-.11-.38-.16-.23-2.66-1.69-4.18-4.26-4.2-1.56-.01-2.85.64-3.65 1.84l1.55 1.07c.54-.82 1.38-1.04 2.09-1.03 1.08.01 1.86.44 2.24 1.24-.7-.12-1.46-.16-2.27-.11-2.29.13-3.77 1.46-3.67 3.31.05.94.52 1.75 1.32 2.28.68.45 1.55.67 2.46.62 1.21-.07 2.16-.53 2.82-1.36.5-.63.82-1.44.96-2.46.58.35 1 .81 1.24 1.36.4.93.42 2.46-.84 3.72-1.11 1.11-2.45 1.59-4.47 1.6-2.24-.02-3.93-.74-5.04-2.14-1.04-1.32-1.57-3.17-1.59-5.51.02-2.34.55-4.19 1.59-5.51 1.11-1.4 2.8-2.12 5.04-2.14 2.26.02 3.98.74 5.11 2.16.56.7.98 1.57 1.25 2.57l1.82-.48c-.34-1.26-.87-2.36-1.59-3.27-1.49-1.87-3.68-2.83-6.56-2.85h-.06c-2.87.02-5.03.98-6.48 2.85C3.78 6.84 3.12 9.1 3.1 11.99v.02c.02 2.89.68 5.15 2 6.81 1.45 1.87 3.61 2.83 6.48 2.85h.06c2.51-.02 4.3-.68 5.79-2.17 1.94-1.94 1.88-4.38 1.24-5.86-.46-1.06-1.25-1.9-2.1-2.41Zm-4.51 3.43c-1.02.06-2.08-.4-2.13-1.38-.04-.72.52-1.53 2.19-1.63.19-.01.38-.02.56-.02.61 0 1.18.06 1.69.17-.19 2.38-1.31 2.8-2.31 2.86Z" />
        </svg>
      );

    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M21.426 3.553a1.25 1.25 0 0 0-1.298-.202L2.88 10.22a1.25 1.25 0 0 0 .083 2.346l4.41 1.47 1.65 5.24a1.05 1.05 0 0 0 1.716.453l2.49-2.36 4.49 3.29a1.25 1.25 0 0 0 1.964-.74l2.24-15.13a1.25 1.25 0 0 0-.497-1.236Zm-4.13 4.35-7.17 6.44a.5.5 0 0 0-.15.27l-.38 2.41-.98-3.13 8.68-5.99Z" />
        </svg>
      );

    case 'snapchat':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12.06 3c-2.64 0-4.78 1.93-4.96 4.55-.04.58-.02 1.32.04 2.02-.28.14-.62.19-.94.08-.23-.08-.47-.12-.7-.12-.52 0-.96.31-1.05.77-.11.53.26 1.01.95 1.27.49.18.92.34 1.02.58.08.2-.08.6-.44 1.13-.76 1.12-1.82 1.88-2.99 2.13-.36.08-.6.38-.56.73.06.51.62.87 1.74 1.04.14.02.27.18.33.42.08.34.18.67.57.76.22.05.48.02.8-.02.4-.05.87-.1 1.4.02.63.14 1.22.52 1.87.93.75.48 1.59 1.01 2.9 1.01 1.31 0 2.15-.53 2.9-1.01.65-.41 1.24-.79 1.87-.93.53-.12 1-.07 1.4-.02.32.04.58.07.8.02.39-.09.49-.42.57-.76.06-.24.19-.4.33-.42 1.12-.17 1.68-.53 1.74-1.04.04-.35-.2-.65-.56-.73-1.17-.25-2.23-1.01-2.99-2.13-.36-.53-.52-.93-.44-1.13.1-.24.53-.4 1.02-.58.69-.26 1.06-.74.95-1.27-.09-.46-.53-.77-1.05-.77-.23 0-.47.04-.7.12-.32.11-.66.06-.94-.08.06-.7.08-1.44.04-2.02C16.84 4.93 14.7 3 12.06 3Z" />
        </svg>
      );

    case 'pinterest':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12.02 2C6.49 2 2 6.49 2 12.02c0 4.24 2.64 7.86 6.37 9.31-.09-.79-.17-2.01.04-2.88.18-.78 1.18-5.01 1.18-5.01s-.3-.6-.3-1.49c0-1.4.81-2.44 1.82-2.44.86 0 1.27.64 1.27 1.42 0 .86-.55 2.15-.83 3.35-.24 1 .5 1.81 1.48 1.81 1.78 0 3.15-1.88 3.15-4.58 0-2.4-1.72-4.07-4.18-4.07-2.85 0-4.52 2.14-4.52 4.35 0 .86.33 1.78.75 2.28.08.1.09.19.07.29-.08.32-.25 1-.28 1.14-.04.19-.15.23-.34.14-1.25-.58-2.03-2.41-2.03-3.88 0-3.16 2.29-6.06 6.61-6.06 3.47 0 6.17 2.47 6.17 5.78 0 3.45-2.18 6.23-5.2 6.23-1.01 0-1.97-.53-2.29-1.15l-.62 2.38c-.23.87-.84 1.96-1.25 2.63.94.29 1.94.45 2.97.45 5.53 0 10.02-4.49 10.02-10.02S17.55 2 12.02 2Z" />
        </svg>
      );

    case 'discord':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M19.84 5.38A16.5 16.5 0 0 0 15.72 4.1c-.18.32-.39.75-.53 1.09a15.2 15.2 0 0 0-4.58 0c-.14-.34-.36-.77-.54-1.09a16.4 16.4 0 0 0-4.12 1.28C3.35 9.28 2.65 13.09 3 16.84a16.6 16.6 0 0 0 5.05 2.56c.41-.56.77-1.15 1.08-1.78-.59-.22-1.16-.5-1.7-.82.14-.1.28-.21.41-.32 3.27 1.52 6.82 1.52 10.05 0 .14.11.27.22.41.32-.54.32-1.11.6-1.7.82.31.63.67 1.22 1.08 1.78a16.6 16.6 0 0 0 5.05-2.56c.41-4.35-.7-8.12-2.89-11.46ZM9.32 14.53c-.98 0-1.78-.9-1.78-2.01 0-1.1.78-2.01 1.78-2.01 1 0 1.8.91 1.78 2.01 0 1.11-.78 2.01-1.78 2.01Zm6.56 0c-.98 0-1.78-.9-1.78-2.01 0-1.1.78-2.01 1.78-2.01 1 0 1.8.91 1.78 2.01 0 1.11-.78 2.01-1.78 2.01Z" />
        </svg>
      );

    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12 2C6.48 2 2 6.58 2 12.24c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.21-3.37-1.21-.45-1.19-1.11-1.51-1.11-1.51-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.94c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.03 10.03 0 0 0 22 12.24C22 6.58 17.52 2 12 2Z" />
        </svg>
      );

    case 'behance':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M8.84 10.89c.93-.43 1.44-1.17 1.44-2.22 0-1.93-1.46-2.82-3.68-2.82H2v12.14h4.85c2.44 0 4.08-1.17 4.08-3.48 0-1.61-.79-2.97-2.09-3.62ZM4.61 7.82h1.76c.96 0 1.56.37 1.56 1.24 0 .89-.6 1.29-1.56 1.29H4.61V7.82Zm1.96 8.18H4.61v-3.54h1.99c1.14 0 1.78.52 1.78 1.75 0 1.29-.73 1.79-1.81 1.79ZM19.55 7.42h-4.78V5.95h4.78v1.47Zm-2.31 1.24c-2.82 0-4.77 2.02-4.77 4.84 0 2.97 1.85 4.82 4.84 4.82 2.13 0 3.74-.96 4.4-2.87h-2.34c-.33.76-1.06 1.15-1.97 1.15-1.39 0-2.29-.81-2.4-2.33h6.92c.13-3.44-1.71-5.61-4.68-5.61Zm-2.21 3.85c.17-1.22.99-2.02 2.21-2.02 1.27 0 2.04.77 2.15 2.02h-4.36Z" />
        </svg>
      );

    case 'dribbble':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="9.25" />
          <path d="M8.56 3.5c3.4 4.4 5.45 9.2 6.62 16.45" />
          <path d="M19.13 6.2c-2.64 3.2-6.8 5.1-16.12 4.9" />
          <path d="M21.05 13.1c-5.9-1.1-10.72.8-14.2 6.2" />
        </svg>
      );

    case 'spotify':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.58 14.42a.75.75 0 0 1-1.03.25c-2.82-1.72-6.38-2.11-10.57-1.15a.75.75 0 1 1-.33-1.46c4.59-1.05 8.53-.6 11.68 1.33.35.22.46.68.25 1.03Zm1.22-2.72a.94.94 0 0 1-1.29.31c-3.23-1.99-8.16-2.56-11.98-1.4a.94.94 0 0 1-.55-1.8c4.37-1.33 9.8-.68 13.51 1.6.44.27.58.85.31 1.29Zm.11-2.83C14.03 8.57 7.63 8.36 3.93 9.48a1.12 1.12 0 1 1-.65-2.15c4.25-1.29 11.32-1.04 15.79 1.61a1.12 1.12 0 0 1-1.16 1.93Z" />
        </svg>
      );

    case 'google_maps':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12 2.5c-3.87 0-7 3.13-7 7 0 5.02 6.13 11.31 6.39 11.58a.86.86 0 0 0 1.22 0C12.87 20.81 19 14.52 19 9.5c0-3.87-3.13-7-7-7Zm0 9.65a2.65 2.65 0 1 1 0-5.3 2.65 2.65 0 0 1 0 5.3Z" />
        </svg>
      );

    case 'bkash':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M3.2 4.6 10.6 13l2.6-6.2L3.2 4.6Zm8.2 9.2 6.9-3.1-3.8-4-3.1 7.1Zm.8 1.2 4.6 4.4 2.1-6.9-6.7 2.5Zm-1.7.4L5.6 19.6l6.7-2.8-1.8-1.4Zm9.1-5.2 1.6-2.4-2.9.6 1.3 1.8Z" />
        </svg>
      );

    case 'nagad':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12 2.75a9.25 9.25 0 1 0 9.25 9.25A9.26 9.26 0 0 0 12 2.75Zm3.52 13.72h-2.16l-3.22-4.88v4.88H8.2V7.53h2.13l3.25 4.9V7.53h1.94v8.94Z" />
        </svg>
      );

    case 'website':
      return <Globe className={className} />;

    default:
      return <Link2 className={className} />;
  }
};

export interface SocialBrandBadgeProps {
  platform: NfcSocialPlatform | string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  shape?: 'rounded' | 'circle';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SocialBrandBadgeProps['size']>, { box: string; icon: string }> = {
  xs: { box: 'w-6 h-6', icon: 'w-3.5 h-3.5' },
  sm: { box: 'w-7 h-7', icon: 'w-3.5 h-3.5' },
  md: { box: 'w-8 h-8', icon: 'w-4 h-4' },
  lg: { box: 'w-9 h-9', icon: 'w-4 h-4' },
};

/**
 * Renders the platform's authentic brand mark inside a calibrated high-contrast
 * badge container so every social logo pops crisply on both Dark and Light cards.
 */
export const SocialBrandBadge: React.FC<SocialBrandBadgeProps> = ({
  platform,
  size = 'md',
  shape = 'rounded',
  className = '',
}) => {
  const spec =
    SOCIAL_BRAND_STYLES[platform as NfcSocialPlatform] || SOCIAL_BRAND_STYLES.custom;
  const dims = SIZE_CLASSES[size];
  const radius = shape === 'circle' ? 'rounded-full' : 'rounded-xl';

  return (
    <span
      className={`${dims.box} ${radius} inline-flex items-center justify-center shrink-0 shadow-xs transition-transform ${className}`}
      style={{
        background: spec.background,
        color: spec.foreground,
        boxShadow: spec.ring ? `inset 0 0 0 1px ${spec.ring}` : undefined,
      }}
      aria-hidden="true"
    >
      <SocialBrandIcon platform={platform} className={dims.icon} />
    </span>
  );
};

export default SocialBrandIcon;
