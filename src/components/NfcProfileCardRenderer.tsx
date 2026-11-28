import React from 'react';
import { NfcProfile, NfcProfileThemeMode, NfcSocialLink } from '../types/nfc';
import {
  resolveProfileThemeConfig,
  SOCIAL_PLATFORM_META,
  NfcProfilePalette,
  NfcProfileLayoutTheme,
} from '../data/nfcProfileThemes';
import { normalizeSocialLinkUrl, sanitizeExternalUrl } from '../services/nfcService';
import { SocialBrandIcon, SocialBrandBadge } from './SocialBrandIcon';
import {
  UserPlus,
  Globe,
  ExternalLink,
  Check,
  Copy,
  Phone,
  Mail,
  MapPin,
  Loader2,
  ArrowUpRight,
  Star,
  QrCode,
  Share2,
  Sun,
  Moon,
  ShieldCheck,
} from 'lucide-react';

const FALLBACK_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80';
const FALLBACK_REVIEW_AVATAR =
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80';

export interface NfcProfileCardRendererProps {
  profile: NfcProfile;
  mode?: NfcProfileThemeMode;
  compact?: boolean;
  onSaveContact: () => void;
  isSavingContact?: boolean;
  contactSaved?: boolean;
  onCopyLink?: () => void;
  copiedLink?: boolean;
  onOpenQr?: () => void;
  onToggleMode?: () => void;
}

/** Subtle custom geometric crest mark for the Royal Gold layout */
const RoyalCrestMark: React.FC<{ color: string; className?: string }> = ({
  color,
  className = 'w-8 h-5',
}) => (
  <svg
    viewBox="0 0 64 36"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M4 22H21M43 22H60"
      stroke={color}
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.7"
    />
    <path
      d="M32 5L39 18L32 31L25 18L32 5Z"
      stroke={color}
      strokeWidth="1.35"
    />
    <path
      d="M32 11L35.5 18L32 25L28.5 18L32 11Z"
      fill={color}
      opacity="0.88"
    />
    <circle cx="17" cy="22" r="1.4" fill={color} opacity="0.75" />
    <circle cx="47" cy="22" r="1.4" fill={color} opacity="0.75" />
  </svg>
);


export const NfcProfileCardRenderer: React.FC<NfcProfileCardRendererProps> = ({
  profile,
  mode,
  compact = false,
  onSaveContact,
  isSavingContact = false,
  contactSaved = false,
  onCopyLink,
  copiedLink = false,
  onOpenQr,
  onToggleMode,
}) => {
  const { layout, mode: activeMode, palette } = resolveProfileThemeConfig(profile, mode);

  const activeSocialLinks = (Array.isArray(profile.social_links) ? profile.social_links : [])
    .filter((l) => l.is_active)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

  const cleanPhone = (profile.phone || '').replace(/[^0-9]/g, '');
  const existingWhatsappLink = activeSocialLinks.find((l) => l.platform === 'whatsapp')?.url;
  const whatsappHref = sanitizeExternalUrl(
    existingWhatsappLink
      ? normalizeSocialLinkUrl('whatsapp', existingWhatsappLink)
      : cleanPhone
        ? `https://wa.me/${cleanPhone}?text=Hi%20${encodeURIComponent(profile.full_name || 'there')},%20I%20connected%20via%20your%20NFC%20Smart%20Card!`
        : 'https://wa.me/8801996921149',
    'https://wa.me/8801996921149'
  );

  const websiteHref = sanitizeExternalUrl(
    profile.website?.trim(),
    `https://hightechenterprise.xyz/${profile.slug}`
  );
  const reviewHref = sanitizeExternalUrl(
    profile.google_review_url || profile.website,
    'https://maps.google.com'
  );

  const avatarSrc =
    profile.avatar_url ||
    (profile.product_type === 'google_review' ? FALLBACK_REVIEW_AVATAR : FALLBACK_AVATAR);

  const handleAvatarError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = 'true';
    img.src =
      profile.product_type === 'google_review' ? FALLBACK_REVIEW_AVATAR : FALLBACK_AVATAR;
  };

  // Top-right utility buttons (Light/Dark visitor toggle, QR, Share/Copy)
  const renderUtilityButtons = (extraClass = '') => (
    <div className={`flex items-center gap-1.5 ${extraClass}`}>
      {onToggleMode && (
        <button
          type="button"
          onClick={onToggleMode}
          className={`${compact ? 'w-7 h-7' : 'w-10 h-10'} rounded-xl flex items-center justify-center transition-colors active:scale-95 cursor-pointer ${palette.topActionBtnClass}`}
          title={activeMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label={activeMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {activeMode === 'dark' ? (
            <Sun className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          ) : (
            <Moon className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          )}
        </button>
      )}
      {onOpenQr && (
        <button
          type="button"
          onClick={onOpenQr}
          className={`${compact ? 'w-7 h-7' : 'w-10 h-10'} rounded-xl flex items-center justify-center transition-colors active:scale-95 cursor-pointer ${palette.topActionBtnClass}`}
          title="Show QR Code"
          aria-label="Show QR Code"
        >
          <QrCode className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        </button>
      )}
      {onCopyLink && (
        <button
          type="button"
          onClick={onCopyLink}
          className={`${
            compact ? 'h-7 px-2 text-[10px]' : 'w-10 h-10'
          } rounded-xl flex items-center justify-center gap-1 transition-colors active:scale-95 cursor-pointer font-mono ${palette.topActionBtnClass}`}
          title="Copy Profile Link"
          aria-label="Copy Profile Link"
        >
          {copiedLink ? (
            <Check className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} text-emerald-500`} />
          ) : compact ? (
            <>
              <Copy className="w-3 h-3 opacity-80" />
              <span className="max-w-[78px] truncate">/{profile.slug}</span>
            </>
          ) : (
            <Share2 className="w-4 h-4" />
          )}
        </button>
      )}
    </div>
  );

  // Reusable Save Contact label
  const renderSaveContactInner = (short = false) => {
    if (contactSaved) {
      return (
        <>
          <Check className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          <span>{short ? 'Saved' : 'Contact Saved to Phone'}</span>
        </>
      );
    }
    if (isSavingContact) {
      return (
        <>
          <Loader2 className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} animate-spin`} />
          <span>{short ? 'Saving...' : 'Generating .vcf...'}</span>
        </>
      );
    }
    return (
      <>
        <UserPlus className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        <span>{short ? 'Save Contact' : 'Save Contact'}</span>
      </>
    );
  };

  // =========================================================================
  // SPECIALIZED GOOGLE REVIEW STAND PRESET (Honors Active Layout + Light/Dark)
  // =========================================================================
  if (profile.product_type === 'google_review') {
    const isGold = layout.id === 'royal-gold';
    return (
      <div
        className={`relative rounded-[2rem] overflow-hidden transition-colors duration-300 ${palette.cardShellClass}`}
      >
        {isGold && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-[1.5rem] border"
            style={{ borderColor: palette.borderHex }}
          />
        )}

        <div className={`${compact ? 'p-5' : 'p-7'} relative z-10 text-center space-y-5`}>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[10px] font-mono uppercase tracking-[0.16em] ${palette.sectionLabelClass}`}
            >
              Google Review Stand
            </span>
            {renderUtilityButtons()}
          </div>

          {isGold && (
            <div className="flex justify-center pt-0.5">
              <RoyalCrestMark color={palette.accentHex} className="w-10 h-5" />
            </div>
          )}

          <div className="flex justify-center">
            <div
              className={`${compact ? 'w-20 h-20' : 'w-24 h-24'} ${
                layout.id === 'emerald-salon'
                  ? 'rounded-t-full rounded-b-2xl'
                  : isGold || layout.id === 'swiss-monolith'
                    ? 'rounded-full'
                    : 'rounded-2xl'
              } p-[2.5px] ${palette.avatarFrameClass}`}
              style={{ background: palette.avatarRingStyle }}
            >
              <img
                src={avatarSrc}
                alt={profile.full_name}
                onError={handleAvatarError}
                className={`w-full h-full object-cover ${
                  layout.id === 'emerald-salon'
                    ? 'rounded-t-full rounded-b-[13px]'
                    : isGold || layout.id === 'swiss-monolith'
                      ? 'rounded-full'
                      : 'rounded-[13px]'
                }`}
              />
            </div>
          </div>

          <div className="space-y-1">
            <h1 className={`${compact ? 'text-2xl' : 'text-3xl'} leading-tight ${palette.nameClass}`}>
              {profile.full_name || 'Your Business'}
            </h1>
            {profile.company_name && (
              <p className={`text-xs font-mono uppercase tracking-[0.14em] ${palette.designationClass}`}>
                {profile.company_name}
              </p>
            )}
          </div>

          <div className="flex items-center justify-center gap-1.5">
            {[...Array(5)].map((_, idx) => (
              <Star key={idx} className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} ${palette.reviewStarClass}`} />
            ))}
          </div>

          <p
            className={`${compact ? 'text-[11px] p-3' : 'text-sm p-4'} leading-relaxed rounded-2xl ${palette.bioSurfaceClass}`}
          >
            {profile.bio ||
              'Your feedback helps our team grow and guides future guests. Tap below to share your review on Google.'}
          </p>

          <div className="space-y-2.5 pt-1">
            <a
              href={reviewHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full ${compact ? 'min-h-[42px] text-xs' : 'min-h-[50px] text-sm'} px-5 rounded-2xl border font-semibold flex items-center justify-center gap-2 transition-transform active:scale-[0.98]`}
              style={palette.primaryCtaStyle}
            >
              <Star className="w-4 h-4 fill-current shrink-0" />
              <span>Leave a 5-Star Google Review</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
            </a>

            <button
              type="button"
              onClick={onSaveContact}
              disabled={isSavingContact}
              className={`w-full ${compact ? 'min-h-[40px] text-xs' : 'min-h-[46px] text-xs'} px-4 rounded-2xl font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${palette.secondaryBtnClass}`}
            >
              {renderSaveContactInner()}
            </button>
          </div>
        </div>

        <CardFooter palette={palette} layout={layout} mode={activeMode} compact={compact} />
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 1: ROYAL GOLD — Gold Foil Frame & Editorial Crest (Centered)
  // =========================================================================
  if (layout.id === 'royal-gold') {
    return (
      <div
        className={`relative rounded-[2rem] overflow-hidden text-left transition-colors duration-300 ${palette.cardShellClass}`}
      >
        {/* Subtle Gold Foil Inner Hairline Frame + Corner Ticks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[1.5rem] border z-0"
          style={{ borderColor: palette.borderHex }}
        >
          <span
            className="absolute -top-[1px] -left-[1px] w-3.5 h-3.5 border-t-2 border-l-2 rounded-tl-[1.5rem]"
            style={{ borderColor: palette.accentHex }}
          />
          <span
            className="absolute -top-[1px] -right-[1px] w-3.5 h-3.5 border-t-2 border-r-2 rounded-tr-[1.5rem]"
            style={{ borderColor: palette.accentHex }}
          />
          <span
            className="absolute -bottom-[1px] -left-[1px] w-3.5 h-3.5 border-b-2 border-l-2 rounded-bl-[1.5rem]"
            style={{ borderColor: palette.accentHex }}
          />
          <span
            className="absolute -bottom-[1px] -right-[1px] w-3.5 h-3.5 border-b-2 border-r-2 rounded-br-[1.5rem]"
            style={{ borderColor: palette.accentHex }}
          />
        </div>

        {/* Soft Top Atmospheric Gold Wash */}
        <div className={`relative z-10 ${palette.headerTintClass} ${compact ? 'px-5 pt-5 pb-4' : 'px-7 pt-6 pb-5'}`}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span
              className={`text-[10px] font-mono uppercase tracking-[0.18em] truncate ${palette.accentTextClass}`}
            >
              {profile.card_uid ? profile.card_uid : 'Signature Edition'}
            </span>
            {renderUtilityButtons()}
          </div>

          {/* Geometric Crest Emblem */}
          <div className="flex justify-center mb-3">
            <RoyalCrestMark color={palette.accentHex} className={compact ? 'w-10 h-5' : 'w-12 h-6'} />
          </div>

          {/* Double-Bezel Centered Circular Portrait */}
          <div className="flex justify-center">
            <div
              className={`${compact ? 'w-22 h-22' : 'w-28 h-28'} rounded-full p-[2.5px] ${palette.avatarFrameClass}`}
              style={{ background: palette.avatarRingStyle }}
            >
              <div
                className="w-full h-full rounded-full p-[3px]"
                style={{ backgroundColor: palette.surfaceBgHex }}
              >
                <img
                  src={avatarSrc}
                  alt={profile.full_name}
                  onError={handleAvatarError}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Centered Editorial Serif Typography */}
          <div className="text-center mt-4 space-y-1.5">
            <h1
              className={`${compact ? 'text-[26px]' : 'text-[34px]'} leading-[1.08] flex items-center justify-center gap-1.5 ${palette.nameClass}`}
            >
              <span>{profile.full_name || 'Your Name'}</span>
              <ShieldCheck className={`w-4 h-4 shrink-0 ${palette.accentTextClass}`} />
            </h1>
            <p className={`text-xs uppercase tracking-[0.16em] font-semibold ${palette.designationClass}`}>
              {[profile.designation, profile.company_name].filter(Boolean).join(' · ')}
            </p>
            <div className="flex items-center justify-center pt-1">
              <span
                className="h-[1px] w-16 block"
                style={{
                  background: `linear-gradient(90deg, transparent 0%, ${palette.accentHex} 50%, transparent 100%)`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className={`relative z-10 ${compact ? 'px-5 pb-4 space-y-3.5' : 'px-7 pb-6 space-y-4'}`}>
          {profile.bio && (
            <p className={`text-center ${compact ? 'text-[11px]' : 'text-sm'} leading-relaxed ${palette.bioClass}`}>
              {profile.bio}
            </p>
          )}

          {/* Brushed Gold Primary Ribbon + Symmetric Tiles */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onSaveContact}
              disabled={isSavingContact}
              className={`w-full ${compact ? 'min-h-[42px] text-xs' : 'min-h-[48px] text-sm'} px-5 rounded-xl border font-semibold tracking-wide flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer`}
              style={palette.primaryCtaStyle}
            >
              {renderSaveContactInner()}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${compact ? 'min-h-[40px] text-xs' : 'min-h-[46px] text-xs'} px-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95 ${palette.secondaryBtnClass}`}
              >
                <SocialBrandIcon platform="whatsapp" className={`w-4 h-4 shrink-0 ${palette.accentTextClass}`} />
                <span className="truncate">WhatsApp</span>
              </a>
              <a
                href={websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${compact ? 'min-h-[40px] text-xs' : 'min-h-[46px] text-xs'} px-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95 ${palette.secondaryBtnClass}`}
              >
                <Globe className={`w-4 h-4 shrink-0 ${palette.accentTextClass}`} />
                <span className="truncate">Website</span>
              </a>
            </div>
          </div>

          {/* Direct Contact Details */}
          {(profile.phone || profile.email) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {profile.phone && (
                <a
                  href={`tel:${profile.phone}`}
                  className={`${compact ? 'px-2.5 py-2 text-[10px]' : 'px-3 py-2.5 text-xs'} rounded-xl font-mono flex items-center justify-center gap-2 transition-colors ${palette.contactTileClass}`}
                >
                  <Phone className={`w-3.5 h-3.5 shrink-0 ${palette.accentTextClass}`} />
                  <span className="truncate">{profile.phone}</span>
                </a>
              )}
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className={`${compact ? 'px-2.5 py-2 text-[10px]' : 'px-3 py-2.5 text-xs'} rounded-xl font-mono flex items-center justify-center gap-2 transition-colors ${palette.contactTileClass}`}
                >
                  <Mail className={`w-3.5 h-3.5 shrink-0 ${palette.accentTextClass}`} />
                  <span className="truncate">{profile.email}</span>
                </a>
              )}
            </div>
          )}

          {/* Bordered Gold-Accented Social Channels */}
          {activeSocialLinks.length > 0 && (
            <div className={`pt-3.5 border-t space-y-2 ${palette.dividerClass}`}>
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-mono uppercase tracking-[0.16em] ${palette.sectionLabelClass}`}>
                  Private Channels
                </span>
                <span className={`text-[10px] font-mono ${palette.sectionLabelClass}`}>
                  {activeSocialLinks.length} linked
                </span>
              </div>
              <div className={`space-y-2 ${compact ? 'max-h-36 overflow-y-auto pr-0.5' : ''}`}>
                {activeSocialLinks.map((link) => {
                  const safeHref = normalizeSocialLinkUrl(link.platform, link.url);
                  const platformLabel = SOCIAL_PLATFORM_META[link.platform]?.label || link.platform;
                  return (
                    <a
                      key={link.id}
                      href={safeHref || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${compact ? 'px-3 py-2' : 'px-3.5 py-3'} rounded-xl transition-all flex items-center justify-between group ${palette.socialRowClass}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <SocialBrandBadge
                          platform={link.platform}
                          size={compact ? 'sm' : 'lg'}
                          shape="rounded"
                          className="group-hover:scale-105"
                        />
                        <div className="min-w-0">
                          <div className={`${compact ? 'text-xs' : 'text-sm'} font-semibold truncate ${palette.socialTitleClass}`}>
                            {link.title}
                          </div>
                          <div className={`text-[10px] font-mono uppercase tracking-wider ${palette.socialSubClass}`}>
                            {platformLabel}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${palette.socialArrowClass}`} />
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {profile.address && (
            <div className={`pt-2 flex items-center justify-center gap-1.5 text-[11px] font-mono ${palette.metaClass}`}>
              <MapPin className={`w-3.5 h-3.5 shrink-0 ${palette.accentTextClass}`} />
              <span className="truncate">{profile.address}</span>
            </div>
          )}
        </div>

        <CardFooter palette={palette} layout={layout} mode={activeMode} compact={compact} />
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 2: EXECUTIVE BANNER — Wide Cover Header & Corporate Grid
  // =========================================================================
  if (layout.id === 'executive-banner') {
    return (
      <div
        className={`relative rounded-[2rem] overflow-hidden text-left transition-colors duration-300 ${palette.cardShellClass}`}
      >
        {/* Scenic Cover Banner */}
        <div className={`relative ${compact ? 'h-26' : 'h-36'} w-full overflow-hidden`}>
          {profile.cover_url ? (
            <img
              src={profile.cover_url}
              alt="Profile Cover"
              className={`w-full h-full object-cover ${activeMode === 'light' ? 'opacity-90' : 'opacity-75'}`}
            />
          ) : (
            <div className="w-full h-full" style={{ background: palette.coverFallbackStyle }} />
          )}
          <div className={`absolute inset-0 ${palette.coverScrimClass}`} />
          <div className="absolute top-3 right-3 z-10">{renderUtilityButtons()}</div>
        </div>

        {/* Overlapping Left-Aligned Square Portrait & Corporate Header */}
        <div className={`${compact ? 'px-5 pb-4 -mt-11 space-y-3.5' : 'px-6 pb-6 -mt-14 space-y-4'} relative z-10`}>
          <div className="flex items-end justify-between gap-3">
            <div
              className={`${compact ? 'w-20 h-20' : 'w-24 h-24'} rounded-2xl p-[2.5px] ${palette.avatarFrameClass}`}
              style={{ background: palette.avatarRingStyle }}
            >
              <img
                src={avatarSrc}
                alt={profile.full_name}
                onError={handleAvatarError}
                className="w-full h-full rounded-[13px] object-cover"
              />
            </div>
            <span className={`text-[10px] font-mono uppercase tracking-[0.14em] pb-1 ${palette.metaClass}`}>
              {profile.card_uid ? profile.card_uid : 'NFC Active'}
            </span>
          </div>

          <div className="space-y-1">
            <h1 className={`${compact ? 'text-[22px]' : 'text-[28px]'} leading-tight flex items-center gap-1.5 ${palette.nameClass}`}>
              <span className="truncate">{profile.full_name || 'Your Name'}</span>
              <ShieldCheck className={`w-4 h-4 shrink-0 ${palette.accentTextClass}`} />
            </h1>
            <p className={`text-xs sm:text-sm font-semibold ${palette.designationClass}`}>
              {profile.designation || 'Executive'}
              {profile.company_name ? (
                <span className={`font-normal ${palette.metaClass}`}> · {profile.company_name}</span>
              ) : null}
            </p>
          </div>

          {profile.bio && (
            <div className={`${compact ? 'p-3 text-[11px]' : 'p-4 text-sm'} rounded-2xl leading-relaxed ${palette.bioSurfaceClass}`}>
              <p className={compact ? 'line-clamp-3' : ''}>{profile.bio}</p>
            </div>
          )}

          {/* Full-width Primary CTA + 2-Col Secondary */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onSaveContact}
              disabled={isSavingContact}
              className={`w-full ${compact ? 'min-h-[42px] text-xs' : 'min-h-[48px] text-sm'} px-5 rounded-xl border font-semibold flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer`}
              style={palette.primaryCtaStyle}
            >
              {renderSaveContactInner()}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${compact ? 'min-h-[40px] text-xs' : 'min-h-[46px] text-xs'} px-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95 ${palette.secondaryBtnClass}`}
              >
                <SocialBrandIcon platform="whatsapp" className={`w-4 h-4 shrink-0 ${palette.accentTextClass}`} />
                <span className="truncate">WhatsApp</span>
              </a>
              <a
                href={websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${compact ? 'min-h-[40px] text-xs' : 'min-h-[46px] text-xs'} px-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95 ${palette.secondaryBtnClass}`}
              >
                <Globe className={`w-4 h-4 shrink-0 ${palette.accentTextClass}`} />
                <span className="truncate">Website</span>
              </a>
            </div>
          </div>

          {(profile.phone || profile.email) && (
            <div className="grid grid-cols-2 gap-2">
              {profile.phone && (
                <a
                  href={`tel:${profile.phone}`}
                  className={`${compact ? 'px-2.5 py-2 text-[10px]' : 'px-3 py-2.5 text-xs'} rounded-xl font-mono flex items-center gap-1.5 transition-colors ${palette.contactTileClass}`}
                >
                  <Phone className={`w-3.5 h-3.5 shrink-0 ${palette.accentTextClass}`} />
                  <span className="truncate">{profile.phone}</span>
                </a>
              )}
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className={`${compact ? 'px-2.5 py-2 text-[10px]' : 'px-3 py-2.5 text-xs'} rounded-xl font-mono flex items-center gap-1.5 transition-colors ${palette.contactTileClass}`}
                >
                  <Mail className={`w-3.5 h-3.5 shrink-0 ${palette.accentTextClass}`} />
                  <span className="truncate">{profile.email}</span>
                </a>
              )}
            </div>
          )}

          {activeSocialLinks.length > 0 && (
            <div className={`pt-3.5 border-t space-y-2 ${palette.dividerClass}`}>
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-mono uppercase tracking-[0.14em] ${palette.sectionLabelClass}`}>
                  Connected Channels
                </span>
                <span className={`text-[10px] font-mono ${palette.sectionLabelClass}`}>
                  {activeSocialLinks.length} active
                </span>
              </div>
              <div className={`space-y-2 ${compact ? 'max-h-36 overflow-y-auto pr-0.5' : ''}`}>
                {activeSocialLinks.map((link) => {
                  const safeHref = normalizeSocialLinkUrl(link.platform, link.url);
                  const platformLabel = SOCIAL_PLATFORM_META[link.platform]?.label || link.platform;
                  return (
                    <a
                      key={link.id}
                      href={safeHref || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${compact ? 'px-3 py-2' : 'px-3.5 py-3'} rounded-xl transition-all flex items-center justify-between group ${palette.socialRowClass}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <SocialBrandBadge
                          platform={link.platform}
                          size={compact ? 'sm' : 'lg'}
                          shape="rounded"
                          className="group-hover:scale-105"
                        />
                        <div className="min-w-0">
                          <div className={`${compact ? 'text-xs' : 'text-sm'} font-semibold truncate ${palette.socialTitleClass}`}>
                            {link.title}
                          </div>
                          <div className={`text-[10px] font-mono uppercase tracking-wider ${palette.socialSubClass}`}>
                            {platformLabel}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${palette.socialArrowClass}`} />
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {profile.address && (
            <div className={`pt-2 border-t flex items-center gap-1.5 text-[11px] font-mono ${palette.dividerClass} ${palette.metaClass}`}>
              <MapPin className="w-3.5 h-3.5 shrink-0 opacity-75" />
              <span className="truncate">{profile.address}</span>
            </div>
          )}
        </div>

        <CardFooter palette={palette} layout={layout} mode={activeMode} compact={compact} />
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 3: ATELIER PORTRAIT — Magazine-Cover Full-Bleed Portrait Hero
  // =========================================================================
  if (layout.id === 'atelier-portrait') {
    return (
      <div
        className={`relative rounded-[2rem] overflow-hidden text-left transition-colors duration-300 ${palette.cardShellClass}`}
      >
        {/* Full-Bleed Editorial Hero Portrait with Calibrated Dark Bottom Scrim */}
        <div className={`relative ${compact ? 'h-56' : 'h-72'} w-full overflow-hidden`}>
          <img
            src={avatarSrc}
            alt={profile.full_name}
            onError={handleAvatarError}
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,10,12,0.28) 0%, rgba(10,10,12,0.12) 38%, rgba(10,10,12,0.88) 100%)',
            }}
          />

          {/* Top Bar Floating Inside Hero */}
          <div className="absolute top-3 left-4 right-3 flex items-center justify-between gap-2 z-10">
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/85 drop-shadow-xs">
              {profile.company_name || 'Atelier'}
            </span>
            {renderUtilityButtons()}
          </div>

          {/* Editorial Serif Name Anchored on Lower Hero Edge */}
          <div className={`absolute bottom-0 inset-x-0 ${compact ? 'px-5 pb-4' : 'px-6 pb-5'} z-10`}>
            <h1
              className={`font-['Cormorant_Garamond',Georgia,serif] font-semibold tracking-tight text-white ${
                compact ? 'text-[30px]' : 'text-[38px]'
              } leading-[1.04]`}
            >
              {profile.full_name || 'Your Name'}
            </h1>
            <p className="text-xs sm:text-sm text-[#EAD2A9] font-medium mt-1">
              {[profile.designation, profile.address?.split(',')[0]].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>

        {/* Body Content */}
        <div className={`${compact ? 'px-5 py-4 space-y-3.5' : 'px-6 py-5 space-y-4'}`}>
          {/* 4-Icon Circular Quick Action Dock */}
          <div className="grid grid-cols-4 gap-2">
            <a
              href={profile.phone ? `tel:${profile.phone}` : '#'}
              className={`${compact ? 'py-2.5' : 'py-3'} rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors active:scale-95 ${palette.iconActionClass}`}
              title="Call"
            >
              <Phone className="w-4 h-4" />
              <span className={`text-[10px] font-semibold ${palette.socialTitleClass}`}>Call</span>
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`${compact ? 'py-2.5' : 'py-3'} rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors active:scale-95 ${palette.iconActionClass}`}
              title="WhatsApp"
            >
              <SocialBrandIcon platform="whatsapp" className="w-4 h-4" />
              <span className={`text-[10px] font-semibold ${palette.socialTitleClass}`}>Chat</span>
            </a>
            <a
              href={profile.email ? `mailto:${profile.email}` : '#'}
              className={`${compact ? 'py-2.5' : 'py-3'} rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors active:scale-95 ${palette.iconActionClass}`}
              title="Email"
            >
              <Mail className="w-4 h-4" />
              <span className={`text-[10px] font-semibold ${palette.socialTitleClass}`}>Email</span>
            </a>
            <a
              href={websiteHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`${compact ? 'py-2.5' : 'py-3'} rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors active:scale-95 ${palette.iconActionClass}`}
              title="Website"
            >
              <Globe className="w-4 h-4" />
              <span className={`text-[10px] font-semibold ${palette.socialTitleClass}`}>Web</span>
            </a>
          </div>

          {/* Full-width Save Contact CTA */}
          <button
            type="button"
            onClick={onSaveContact}
            disabled={isSavingContact}
            className={`w-full ${compact ? 'min-h-[42px] text-xs' : 'min-h-[48px] text-sm'} px-5 rounded-2xl border font-semibold flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer`}
            style={palette.primaryCtaStyle}
          >
            {renderSaveContactInner()}
          </button>

          {/* Editorial Bio */}
          {profile.bio && (
            <p className={`${compact ? 'text-[11px]' : 'text-sm'} leading-relaxed ${palette.bioClass}`}>
              {profile.bio}
            </p>
          )}

          {/* 2-Column Tiled Social Grid */}
          {activeSocialLinks.length > 0 && (
            <div className={`pt-3.5 border-t space-y-2.5 ${palette.dividerClass}`}>
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-mono uppercase tracking-[0.16em] ${palette.sectionLabelClass}`}>
                  Portfolio &amp; Links
                </span>
                <span className={`text-[10px] font-mono ${palette.sectionLabelClass}`}>
                  {activeSocialLinks.length}
                </span>
              </div>
              <div className={`grid grid-cols-2 gap-2 ${compact ? 'max-h-40 overflow-y-auto pr-0.5' : ''}`}>
                {activeSocialLinks.map((link) => {
                  const safeHref = normalizeSocialLinkUrl(link.platform, link.url);
                  const platformLabel = SOCIAL_PLATFORM_META[link.platform]?.label || link.platform;
                  return (
                    <a
                      key={link.id}
                      href={safeHref || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${compact ? 'p-2.5' : 'p-3.5'} rounded-2xl transition-all flex flex-col justify-between gap-2.5 group ${palette.socialRowClass}`}
                    >
                      <div className="flex items-center justify-between">
                        <SocialBrandBadge
                          platform={link.platform}
                          size="md"
                          shape="rounded"
                          className="group-hover:scale-105"
                        />
                        <ArrowUpRight className={`w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${palette.socialArrowClass}`} />
                      </div>
                      <div className="min-w-0">
                        <div className={`text-xs font-semibold truncate ${palette.socialTitleClass}`}>
                          {link.title}
                        </div>
                        <div className={`text-[9px] font-mono uppercase tracking-wider truncate ${palette.socialSubClass}`}>
                          {platformLabel}
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {profile.address && (
            <div className={`pt-2 flex items-center gap-1.5 text-[11px] font-mono ${palette.metaClass}`}>
              <MapPin className="w-3.5 h-3.5 shrink-0 opacity-75" />
              <span className="truncate">{profile.address}</span>
            </div>
          )}
        </div>

        <CardFooter palette={palette} layout={layout} mode={activeMode} compact={compact} />
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 4: BENTO MODULAR — Bannerless Asymmetric Studio Grid
  // =========================================================================
  if (layout.id === 'bento-modular') {
    return (
      <div
        className={`relative rounded-[2rem] overflow-hidden text-left transition-colors duration-300 ${palette.cardShellClass}`}
      >
        <div className={`${compact ? 'p-4 space-y-2.5' : 'p-5 space-y-3'}`}>
          {/* Top Utility Strip */}
          <div className="flex items-center justify-between gap-2 px-1">
            <span className={`text-[10px] font-mono uppercase tracking-[0.14em] truncate ${palette.sectionLabelClass}`}>
              /{profile.slug}
            </span>
            {renderUtilityButtons()}
          </div>

          {/* Row 1: Asymmetric Bento Identity (Square Portrait col-span-1 + Identity Tile col-span-2) */}
          <div className="grid grid-cols-3 gap-2.5">
            <div
              className="col-span-1 aspect-square rounded-2xl overflow-hidden p-[2px]"
              style={{ background: palette.avatarRingStyle }}
            >
              <img
                src={avatarSrc}
                alt={profile.full_name}
                onError={handleAvatarError}
                className="w-full h-full rounded-[14px] object-cover"
              />
            </div>

            <div className={`col-span-2 rounded-2xl ${compact ? 'p-3' : 'p-4'} flex flex-col justify-between ${palette.bioSurfaceClass}`}>
              <div className="space-y-0.5">
                <h1 className={`${compact ? 'text-[18px]' : 'text-[22px]'} leading-tight flex items-center gap-1.5 ${palette.nameClass}`}>
                  <span className="truncate">{profile.full_name || 'Your Name'}</span>
                  <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${palette.accentTextClass}`} />
                </h1>
                <p className={`text-xs font-semibold truncate ${palette.designationClass}`}>
                  {profile.designation || 'Founder'}
                </p>
              </div>
              {profile.company_name && (
                <p className={`text-[11px] font-mono truncate pt-1 ${palette.metaClass}`}>
                  {profile.company_name}
                </p>
              )}
            </div>
          </div>

          {/* Row 2: Bio Bento Cell */}
          {profile.bio && (
            <div className={`rounded-2xl ${compact ? 'p-3 text-[11px]' : 'p-4 text-xs sm:text-sm'} leading-relaxed ${palette.bioSurfaceClass}`}>
              <p className={compact ? 'line-clamp-3' : ''}>{profile.bio}</p>
            </div>
          )}

          {/* Row 3: Asymmetric Split Action Bento (Save Contact col-span-3 + Stacked WhatsApp/Web col-span-2) */}
          <div className="grid grid-cols-5 gap-2.5">
            <button
              type="button"
              onClick={onSaveContact}
              disabled={isSavingContact}
              className={`col-span-3 rounded-2xl border p-3.5 font-semibold flex flex-col items-start justify-between gap-3 text-left transition-transform active:scale-[0.98] cursor-pointer ${
                compact ? 'min-h-[82px] text-xs' : 'min-h-[96px] text-sm'
              }`}
              style={palette.primaryCtaStyle}
            >
              <span className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                {contactSaved ? (
                  <Check className="w-4 h-4" />
                ) : isSavingContact ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <UserPlus className="w-4 h-4" />
                )}
              </span>
              <span className="leading-tight">
                {contactSaved ? 'Saved to Phone' : isSavingContact ? 'Generating...' : 'Save Contact'}
              </span>
            </button>

            <div className="col-span-2 flex flex-col gap-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex-1 min-h-[42px] px-3 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95 ${palette.secondaryBtnClass}`}
              >
                <SocialBrandIcon platform="whatsapp" className={`w-3.5 h-3.5 shrink-0 ${palette.accentTextClass}`} />
                <span className="truncate">WhatsApp</span>
              </a>
              <a
                href={websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex-1 min-h-[42px] px-3 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-95 ${palette.secondaryBtnClass}`}
              >
                <Globe className={`w-3.5 h-3.5 shrink-0 ${palette.accentTextClass}`} />
                <span className="truncate">Website</span>
              </a>
            </div>
          </div>

          {/* Row 4: Modular Direct Contact Tiles */}
          {(profile.phone || profile.email) && (
            <div className="grid grid-cols-2 gap-2">
              {profile.phone && (
                <a
                  href={`tel:${profile.phone}`}
                  className={`${compact ? 'p-2.5 text-[10px]' : 'p-3 text-xs'} rounded-2xl font-mono flex items-center gap-2 transition-colors ${palette.contactTileClass}`}
                >
                  <Phone className={`w-3.5 h-3.5 shrink-0 ${palette.accentTextClass}`} />
                  <span className="truncate">{profile.phone}</span>
                </a>
              )}
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className={`${compact ? 'p-2.5 text-[10px]' : 'p-3 text-xs'} rounded-2xl font-mono flex items-center gap-2 transition-colors ${palette.contactTileClass}`}
                >
                  <Mail className={`w-3.5 h-3.5 shrink-0 ${palette.accentTextClass}`} />
                  <span className="truncate">{profile.email}</span>
                </a>
              )}
            </div>
          )}

          {/* Row 5: 2-Column Bento Social Tiles */}
          {activeSocialLinks.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between px-1">
                <span className={`text-[10px] font-mono uppercase tracking-[0.14em] ${palette.sectionLabelClass}`}>
                  Modules &amp; Channels
                </span>
                <span className={`text-[10px] font-mono ${palette.sectionLabelClass}`}>
                  {activeSocialLinks.length} active
                </span>
              </div>
              <div className={`grid grid-cols-2 gap-2 ${compact ? 'max-h-36 overflow-y-auto pr-0.5' : ''}`}>
                {activeSocialLinks.map((link) => {
                  const safeHref = normalizeSocialLinkUrl(link.platform, link.url);
                  const platformLabel = SOCIAL_PLATFORM_META[link.platform]?.label || link.platform;
                  return (
                    <a
                      key={link.id}
                      href={safeHref || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${compact ? 'p-2.5' : 'p-3'} rounded-2xl transition-all flex items-center gap-2.5 group ${palette.socialRowClass}`}
                    >
                      <SocialBrandBadge
                        platform={link.platform}
                        size="md"
                        shape="rounded"
                        className="group-hover:scale-105"
                      />
                      <div className="min-w-0 flex-1">
                        <div className={`text-xs font-semibold truncate ${palette.socialTitleClass}`}>
                          {link.title}
                        </div>
                        <div className={`text-[9px] font-mono uppercase tracking-wider truncate ${palette.socialSubClass}`}>
                          {platformLabel}
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {profile.address && (
            <div className={`rounded-2xl px-3 py-2.5 text-[11px] font-mono flex items-center gap-2 ${palette.contactTileClass}`}>
              <MapPin className={`w-3.5 h-3.5 shrink-0 ${palette.accentTextClass}`} />
              <span className="truncate">{profile.address}</span>
            </div>
          )}
        </div>

        <CardFooter palette={palette} layout={layout} mode={activeMode} compact={compact} />
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 5: SWISS MONOLITH — Pure Typographic Stationery & Numbered Index
  // =========================================================================
  if (layout.id === 'swiss-monolith') {
    return (
      <div
        className={`relative rounded-[1.5rem] overflow-hidden text-left transition-colors duration-300 ${palette.cardShellClass}`}
      >
        <div className={`${compact ? 'p-5 space-y-4' : 'p-7 space-y-5'}`}>
          {/* Top Ruled Metadata Header */}
          <div className={`flex items-center justify-between pb-3 border-b ${palette.dividerClass}`}>
            <span className={`text-[10px] font-mono uppercase tracking-[0.18em] ${palette.sectionLabelClass}`}>
              ID · {profile.card_uid || profile.slug}
            </span>
            {renderUtilityButtons()}
          </div>

          {/* Editorial Split Header: Left Oversized Sans Type, Right Circular Portrait */}
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <h1 className={`${compact ? 'text-[24px]' : 'text-[30px]'} leading-[1.08] tracking-tight ${palette.nameClass}`}>
                {profile.full_name || 'Your Name'}
              </h1>
              <p className={`text-xs sm:text-sm font-medium ${palette.designationClass}`}>
                {profile.designation || 'Principal'}
              </p>
              {profile.company_name && (
                <p className={`text-[11px] font-mono uppercase tracking-[0.12em] ${palette.metaClass}`}>
                  {profile.company_name}
                </p>
              )}
            </div>

            <div
              className={`${compact ? 'w-16 h-16' : 'w-20 h-20'} rounded-full p-[1.5px] shrink-0 ${palette.avatarFrameClass}`}
              style={{ background: palette.avatarRingStyle }}
            >
              <img
                src={avatarSrc}
                alt={profile.full_name}
                onError={handleAvatarError}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>

          {profile.bio && (
            <p className={`pt-3.5 border-t ${palette.dividerClass} ${compact ? 'text-[11px]' : 'text-sm'} leading-relaxed ${palette.bioClass}`}>
              {profile.bio}
            </p>
          )}

          {/* Crisp Monochrome Action Bar */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={onSaveContact}
              disabled={isSavingContact}
              className={`w-full ${compact ? 'min-h-[42px] text-xs' : 'min-h-[48px] text-sm'} px-5 rounded-xl border font-semibold flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer`}
              style={palette.primaryCtaStyle}
            >
              {renderSaveContactInner()}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${compact ? 'min-h-[40px] text-xs' : 'min-h-[44px] text-xs'} px-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors ${palette.secondaryBtnClass}`}
              >
                <SocialBrandIcon platform="whatsapp" className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">WhatsApp</span>
              </a>
              <a
                href={websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${compact ? 'min-h-[40px] text-xs' : 'min-h-[44px] text-xs'} px-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors ${palette.secondaryBtnClass}`}
              >
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Website</span>
              </a>
            </div>
          </div>

          {/* Ruled Contact Directory */}
          {(profile.phone || profile.email || profile.address) && (
            <div className={`border-t ${palette.dividerClass} divide-y ${palette.dividerClass}`}>
              {profile.phone && (
                <a
                  href={`tel:${profile.phone}`}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs font-mono hover:opacity-80 transition-opacity"
                >
                  <span className={`uppercase text-[10px] tracking-[0.14em] ${palette.sectionLabelClass}`}>Tel</span>
                  <span className={`truncate ${palette.socialTitleClass}`}>{profile.phone}</span>
                </a>
              )}
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs font-mono hover:opacity-80 transition-opacity"
                >
                  <span className={`uppercase text-[10px] tracking-[0.14em] ${palette.sectionLabelClass}`}>Mail</span>
                  <span className={`truncate ${palette.socialTitleClass}`}>{profile.email}</span>
                </a>
              )}
              {profile.address && (
                <div className="py-2.5 flex items-center justify-between gap-3 text-xs font-mono">
                  <span className={`uppercase text-[10px] tracking-[0.14em] shrink-0 ${palette.sectionLabelClass}`}>Loc</span>
                  <span className={`truncate text-right ${palette.metaClass}`}>{profile.address}</span>
                </div>
              )}
            </div>
          )}

          {/* Numbered Editorial Channel Index (01, 02, 03...) */}
          {activeSocialLinks.length > 0 && (
            <div className="space-y-1">
              <div className={`text-[10px] font-mono uppercase tracking-[0.18em] pb-1.5 border-b ${palette.dividerClass} ${palette.sectionLabelClass}`}>
                Directory Index
              </div>
              <div className={compact ? 'max-h-36 overflow-y-auto' : ''}>
                {activeSocialLinks.map((link, idx) => {
                  const safeHref = normalizeSocialLinkUrl(link.platform, link.url);
                  const platformLabel = SOCIAL_PLATFORM_META[link.platform]?.label || link.platform;
                  const indexLabel = String(idx + 1).padStart(2, '0');
                  return (
                    <a
                      key={link.id}
                      href={safeHref || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${compact ? 'py-2.5 px-1' : 'py-3 px-1.5'} transition-colors flex items-center justify-between gap-3 group ${palette.socialRowClass}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`text-[11px] font-mono tabular-nums shrink-0 ${palette.sectionLabelClass}`}>
                          {indexLabel}
                        </span>
                        <SocialBrandBadge
                          platform={link.platform}
                          size={compact ? 'xs' : 'sm'}
                          shape="circle"
                          className="group-hover:scale-105"
                        />
                        <div className="min-w-0">
                          <span className={`${compact ? 'text-xs' : 'text-sm'} font-semibold truncate block ${palette.socialTitleClass}`}>
                            {link.title}
                          </span>
                          <span className={`text-[10px] font-mono uppercase tracking-wider ${palette.socialSubClass}`}>
                            {platformLabel}
                          </span>
                        </div>
                      </div>
                      <ArrowUpRight className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${palette.socialArrowClass}`} />
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <CardFooter palette={palette} layout={layout} mode={activeMode} compact={compact} />
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 6: EMERALD SALON — Arched Portrait & Floating Concierge Dock
  // =========================================================================
  return (
    <div
      className={`relative rounded-[2rem] overflow-hidden text-left transition-colors duration-300 ${palette.cardShellClass}`}
    >
      {/* Tinted Upper Salon Panel + Arched Portrait */}
      <div className={`relative ${palette.headerTintClass} ${compact ? 'px-5 pt-4 pb-10' : 'px-6 pt-5 pb-12'}`}>
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className={`text-[10px] font-mono uppercase tracking-[0.16em] ${palette.sectionLabelClass}`}>
            {profile.company_name || 'Private Salon'}
          </span>
          {renderUtilityButtons()}
        </div>

        {/* Arched-Top Portrait Frame */}
        <div className="flex justify-center">
          <div
            className={`${compact ? 'w-22 h-26' : 'w-28 h-34'} rounded-t-full rounded-b-2xl p-[2.5px] ${palette.avatarFrameClass}`}
            style={{ background: palette.avatarRingStyle }}
          >
            <img
              src={avatarSrc}
              alt={profile.full_name}
              onError={handleAvatarError}
              className="w-full h-full rounded-t-full rounded-b-[13px] object-cover"
            />
          </div>
        </div>
      </div>

      {/* Floating 4-Button Concierge Dock Overlapping Header Seam */}
      <div className={`${compact ? 'px-5 -mt-6' : 'px-6 -mt-7'} relative z-10`}>
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={onSaveContact}
            disabled={isSavingContact}
            className={`${compact ? 'min-h-[46px]' : 'min-h-[54px]'} rounded-2xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-transform active:scale-95 cursor-pointer`}
            style={palette.primaryCtaStyle}
            title="Save Contact"
          >
            {contactSaved ? <Check className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            <span>{contactSaved ? 'Saved' : 'Save'}</span>
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`${compact ? 'min-h-[46px]' : 'min-h-[54px]'} rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors active:scale-95 ${palette.iconActionClass}`}
            title="WhatsApp"
          >
            <SocialBrandIcon platform="whatsapp" className="w-4 h-4" />
            <span className={palette.socialTitleClass}>Chat</span>
          </a>

          <a
            href={profile.phone ? `tel:${profile.phone}` : '#'}
            className={`${compact ? 'min-h-[46px]' : 'min-h-[54px]'} rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors active:scale-95 ${palette.iconActionClass}`}
            title="Call"
          >
            <Phone className="w-4 h-4" />
            <span className={palette.socialTitleClass}>Call</span>
          </a>

          <a
            href={profile.email ? `mailto:${profile.email}` : '#'}
            className={`${compact ? 'min-h-[46px]' : 'min-h-[54px]'} rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors active:scale-95 ${palette.iconActionClass}`}
            title="Email"
          >
            <Mail className="w-4 h-4" />
            <span className={palette.socialTitleClass}>Mail</span>
          </a>
        </div>
      </div>

      {/* Centered Identity + Italicized Salon Bio + Inset-Divider Channel List */}
      <div className={`${compact ? 'px-5 pt-4 pb-4 space-y-3.5' : 'px-6 pt-5 pb-6 space-y-4'}`}>
        <div className="text-center space-y-1">
          <h1 className={`${compact ? 'text-[26px]' : 'text-[34px]'} leading-tight ${palette.nameClass}`}>
            {profile.full_name || 'Your Name'}
          </h1>
          <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${palette.designationClass}`}>
            {[profile.designation, profile.company_name].filter(Boolean).join(' · ')}
          </p>
        </div>

        {profile.bio && (
          <p
            className={`text-center font-['Cormorant_Garamond',Georgia,serif] italic ${
              compact ? 'text-[14px]' : 'text-[17px]'
            } leading-relaxed px-2 ${palette.bioClass}`}
          >
            &ldquo;{profile.bio}&rdquo;
          </p>
        )}

        <a
          href={websiteHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`w-full ${compact ? 'min-h-[40px] text-xs' : 'min-h-[46px] text-xs'} px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors ${palette.secondaryBtnClass}`}
        >
          <Globe className={`w-4 h-4 shrink-0 ${palette.accentTextClass}`} />
          <span className="truncate">Visit Official Website</span>
          <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
        </a>

        {/* Inset-Divider Social Channel List */}
        {activeSocialLinks.length > 0 && (
          <div className={`pt-2 border-t ${palette.dividerClass}`}>
            <div className={`text-[10px] font-mono uppercase tracking-[0.16em] pb-1.5 ${palette.sectionLabelClass}`}>
              Concierge &amp; Channels
            </div>
            <div className={compact ? 'max-h-36 overflow-y-auto' : ''}>
              {activeSocialLinks.map((link) => {
                const safeHref = normalizeSocialLinkUrl(link.platform, link.url);
                const platformLabel = SOCIAL_PLATFORM_META[link.platform]?.label || link.platform;
                return (
                  <a
                    key={link.id}
                    href={safeHref || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${compact ? 'py-2.5 px-1' : 'py-3 px-1.5'} transition-colors flex items-center justify-between gap-3 group ${palette.socialRowClass}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <SocialBrandBadge
                        platform={link.platform}
                        size={compact ? 'sm' : 'md'}
                        shape="circle"
                        className="group-hover:scale-105"
                      />
                      <div className="min-w-0">
                        <div className={`${compact ? 'text-xs' : 'text-sm'} font-semibold truncate ${palette.socialTitleClass}`}>
                          {link.title}
                        </div>
                        <div className={`text-[10px] font-mono uppercase tracking-wider ${palette.socialSubClass}`}>
                          {platformLabel}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${palette.socialArrowClass}`} />
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {profile.address && (
          <div className={`pt-1 flex items-center justify-center gap-1.5 text-[11px] font-mono ${palette.metaClass}`}>
            <MapPin className={`w-3.5 h-3.5 shrink-0 ${palette.accentTextClass}`} />
            <span className="truncate">{profile.address}</span>
          </div>
        )}
      </div>

      <CardFooter palette={palette} layout={layout} mode={activeMode} compact={compact} />
    </div>
  );
};

const CardFooter: React.FC<{
  palette: NfcProfilePalette;
  layout: NfcProfileLayoutTheme;
  mode: NfcProfileThemeMode;
  compact: boolean;
}> = ({ palette, layout, mode, compact }) => (
  <div
    className={`${
      compact ? 'px-5 py-2.5 text-[9px]' : 'px-6 py-3 text-[10px]'
    } border-t flex items-center justify-between font-mono uppercase tracking-[0.14em] ${palette.footerBarClass}`}
  >
    <span className={`font-semibold ${palette.accentTextClass}`}>High-Tech NFC</span>
    <span>
      {layout.name} · {mode}
    </span>
  </div>
);

export default NfcProfileCardRenderer;
