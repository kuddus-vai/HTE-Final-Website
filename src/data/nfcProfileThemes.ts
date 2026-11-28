import {
  NfcProfile,
  NfcProfileThemeId,
  NfcProfileThemeMode,
  NfcSocialLink,
} from '../types/nfc';

export interface NfcProfilePalette {
  mode: NfcProfileThemeMode;
  /** Unique signature hex per (layoutId, mode) pair for zero-migration Supabase fallback */
  signatureHex: string;
  accentHex: string;
  accentSoftHex: string;
  canvasBgHex: string;
  surfaceBgHex: string;
  elevatedBgHex: string;
  borderHex: string;
  inkHex: string;
  mutedHex: string;
  // Tailwind semantic styling tokens (WCAG AA+ contrast guaranteed)
  pageBackdropClass: string;
  cardShellClass: string;
  headerTintClass: string;
  coverFallbackStyle: string;
  coverScrimClass: string;
  topActionBtnClass: string;
  avatarFrameClass: string;
  avatarRingStyle: string;
  nameClass: string;
  designationClass: string;
  metaClass: string;
  bioClass: string;
  bioSurfaceClass: string;
  primaryCtaStyle: {
    background: string;
    color: string;
    borderColor: string;
    boxShadow: string;
  };
  secondaryBtnClass: string;
  iconActionClass: string;
  contactTileClass: string;
  accentTextClass: string;
  dividerClass: string;
  sectionLabelClass: string;
  socialRowClass: string;
  socialIconBoxClass: string;
  socialTitleClass: string;
  socialSubClass: string;
  socialArrowClass: string;
  footerBarClass: string;
  modalCardClass: string;
  modalBtnClass: string;
  reviewStarClass: string;
}

export interface NfcProfileLayoutTheme {
  id: NfcProfileThemeId;
  name: string;
  subtitle: string;
  layoutTag: string;
  isFeaturedGold?: boolean;
  dark: NfcProfilePalette;
  light: NfcProfilePalette;
}

export const NFC_PROFILE_THEMES: NfcProfileLayoutTheme[] = [
  // =========================================================================
  // 1. ROYAL GOLD — Editorial Crest & Gold Foil (Dedicated Golden Layout)
  // =========================================================================
  {
    id: 'royal-gold',
    name: 'Royal Gold',
    subtitle: 'Gold Foil & Editorial Crest',
    layoutTag: 'Crest Layout',
    isFeaturedGold: true,
    dark: {
      mode: 'dark',
      signatureHex: '#D4AF37',
      accentHex: '#D4AF37',
      accentSoftHex: '#F3D98B',
      canvasBgHex: '#0A0908',
      surfaceBgHex: '#100E0B',
      elevatedBgHex: '#191510',
      borderHex: 'rgba(212,175,55,0.34)',
      inkHex: '#FBF7EE',
      mutedHex: '#B9AE99',
      pageBackdropClass: 'bg-gradient-to-b from-[#070605] via-[#0C0A08] to-[#13100C]',
      cardShellClass:
        'bg-[#100E0B] border border-[#D4AF37]/40 shadow-[0_28px_72px_-18px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(243,217,139,0.22)]',
      headerTintClass: 'bg-gradient-to-b from-[#1B160F] via-[#120F0B] to-transparent',
      coverFallbackStyle: 'linear-gradient(135deg, #17120B 0%, #261D10 50%, #100D09 100%)',
      coverScrimClass: 'bg-gradient-to-t from-[#100E0B] via-[#100E0B]/40 to-black/25',
      topActionBtnClass:
        'bg-[#17130D]/85 hover:bg-[#231D13] text-[#F3D98B] border border-[#D4AF37]/35 backdrop-blur-md',
      avatarFrameClass: 'bg-[#100E0B] shadow-[0_14px_34px_rgba(0,0,0,0.75)]',
      avatarRingStyle: 'linear-gradient(135deg, #F6E09E 0%, #C69732 48%, #8F671B 100%)',
      nameClass: "font-['Cormorant_Garamond',Georgia,serif] font-semibold tracking-tight text-[#FBF7EE]",
      designationClass: 'text-[#E9C971]',
      metaClass: 'text-[#B9AE99]',
      bioClass: 'text-[#DDD4C2]',
      bioSurfaceClass: 'bg-[#17130E] border border-[#D4AF37]/20 text-[#DDD4C2]',
      primaryCtaStyle: {
        background: 'linear-gradient(135deg, #F1D47F 0%, #C99B36 52%, #AA7E22 100%)',
        color: '#0D0B07',
        borderColor: '#F5DF98',
        boxShadow: '0 12px 28px -8px rgba(212,175,55,0.48)',
      },
      secondaryBtnClass:
        'bg-[#17130E] hover:bg-[#211B13] border border-[#D4AF37]/30 text-[#F5EFE2] hover:border-[#F3D98B]/60',
      iconActionClass:
        'bg-[#17130E] hover:bg-[#231C13] border border-[#D4AF37]/30 text-[#E9C971]',
      contactTileClass:
        'bg-[#16120D] hover:bg-[#1F1912] border border-[#D4AF37]/20 text-[#E6DEC9]',
      accentTextClass: 'text-[#E9C971]',
      dividerClass: 'border-[#D4AF37]/22',
      sectionLabelClass: 'text-[#B3A487]',
      socialRowClass:
        'bg-[#16120D] hover:bg-[#1F1A12] border border-[#D4AF37]/22 hover:border-[#E9C971]/55',
      socialIconBoxClass: 'bg-[#D4AF37]/14 border border-[#D4AF37]/32 text-[#F0D27A]',
      socialTitleClass: 'text-[#FBF7EE] group-hover:text-white',
      socialSubClass: 'text-[#B3A487]',
      socialArrowClass: 'text-[#B3A487] group-hover:text-[#F0D27A]',
      footerBarClass: 'bg-[#0C0A08] border-[#D4AF37]/22 text-[#B3A487]',
      modalCardClass: 'bg-[#120F0B] border border-[#D4AF37]/40 text-[#FBF7EE]',
      modalBtnClass: 'border-[#D4AF37]/30 text-[#EFE6D4] hover:bg-[#1F1A12]',
      reviewStarClass: 'fill-[#E9C971] text-[#E9C971]',
    },
    light: {
      mode: 'light',
      signatureHex: '#9A7228',
      accentHex: '#9A7228',
      accentSoftHex: '#C89D3C',
      canvasBgHex: '#FDFBF6',
      surfaceBgHex: '#FFFFFF',
      elevatedBgHex: '#F7F1E3',
      borderHex: 'rgba(176,133,47,0.34)',
      inkHex: '#1B1712',
      mutedHex: '#635847',
      pageBackdropClass: 'bg-gradient-to-b from-[#F5EFE2] via-[#FDFBF6] to-[#EFE6D4]',
      cardShellClass:
        'bg-[#FDFBF6] border border-[#C89D3C]/45 shadow-[0_24px_64px_-20px_rgba(92,67,20,0.18),inset_0_1px_0_rgba(255,255,255,0.95)]',
      headerTintClass: 'bg-gradient-to-b from-[#F5ECDA] via-[#FAF4E8] to-transparent',
      coverFallbackStyle: 'linear-gradient(135deg, #F5ECDA 0%, #EAD9B7 50%, #FAF5EA 100%)',
      coverScrimClass: 'bg-gradient-to-t from-[#FDFBF6] via-[#FDFBF6]/35 to-black/5',
      topActionBtnClass:
        'bg-white/90 hover:bg-white text-[#7A591B] border border-[#C89D3C]/40 shadow-xs backdrop-blur-md',
      avatarFrameClass: 'bg-[#FDFBF6] shadow-[0_12px_28px_rgba(92,67,20,0.16)]',
      avatarRingStyle: 'linear-gradient(135deg, #DFBA62 0%, #9E7322 52%, #D7B15A 100%)',
      nameClass: "font-['Cormorant_Garamond',Georgia,serif] font-bold tracking-tight text-[#1B1712]",
      designationClass: 'text-[#845F1A]',
      metaClass: 'text-[#635847]',
      bioClass: 'text-[#3F372C]',
      bioSurfaceClass: 'bg-white/95 border border-[#DFC99B]/65 text-[#3F372C]',
      primaryCtaStyle: {
        background: 'linear-gradient(135deg, #A97D28 0%, #835D16 100%)',
        color: '#FFFDF8',
        borderColor: '#9A7228',
        boxShadow: '0 12px 26px -10px rgba(131,93,22,0.44)',
      },
      secondaryBtnClass:
        'bg-white hover:bg-[#F7F0E0] border border-[#DCC69A] text-[#282117] hover:border-[#B68B33]',
      iconActionClass:
        'bg-white hover:bg-[#F7F0E0] border border-[#DCC69A] text-[#845F1A]',
      contactTileClass:
        'bg-white hover:bg-[#F7F0E0] border border-[#E4D3B1] text-[#352C20]',
      accentTextClass: 'text-[#845F1A]',
      dividerClass: 'border-[#DFCBA2]',
      sectionLabelClass: 'text-[#756752]',
      socialRowClass:
        'bg-white hover:bg-[#FAF4E7] border border-[#E4D3B1] hover:border-[#B88D35]',
      socialIconBoxClass: 'bg-[#F6ECDA] border border-[#DFC896] text-[#845F1A]',
      socialTitleClass: 'text-[#1B1712] group-hover:text-black',
      socialSubClass: 'text-[#756752]',
      socialArrowClass: 'text-[#8E7B5B] group-hover:text-[#845F1A]',
      footerBarClass: 'bg-[#F6EEDF] border-[#E3CFA7] text-[#6B5E4A]',
      modalCardClass: 'bg-[#FDFBF6] border border-[#C89D3C]/45 text-[#1B1712]',
      modalBtnClass: 'border-[#DCC69A] text-[#2B2318] hover:bg-[#F6EEDF]',
      reviewStarClass: 'fill-[#9A7228] text-[#9A7228]',
    },
  },

  // =========================================================================
  // 2. EXECUTIVE BANNER — Classic Scenic Cover & Structured Corporate Card
  // =========================================================================
  {
    id: 'executive-banner',
    name: 'Executive Banner',
    subtitle: 'Cover Header & Corporate Grid',
    layoutTag: 'Banner Layout',
    dark: {
      mode: 'dark',
      signatureHex: '#38BDF8',
      accentHex: '#38BDF8',
      accentSoftHex: '#7DD3FC',
      canvasBgHex: '#0E1117',
      surfaceBgHex: '#141923',
      elevatedBgHex: '#1B2230',
      borderHex: 'rgba(148,163,184,0.2)',
      inkHex: '#F8FAFC',
      mutedHex: '#94A3B8',
      pageBackdropClass: 'bg-gradient-to-b from-[#090C11] via-[#0E1117] to-[#131924]',
      cardShellClass:
        'bg-[#111620] border border-slate-700/60 shadow-[0_26px_64px_-16px_rgba(0,0,0,0.8)]',
      headerTintClass: 'bg-[#171E2C]',
      coverFallbackStyle: 'linear-gradient(135deg, #131B29 0%, #1E2D45 55%, #111827 100%)',
      coverScrimClass: 'bg-gradient-to-t from-[#111620] via-[#111620]/30 to-black/25',
      topActionBtnClass:
        'bg-[#0E1117]/80 hover:bg-[#1B2332] text-slate-100 border border-white/15 backdrop-blur-md',
      avatarFrameClass: 'bg-[#111620] shadow-[0_12px_30px_rgba(0,0,0,0.65)]',
      avatarRingStyle: 'linear-gradient(135deg, #7DD3FC 0%, #334155 100%)',
      nameClass: "font-['Outfit',sans-serif] font-bold tracking-tight text-white",
      designationClass: 'text-sky-300',
      metaClass: 'text-slate-400',
      bioClass: 'text-slate-300',
      bioSurfaceClass: 'bg-[#171E2B] border border-slate-700/50 text-slate-300',
      primaryCtaStyle: {
        background: 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)',
        color: '#0F172A',
        borderColor: '#FFFFFF',
        boxShadow: '0 10px 24px -8px rgba(15,23,42,0.55)',
      },
      secondaryBtnClass:
        'bg-[#18202F] hover:bg-[#202B3F] border border-slate-700/70 text-slate-100',
      iconActionClass:
        'bg-[#18202F] hover:bg-[#202B3F] border border-slate-700/70 text-sky-300',
      contactTileClass:
        'bg-[#161D2B] hover:bg-[#1E283A] border border-slate-700/60 text-slate-200',
      accentTextClass: 'text-sky-300',
      dividerClass: 'border-slate-800',
      sectionLabelClass: 'text-slate-400',
      socialRowClass:
        'bg-[#161D2B] hover:bg-[#1E283B] border border-slate-800 hover:border-sky-400/45',
      socialIconBoxClass: 'bg-sky-400/12 border border-sky-400/25 text-sky-300',
      socialTitleClass: 'text-slate-100 group-hover:text-white',
      socialSubClass: 'text-slate-400',
      socialArrowClass: 'text-slate-500 group-hover:text-sky-300',
      footerBarClass: 'bg-[#0C1018] border-slate-800 text-slate-400',
      modalCardClass: 'bg-[#121824] border border-slate-700 text-white',
      modalBtnClass: 'border-slate-700 text-slate-200 hover:bg-white/5',
      reviewStarClass: 'fill-sky-400 text-sky-400',
    },
    light: {
      mode: 'light',
      signatureHex: '#0284C7',
      accentHex: '#0284C7',
      accentSoftHex: '#38BDF8',
      canvasBgHex: '#FFFFFF',
      surfaceBgHex: '#F8FAFC',
      elevatedBgHex: '#F1F5F9',
      borderHex: '#E2E8F0',
      inkHex: '#0F172A',
      mutedHex: '#475569',
      pageBackdropClass: 'bg-gradient-to-b from-[#EDF2F7] via-[#F4F6FA] to-[#E9EFF6]',
      cardShellClass:
        'bg-white border border-slate-200 shadow-[0_22px_54px_-18px_rgba(15,23,42,0.14)]',
      headerTintClass: 'bg-slate-100',
      coverFallbackStyle: 'linear-gradient(135deg, #E2E8F0 0%, #CBD5E1 55%, #EFF6FF 100%)',
      coverScrimClass: 'bg-gradient-to-t from-white via-white/30 to-black/10',
      topActionBtnClass:
        'bg-white/90 hover:bg-white text-slate-800 border border-slate-200 shadow-xs backdrop-blur-md',
      avatarFrameClass: 'bg-white shadow-[0_10px_24px_rgba(15,23,42,0.12)]',
      avatarRingStyle: 'linear-gradient(135deg, #0F172A 0%, #64748B 100%)',
      nameClass: "font-['Outfit',sans-serif] font-bold tracking-tight text-slate-900",
      designationClass: 'text-sky-700',
      metaClass: 'text-slate-600',
      bioClass: 'text-slate-700',
      bioSurfaceClass: 'bg-slate-50 border border-slate-200 text-slate-700',
      primaryCtaStyle: {
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
        color: '#FFFFFF',
        borderColor: '#0F172A',
        boxShadow: '0 10px 24px -10px rgba(15,23,42,0.35)',
      },
      secondaryBtnClass:
        'bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800',
      iconActionClass:
        'bg-slate-50 hover:bg-slate-100 border border-slate-200 text-sky-700',
      contactTileClass:
        'bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800',
      accentTextClass: 'text-sky-700',
      dividerClass: 'border-slate-200',
      sectionLabelClass: 'text-slate-500',
      socialRowClass:
        'bg-slate-50/70 hover:bg-slate-100 border border-slate-200 hover:border-sky-500/40',
      socialIconBoxClass: 'bg-sky-50 border border-sky-200 text-sky-700',
      socialTitleClass: 'text-slate-900 group-hover:text-black',
      socialSubClass: 'text-slate-500',
      socialArrowClass: 'text-slate-400 group-hover:text-sky-700',
      footerBarClass: 'bg-slate-50 border-slate-200 text-slate-500',
      modalCardClass: 'bg-white border border-slate-200 text-slate-900',
      modalBtnClass: 'border-slate-300 text-slate-800 hover:bg-slate-100',
      reviewStarClass: 'fill-sky-600 text-sky-600',
    },
  },

  // =========================================================================
  // 3. ATELIER PORTRAIT — Magazine-Cover Full-Bleed Portrait Hero + Icon Dock
  // =========================================================================
  {
    id: 'atelier-portrait',
    name: 'Atelier Portrait',
    subtitle: 'Full-Bleed Editorial Hero',
    layoutTag: 'Portrait Layout',
    dark: {
      mode: 'dark',
      signatureHex: '#D6B07B',
      accentHex: '#D6B07B',
      accentSoftHex: '#E9CCA1',
      canvasBgHex: '#09090B',
      surfaceBgHex: '#131215',
      elevatedBgHex: '#1C1A1E',
      borderHex: 'rgba(214,176,123,0.22)',
      inkHex: '#FAF9F6',
      mutedHex: '#A8A29E',
      pageBackdropClass: 'bg-gradient-to-b from-[#050506] via-[#09090B] to-[#121114]',
      cardShellClass:
        'bg-[#0D0D10] border border-stone-800 shadow-[0_28px_70px_-18px_rgba(0,0,0,0.88)]',
      headerTintClass: 'bg-[#141316]',
      coverFallbackStyle: 'linear-gradient(160deg, #1E1A16 0%, #0D0D10 100%)',
      coverScrimClass: 'bg-gradient-to-t from-[#0D0D10] via-[#0D0D10]/55 to-black/20',
      topActionBtnClass:
        'bg-black/65 hover:bg-black/85 text-stone-100 border border-white/15 backdrop-blur-md',
      avatarFrameClass: 'bg-[#0D0D10]',
      avatarRingStyle: 'linear-gradient(135deg, #D6B07B 0%, #57534E 100%)',
      nameClass: "font-['Cormorant_Garamond',Georgia,serif] font-semibold tracking-tight text-[#FAF9F6]",
      designationClass: 'text-[#E3C18E]',
      metaClass: 'text-stone-400',
      bioClass: 'text-stone-300',
      bioSurfaceClass: 'bg-[#161519] border border-stone-800 text-stone-300',
      primaryCtaStyle: {
        background: 'linear-gradient(135deg, #FAF9F6 0%, #E7E0D5 100%)',
        color: '#11100E',
        borderColor: '#FAF9F6',
        boxShadow: '0 10px 24px -8px rgba(0,0,0,0.5)',
      },
      secondaryBtnClass:
        'bg-[#17161B] hover:bg-[#222027] border border-stone-800 text-stone-100',
      iconActionClass:
        'bg-[#17161B] hover:bg-[#232129] border border-stone-700/80 text-[#E3C18E]',
      contactTileClass:
        'bg-[#151418] hover:bg-[#1E1C22] border border-stone-800 text-stone-200',
      accentTextClass: 'text-[#E3C18E]',
      dividerClass: 'border-stone-800',
      sectionLabelClass: 'text-stone-400',
      socialRowClass:
        'bg-[#151418] hover:bg-[#1F1D24] border border-stone-800 hover:border-[#D6B07B]/50',
      socialIconBoxClass: 'bg-[#D6B07B]/12 border border-[#D6B07B]/28 text-[#E3C18E]',
      socialTitleClass: 'text-stone-100 group-hover:text-white',
      socialSubClass: 'text-stone-400',
      socialArrowClass: 'text-stone-500 group-hover:text-[#E3C18E]',
      footerBarClass: 'bg-[#09090B] border-stone-800 text-stone-400',
      modalCardClass: 'bg-[#121115] border border-stone-700 text-[#FAF9F6]',
      modalBtnClass: 'border-stone-700 text-stone-200 hover:bg-white/5',
      reviewStarClass: 'fill-[#E3C18E] text-[#E3C18E]',
    },
    light: {
      mode: 'light',
      signatureHex: '#8C5E3C',
      accentHex: '#8C5E3C',
      accentSoftHex: '#B6835D',
      canvasBgHex: '#FAF8F4',
      surfaceBgHex: '#FFFFFF',
      elevatedBgHex: '#F3EDE4',
      borderHex: '#E5DDD1',
      inkHex: '#1A1816',
      mutedHex: '#645B52',
      pageBackdropClass: 'bg-gradient-to-b from-[#F1EBE1] via-[#FAF8F4] to-[#EDE5D9]',
      cardShellClass:
        'bg-[#FAF8F4] border border-[#E2D8CA] shadow-[0_24px_60px_-20px_rgba(38,29,18,0.16)]',
      headerTintClass: 'bg-[#EFE8DC]',
      coverFallbackStyle: 'linear-gradient(160deg, #E8DDD0 0%, #D9C9B6 100%)',
      coverScrimClass: 'bg-gradient-to-t from-[#1A1816]/85 via-[#1A1816]/35 to-transparent',
      topActionBtnClass:
        'bg-white/88 hover:bg-white text-[#1A1816] border border-white/60 shadow-xs backdrop-blur-md',
      avatarFrameClass: 'bg-[#FAF8F4]',
      avatarRingStyle: 'linear-gradient(135deg, #8C5E3C 0%, #D8C4AF 100%)',
      nameClass: "font-['Cormorant_Garamond',Georgia,serif] font-bold tracking-tight text-[#1A1816]",
      designationClass: 'text-[#8C5E3C]',
      metaClass: 'text-[#645B52]',
      bioClass: 'text-[#3F3832]',
      bioSurfaceClass: 'bg-white border border-[#E6DDD0] text-[#3F3832]',
      primaryCtaStyle: {
        background: 'linear-gradient(135deg, #1E1B18 0%, #322B25 100%)',
        color: '#FAF8F4',
        borderColor: '#1E1B18',
        boxShadow: '0 10px 24px -10px rgba(26,24,22,0.38)',
      },
      secondaryBtnClass:
        'bg-white hover:bg-[#F3ECE2] border border-[#DFD5C6] text-[#29231E]',
      iconActionClass:
        'bg-white hover:bg-[#F3ECE2] border border-[#DFD5C6] text-[#8C5E3C]',
      contactTileClass:
        'bg-white hover:bg-[#F3ECE2] border border-[#E5DDD0] text-[#332C26]',
      accentTextClass: 'text-[#8C5E3C]',
      dividerClass: 'border-[#E5DDD0]',
      sectionLabelClass: 'text-[#756A5E]',
      socialRowClass:
        'bg-white hover:bg-[#F5EFE6] border border-[#E5DDD0] hover:border-[#B6835D]',
      socialIconBoxClass: 'bg-[#F4ECE1] border border-[#E2D4C3] text-[#8C5E3C]',
      socialTitleClass: 'text-[#1A1816] group-hover:text-black',
      socialSubClass: 'text-[#756A5E]',
      socialArrowClass: 'text-[#8D8175] group-hover:text-[#8C5E3C]',
      footerBarClass: 'bg-[#F2EBE0] border-[#E4D9C9] text-[#6B6156]',
      modalCardClass: 'bg-[#FAF8F4] border border-[#E2D8CA] text-[#1A1816]',
      modalBtnClass: 'border-[#DFD5C6] text-[#29231E] hover:bg-[#F2EBE0]',
      reviewStarClass: 'fill-[#8C5E3C] text-[#8C5E3C]',
    },
  },

  // =========================================================================
  // 4. BENTO MODULAR — Bannerless Asymmetric Bento Grid Studio
  // =========================================================================
  {
    id: 'bento-modular',
    name: 'Bento Modular',
    subtitle: 'Asymmetric Studio Grid',
    layoutTag: 'Bento Grid',
    dark: {
      mode: 'dark',
      signatureHex: '#4F86F7',
      accentHex: '#4F86F7',
      accentSoftHex: '#93B7FF',
      canvasBgHex: '#0B1220',
      surfaceBgHex: '#121C31',
      elevatedBgHex: '#182540',
      borderHex: 'rgba(79,134,247,0.24)',
      inkHex: '#F3F7FD',
      mutedHex: '#93A6C4',
      pageBackdropClass: 'bg-gradient-to-b from-[#060B15] via-[#0B1220] to-[#0F1B30]',
      cardShellClass:
        'bg-[#0D1628] border border-[#4F86F7]/25 shadow-[0_26px_66px_-18px_rgba(3,10,28,0.86)]',
      headerTintClass: 'bg-[#121E36]',
      coverFallbackStyle: 'linear-gradient(135deg, #101C33 0%, #1B315E 100%)',
      coverScrimClass: 'bg-gradient-to-t from-[#0D1628] via-transparent to-transparent',
      topActionBtnClass:
        'bg-[#13203A] hover:bg-[#1B2C4F] text-[#DCE8FC] border border-[#4F86F7]/25',
      avatarFrameClass: 'bg-[#121E36]',
      avatarRingStyle: 'linear-gradient(135deg, #6EA0FF 0%, #2753B5 100%)',
      nameClass: "font-['Outfit',sans-serif] font-bold tracking-tight text-[#F5F8FE]",
      designationClass: 'text-[#8EB5FF]',
      metaClass: 'text-[#93A6C4]',
      bioClass: 'text-[#CBD8EB]',
      bioSurfaceClass: 'bg-[#13203A] border border-[#4F86F7]/20 text-[#CBD8EB]',
      primaryCtaStyle: {
        background: 'linear-gradient(135deg, #3B76F0 0%, #2556BF 100%)',
        color: '#FFFFFF',
        borderColor: '#699BFF',
        boxShadow: '0 10px 24px -8px rgba(59,118,240,0.48)',
      },
      secondaryBtnClass:
        'bg-[#13203A] hover:bg-[#1A2B4D] border border-[#4F86F7]/22 text-[#E5EEFC]',
      iconActionClass:
        'bg-[#13203A] hover:bg-[#1A2B4D] border border-[#4F86F7]/28 text-[#93B7FF]',
      contactTileClass:
        'bg-[#121E36] hover:bg-[#192949] border border-white/10 text-[#D4E0F2]',
      accentTextClass: 'text-[#8EB5FF]',
      dividerClass: 'border-[#4F86F7]/18',
      sectionLabelClass: 'text-[#879BB9]',
      socialRowClass:
        'bg-[#121E36] hover:bg-[#19294A] border border-white/10 hover:border-[#4F86F7]/50',
      socialIconBoxClass: 'bg-[#4F86F7]/15 border border-[#4F86F7]/30 text-[#93B7FF]',
      socialTitleClass: 'text-[#F1F6FE] group-hover:text-white',
      socialSubClass: 'text-[#879BB9]',
      socialArrowClass: 'text-[#788FAE] group-hover:text-[#93B7FF]',
      footerBarClass: 'bg-[#091120] border-[#4F86F7]/18 text-[#879BB9]',
      modalCardClass: 'bg-[#0E192E] border border-[#4F86F7]/30 text-[#F3F7FD]',
      modalBtnClass: 'border-[#4F86F7]/28 text-[#DCE7F8] hover:bg-white/5',
      reviewStarClass: 'fill-[#8EB5FF] text-[#8EB5FF]',
    },
    light: {
      mode: 'light',
      signatureHex: '#1D4ED8',
      accentHex: '#1D4ED8',
      accentSoftHex: '#3B82F6',
      canvasBgHex: '#F4F7FC',
      surfaceBgHex: '#FFFFFF',
      elevatedBgHex: '#EAF0FB',
      borderHex: '#DCE4F2',
      inkHex: '#0F172A',
      mutedHex: '#4E5D78',
      pageBackdropClass: 'bg-gradient-to-b from-[#E9EFF9] via-[#F4F7FC] to-[#E6EDF8]',
      cardShellClass:
        'bg-[#F4F7FC] border border-[#D8E2F2] shadow-[0_22px_54px_-18px_rgba(29,78,216,0.14)]',
      headerTintClass: 'bg-white',
      coverFallbackStyle: 'linear-gradient(135deg, #DBEAFE 0%, #EFF6FF 100%)',
      coverScrimClass: 'bg-gradient-to-t from-[#F4F7FC] via-transparent to-transparent',
      topActionBtnClass:
        'bg-white hover:bg-[#EDF3FD] text-[#1E3A8A] border border-[#D6E0F2] shadow-2xs',
      avatarFrameClass: 'bg-white',
      avatarRingStyle: 'linear-gradient(135deg, #2563EB 0%, #93C5FD 100%)',
      nameClass: "font-['Outfit',sans-serif] font-bold tracking-tight text-slate-900",
      designationClass: 'text-[#1D4ED8]',
      metaClass: 'text-[#4E5D78]',
      bioClass: 'text-slate-700',
      bioSurfaceClass: 'bg-white border border-[#DCE5F4] text-slate-700',
      primaryCtaStyle: {
        background: 'linear-gradient(135deg, #1D4ED8 0%, #1E40AF 100%)',
        color: '#FFFFFF',
        borderColor: '#1D4ED8',
        boxShadow: '0 10px 24px -10px rgba(29,78,216,0.42)',
      },
      secondaryBtnClass:
        'bg-white hover:bg-[#EDF3FD] border border-[#D8E2F2] text-slate-800',
      iconActionClass:
        'bg-white hover:bg-[#EDF3FD] border border-[#D8E2F2] text-[#1D4ED8]',
      contactTileClass:
        'bg-white hover:bg-[#EDF3FD] border border-[#DCE5F4] text-slate-800',
      accentTextClass: 'text-[#1D4ED8]',
      dividerClass: 'border-[#DCE5F4]',
      sectionLabelClass: 'text-[#5A6B89]',
      socialRowClass:
        'bg-white hover:bg-[#EEF4FE] border border-[#DCE5F4] hover:border-[#3B82F6]',
      socialIconBoxClass: 'bg-[#EAF1FD] border border-[#CFE0FB] text-[#1D4ED8]',
      socialTitleClass: 'text-slate-900 group-hover:text-black',
      socialSubClass: 'text-[#5A6B89]',
      socialArrowClass: 'text-slate-400 group-hover:text-[#1D4ED8]',
      footerBarClass: 'bg-white/80 border-[#DCE5F4] text-[#5A6B89]',
      modalCardClass: 'bg-white border border-[#D8E2F2] text-slate-900',
      modalBtnClass: 'border-[#D8E2F2] text-slate-800 hover:bg-[#F4F7FC]',
      reviewStarClass: 'fill-[#1D4ED8] text-[#1D4ED8]',
    },
  },

  // =========================================================================
  // 5. SWISS MONOLITH — Typographic Stationery, Zero Banner, Numbered Index
  // =========================================================================
  {
    id: 'swiss-monolith',
    name: 'Swiss Monolith',
    subtitle: 'Typographic Editorial Split',
    layoutTag: 'Swiss Split',
    dark: {
      mode: 'dark',
      signatureHex: '#E4E4E7',
      accentHex: '#E4E4E7',
      accentSoftHex: '#A1A1AA',
      canvasBgHex: '#0C0D0F',
      surfaceBgHex: '#131518',
      elevatedBgHex: '#1A1C20',
      borderHex: '#272930',
      inkHex: '#FAFAFA',
      mutedHex: '#A1A1AA',
      pageBackdropClass: 'bg-[#08090B]',
      cardShellClass:
        'bg-[#0F1013] border border-zinc-800 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.85)]',
      headerTintClass: 'bg-[#14161A]',
      coverFallbackStyle: 'linear-gradient(135deg, #16181C 0%, #0F1013 100%)',
      coverScrimClass: 'bg-gradient-to-t from-[#0F1013] via-transparent to-transparent',
      topActionBtnClass:
        'bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700',
      avatarFrameClass: 'bg-[#0F1013]',
      avatarRingStyle: 'linear-gradient(135deg, #FAFAFA 0%, #52525B 100%)',
      nameClass: "font-['Outfit',sans-serif] font-bold tracking-tight text-white",
      designationClass: 'text-zinc-300',
      metaClass: 'text-zinc-400',
      bioClass: 'text-zinc-300',
      bioSurfaceClass: 'bg-zinc-900/70 border border-zinc-800 text-zinc-300',
      primaryCtaStyle: {
        background: '#FAFAFA',
        color: '#09090B',
        borderColor: '#FAFAFA',
        boxShadow: '0 8px 20px -8px rgba(255,255,255,0.2)',
      },
      secondaryBtnClass:
        'bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-100',
      iconActionClass:
        'bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200',
      contactTileClass:
        'bg-transparent hover:bg-zinc-900 border border-zinc-800 text-zinc-200',
      accentTextClass: 'text-zinc-100',
      dividerClass: 'border-zinc-800',
      sectionLabelClass: 'text-zinc-500',
      socialRowClass:
        'bg-transparent hover:bg-zinc-900/90 border-b border-zinc-800 rounded-none',
      socialIconBoxClass: 'bg-zinc-900 border border-zinc-800 text-zinc-200',
      socialTitleClass: 'text-zinc-100 group-hover:text-white',
      socialSubClass: 'text-zinc-500',
      socialArrowClass: 'text-zinc-500 group-hover:text-white',
      footerBarClass: 'bg-[#0B0C0E] border-zinc-800 text-zinc-500',
      modalCardClass: 'bg-[#121317] border border-zinc-700 text-white',
      modalBtnClass: 'border-zinc-700 text-zinc-200 hover:bg-zinc-800',
      reviewStarClass: 'fill-zinc-100 text-zinc-100',
    },
    light: {
      mode: 'light',
      signatureHex: '#18181B',
      accentHex: '#18181B',
      accentSoftHex: '#52525B',
      canvasBgHex: '#FFFFFF',
      surfaceBgHex: '#FAFAFA',
      elevatedBgHex: '#F4F4F5',
      borderHex: '#E4E4E7',
      inkHex: '#09090B',
      mutedHex: '#52525B',
      pageBackdropClass: 'bg-[#F3F4F6]',
      cardShellClass:
        'bg-white border border-zinc-200 shadow-[0_20px_50px_-20px_rgba(9,9,11,0.12)]',
      headerTintClass: 'bg-zinc-50',
      coverFallbackStyle: 'linear-gradient(135deg, #F4F4F5 0%, #FFFFFF 100%)',
      coverScrimClass: 'bg-gradient-to-t from-white via-transparent to-transparent',
      topActionBtnClass:
        'bg-zinc-50 hover:bg-zinc-100 text-zinc-800 border border-zinc-200',
      avatarFrameClass: 'bg-white',
      avatarRingStyle: 'linear-gradient(135deg, #18181B 0%, #A1A1AA 100%)',
      nameClass: "font-['Outfit',sans-serif] font-bold tracking-tight text-zinc-950",
      designationClass: 'text-zinc-700',
      metaClass: 'text-zinc-500',
      bioClass: 'text-zinc-700',
      bioSurfaceClass: 'bg-zinc-50 border border-zinc-200 text-zinc-700',
      primaryCtaStyle: {
        background: '#111827',
        color: '#FFFFFF',
        borderColor: '#111827',
        boxShadow: '0 8px 20px -8px rgba(17,24,39,0.32)',
      },
      secondaryBtnClass:
        'bg-zinc-50 hover:bg-zinc-100 border border-zinc-300 text-zinc-900',
      iconActionClass:
        'bg-zinc-50 hover:bg-zinc-100 border border-zinc-300 text-zinc-900',
      contactTileClass:
        'bg-transparent hover:bg-zinc-50 border border-zinc-200 text-zinc-800',
      accentTextClass: 'text-zinc-900',
      dividerClass: 'border-zinc-200',
      sectionLabelClass: 'text-zinc-500',
      socialRowClass:
        'bg-transparent hover:bg-zinc-50 border-b border-zinc-200 rounded-none',
      socialIconBoxClass: 'bg-zinc-100 border border-zinc-200 text-zinc-800',
      socialTitleClass: 'text-zinc-900 group-hover:text-black',
      socialSubClass: 'text-zinc-500',
      socialArrowClass: 'text-zinc-400 group-hover:text-zinc-950',
      footerBarClass: 'bg-zinc-50 border-zinc-200 text-zinc-500',
      modalCardClass: 'bg-white border border-zinc-200 text-zinc-950',
      modalBtnClass: 'border-zinc-300 text-zinc-800 hover:bg-zinc-100',
      reviewStarClass: 'fill-zinc-900 text-zinc-900',
    },
  },

  // =========================================================================
  // 6. EMERALD SALON — Arched Portrait Header & Floating Concierge Action Bar
  // =========================================================================
  {
    id: 'emerald-salon',
    name: 'Emerald Salon',
    subtitle: 'Arched Portrait & Concierge Dock',
    layoutTag: 'Salon Arch',
    dark: {
      mode: 'dark',
      signatureHex: '#2F8F6B',
      accentHex: '#2F8F6B',
      accentSoftHex: '#88D0B1',
      canvasBgHex: '#071A14',
      surfaceBgHex: '#0C261D',
      elevatedBgHex: '#123529',
      borderHex: 'rgba(136,208,177,0.24)',
      inkHex: '#F4EFE6',
      mutedHex: '#9BB8AC',
      pageBackdropClass: 'bg-gradient-to-b from-[#04110C] via-[#071A14] to-[#0C251C]',
      cardShellClass:
        'bg-[#081C16] border border-[#88D0B1]/26 shadow-[0_28px_70px_-18px_rgba(2,14,10,0.88)]',
      headerTintClass: 'bg-gradient-to-b from-[#113327] to-[#0A221A]',
      coverFallbackStyle: 'linear-gradient(135deg, #103226 0%, #091E17 100%)',
      coverScrimClass: 'bg-gradient-to-t from-[#081C16] via-[#081C16]/35 to-black/20',
      topActionBtnClass:
        'bg-[#081C16]/80 hover:bg-[#113126] text-[#F4EFE6] border border-[#88D0B1]/30 backdrop-blur-md',
      avatarFrameClass: 'bg-[#081C16] shadow-[0_14px_34px_rgba(2,14,10,0.72)]',
      avatarRingStyle: 'linear-gradient(135deg, #E2CFA8 0%, #2F8F6B 60%, #88D0B1 100%)',
      nameClass: "font-['Cormorant_Garamond',Georgia,serif] font-semibold tracking-tight text-[#F6F1E8]",
      designationClass: 'text-[#8CD8B8]',
      metaClass: 'text-[#A5BEB3]',
      bioClass: 'text-[#D6E4DD]',
      bioSurfaceClass: 'bg-[#0E2820] border border-[#88D0B1]/18 text-[#D6E4DD]',
      primaryCtaStyle: {
        background: 'linear-gradient(135deg, #EFE5D1 0%, #D4C099 100%)',
        color: '#071A14',
        borderColor: '#F5EDE0',
        boxShadow: '0 12px 26px -8px rgba(212,192,153,0.34)',
      },
      secondaryBtnClass:
        'bg-[#0E2A21] hover:bg-[#15392D] border border-[#88D0B1]/25 text-[#EEF4F0]',
      iconActionClass:
        'bg-[#0F2C22] hover:bg-[#173E31] border border-[#88D0B1]/28 text-[#E2CFA8]',
      contactTileClass:
        'bg-[#0D261E] hover:bg-[#14352A] border border-[#88D0B1]/18 text-[#DCE7E1]',
      accentTextClass: 'text-[#E2CFA8]',
      dividerClass: 'border-[#88D0B1]/18',
      sectionLabelClass: 'text-[#8EAA9D]',
      socialRowClass:
        'bg-transparent hover:bg-[#0F2A21] border-b border-[#88D0B1]/18 rounded-none',
      socialIconBoxClass: 'bg-[#2F8F6B]/18 border border-[#88D0B1]/25 text-[#9CE0C3]',
      socialTitleClass: 'text-[#F3EFE6] group-hover:text-white',
      socialSubClass: 'text-[#8EAA9D]',
      socialArrowClass: 'text-[#7F9C8E] group-hover:text-[#E2CFA8]',
      footerBarClass: 'bg-[#061510] border-[#88D0B1]/18 text-[#8EAA9D]',
      modalCardClass: 'bg-[#0A2019] border border-[#88D0B1]/30 text-[#F4EFE6]',
      modalBtnClass: 'border-[#88D0B1]/25 text-[#E1ECE6] hover:bg-white/5',
      reviewStarClass: 'fill-[#E2CFA8] text-[#E2CFA8]',
    },
    light: {
      mode: 'light',
      signatureHex: '#0E4F3A',
      accentHex: '#0E4F3A',
      accentSoftHex: '#2F8F6B',
      canvasBgHex: '#F6FAF8',
      surfaceBgHex: '#FFFFFF',
      elevatedBgHex: '#E7F1EC',
      borderHex: '#CFE0D8',
      inkHex: '#10261E',
      mutedHex: '#4A665B',
      pageBackdropClass: 'bg-gradient-to-b from-[#E6F0EB] via-[#F6FAF8] to-[#E3EEE8]',
      cardShellClass:
        'bg-[#F6FAF8] border border-[#CBE0D6] shadow-[0_24px_60px_-20px_rgba(14,79,58,0.16)]',
      headerTintClass: 'bg-gradient-to-b from-[#E2EFE9] to-[#EDF5F1]',
      coverFallbackStyle: 'linear-gradient(135deg, #D9EAE2 0%, #ECF5F0 100%)',
      coverScrimClass: 'bg-gradient-to-t from-[#F6FAF8] via-[#F6FAF8]/30 to-transparent',
      topActionBtnClass:
        'bg-white/90 hover:bg-white text-[#0E4F3A] border border-[#C6DCD1] shadow-xs backdrop-blur-md',
      avatarFrameClass: 'bg-[#F6FAF8] shadow-[0_12px_28px_rgba(14,79,58,0.14)]',
      avatarRingStyle: 'linear-gradient(135deg, #0E4F3A 0%, #7AC0A2 60%, #B89B5E 100%)',
      nameClass: "font-['Cormorant_Garamond',Georgia,serif] font-bold tracking-tight text-[#10261E]",
      designationClass: 'text-[#0E5941]',
      metaClass: 'text-[#4A665B]',
      bioClass: 'text-[#2C443B]',
      bioSurfaceClass: 'bg-white border border-[#D4E4DC] text-[#2C443B]',
      primaryCtaStyle: {
        background: 'linear-gradient(135deg, #0F4D39 0%, #0A3728 100%)',
        color: '#F7FAF8',
        borderColor: '#0F4D39',
        boxShadow: '0 12px 26px -10px rgba(15,77,57,0.42)',
      },
      secondaryBtnClass:
        'bg-white hover:bg-[#EAF3EE] border border-[#CCE0D6] text-[#153127]',
      iconActionClass:
        'bg-white hover:bg-[#EAF3EE] border border-[#CCE0D6] text-[#0E5941]',
      contactTileClass:
        'bg-white hover:bg-[#EAF3EE] border border-[#D4E4DC] text-[#1D3B30]',
      accentTextClass: 'text-[#0E5941]',
      dividerClass: 'border-[#D1E3DA]',
      sectionLabelClass: 'text-[#557267]',
      socialRowClass:
        'bg-transparent hover:bg-[#EBF4EF] border-b border-[#D1E3DA] rounded-none',
      socialIconBoxClass: 'bg-[#E5F1EB] border border-[#C8DFD4] text-[#0E5941]',
      socialTitleClass: 'text-[#10261E] group-hover:text-black',
      socialSubClass: 'text-[#557267]',
      socialArrowClass: 'text-[#6A887C] group-hover:text-[#0E5941]',
      footerBarClass: 'bg-[#EAF3EE] border-[#D0E2D9] text-[#4E6B60]',
      modalCardClass: 'bg-[#F6FAF8] border border-[#CBE0D6] text-[#10261E]',
      modalBtnClass: 'border-[#C6DCD1] text-[#153127] hover:bg-[#EAF3EE]',
      reviewStarClass: 'fill-[#0E5941] text-[#0E5941]',
    },
  },
];

export const DEFAULT_PROFILE_THEME_ID: NfcProfileThemeId = 'royal-gold';
export const DEFAULT_PROFILE_THEME_MODE: NfcProfileThemeMode = 'dark';

// Backward-compatibility map for previously saved theme IDs
const LEGACY_THEME_MAP: Record<string, { id: NfcProfileThemeId; mode: NfcProfileThemeMode }> = {
  'obsidian-gold': { id: 'royal-gold', mode: 'dark' },
  'ivory-atelier': { id: 'royal-gold', mode: 'light' },
  'midnight-sapphire': { id: 'bento-modular', mode: 'dark' },
  'emerald-manor': { id: 'emerald-salon', mode: 'dark' },
  'rose-marble': { id: 'atelier-portrait', mode: 'light' },
};

const LEGACY_COLOR_MAP: Record<string, { id: NfcProfileThemeId; mode: NfcProfileThemeMode }> = {
  '#c9a24d': { id: 'royal-gold', mode: 'dark' },
  '#8c6a4a': { id: 'royal-gold', mode: 'light' },
  '#8e2444': { id: 'atelier-portrait', mode: 'light' },
};

export function getProfileThemeById(id?: string | null): NfcProfileLayoutTheme | undefined {
  if (!id) return undefined;
  return NFC_PROFILE_THEMES.find((t) => t.id === id);
}

/**
 * Resolves the active profile layout AND Light/Dark palette cleanly.
 * Supports explicit `theme_id` + `theme_mode`, deterministic recovery from
 * signature `theme_color` (for Supabase DBs without theme_id/theme_mode columns),
 * and seamless migration of older theme IDs.
 */
export function resolveProfileThemeConfig(
  profile?: Pick<NfcProfile, 'theme_id' | 'theme_mode' | 'theme_color'> | null,
  overrideMode?: NfcProfileThemeMode
): {
  layout: NfcProfileLayoutTheme;
  mode: NfcProfileThemeMode;
  palette: NfcProfilePalette;
} {
  let resolvedLayout: NfcProfileLayoutTheme | undefined;
  let resolvedMode: NfcProfileThemeMode | undefined;

  const rawId = (profile?.theme_id || '').trim().toLowerCase();
  if (rawId) {
    const direct = getProfileThemeById(rawId);
    if (direct) {
      resolvedLayout = direct;
    } else if (LEGACY_THEME_MAP[rawId]) {
      resolvedLayout = getProfileThemeById(LEGACY_THEME_MAP[rawId].id);
      resolvedMode = LEGACY_THEME_MAP[rawId].mode;
    }
  }

  if (profile?.theme_mode === 'light' || profile?.theme_mode === 'dark') {
    resolvedMode = profile.theme_mode;
  }

  // Deterministic lookup by unique signature theme_color (zero-migration Supabase fallback)
  const rawColor = (profile?.theme_color || '').trim().toLowerCase();
  if (rawColor && (!resolvedLayout || !resolvedMode)) {
    for (const candidate of NFC_PROFILE_THEMES) {
      if (candidate.dark.signatureHex.toLowerCase() === rawColor) {
        if (!resolvedLayout) resolvedLayout = candidate;
        if (!resolvedMode) resolvedMode = 'dark';
        break;
      }
      if (candidate.light.signatureHex.toLowerCase() === rawColor) {
        if (!resolvedLayout) resolvedLayout = candidate;
        if (!resolvedMode) resolvedMode = 'light';
        break;
      }
    }
    if (!resolvedLayout && LEGACY_COLOR_MAP[rawColor]) {
      resolvedLayout = getProfileThemeById(LEGACY_COLOR_MAP[rawColor].id);
      if (!resolvedMode) resolvedMode = LEGACY_COLOR_MAP[rawColor].mode;
    }
  }

  const layout = resolvedLayout || NFC_PROFILE_THEMES[0];
  const mode: NfcProfileThemeMode = overrideMode || resolvedMode || DEFAULT_PROFILE_THEME_MODE;
  const palette = mode === 'light' ? layout.light : layout.dark;

  return { layout, mode, palette };
}

export function getSignatureColorForTheme(
  themeId: NfcProfileThemeId,
  mode: NfcProfileThemeMode
): string {
  const layout = getProfileThemeById(themeId) || NFC_PROFILE_THEMES[0];
  return mode === 'light' ? layout.light.signatureHex : layout.dark.signatureHex;
}

export const SOCIAL_PLATFORM_META: Record<
  NfcSocialLink['platform'],
  { label: string; placeholder: string; defaultTitle: string }
> = {
  whatsapp: {
    label: 'WhatsApp',
    placeholder: '+8801996921149 or https://wa.me/8801996921149',
    defaultTitle: 'WhatsApp Direct',
  },
  facebook: {
    label: 'Facebook',
    placeholder: '@yourpage or https://facebook.com/yourpage',
    defaultTitle: 'Facebook',
  },
  messenger: {
    label: 'Messenger',
    placeholder: '@username or https://m.me/username',
    defaultTitle: 'Messenger',
  },
  instagram: {
    label: 'Instagram',
    placeholder: '@yourhandle or https://instagram.com/yourhandle',
    defaultTitle: 'Instagram',
  },
  linkedin: {
    label: 'LinkedIn',
    placeholder: 'your-name or https://linkedin.com/in/your-name',
    defaultTitle: 'LinkedIn',
  },
  youtube: {
    label: 'YouTube',
    placeholder: '@yourchannel or https://youtube.com/@yourchannel',
    defaultTitle: 'YouTube',
  },
  tiktok: {
    label: 'TikTok',
    placeholder: '@yourhandle or https://tiktok.com/@yourhandle',
    defaultTitle: 'TikTok',
  },
  twitter: {
    label: 'X / Twitter',
    placeholder: '@yourhandle or https://x.com/yourhandle',
    defaultTitle: 'X (Twitter)',
  },
  threads: {
    label: 'Threads',
    placeholder: '@yourhandle or https://threads.net/@yourhandle',
    defaultTitle: 'Threads',
  },
  telegram: {
    label: 'Telegram',
    placeholder: '@username or https://t.me/username',
    defaultTitle: 'Telegram',
  },
  snapchat: {
    label: 'Snapchat',
    placeholder: 'username or https://snapchat.com/add/username',
    defaultTitle: 'Snapchat',
  },
  pinterest: {
    label: 'Pinterest',
    placeholder: 'username or https://pinterest.com/username',
    defaultTitle: 'Pinterest',
  },
  discord: {
    label: 'Discord',
    placeholder: 'invite-code or https://discord.gg/invite-code',
    defaultTitle: 'Discord Community',
  },
  github: {
    label: 'GitHub',
    placeholder: 'username or https://github.com/username',
    defaultTitle: 'GitHub',
  },
  behance: {
    label: 'Behance',
    placeholder: 'username or https://behance.net/username',
    defaultTitle: 'Behance Portfolio',
  },
  dribbble: {
    label: 'Dribbble',
    placeholder: 'username or https://dribbble.com/username',
    defaultTitle: 'Dribbble Shots',
  },
  spotify: {
    label: 'Spotify',
    placeholder: 'https://open.spotify.com/artist/...',
    defaultTitle: 'Spotify',
  },
  google_maps: {
    label: 'Google Maps',
    placeholder: 'https://maps.google.com/?q=...',
    defaultTitle: 'Location & Reviews',
  },
  bkash: {
    label: 'bKash Payment',
    placeholder: '01XXXXXXXXX or bKash payment link',
    defaultTitle: 'bKash Payment',
  },
  nagad: {
    label: 'Nagad Payment',
    placeholder: '01XXXXXXXXX or Nagad payment link',
    defaultTitle: 'Nagad Payment',
  },
  website: {
    label: 'Official Website',
    placeholder: 'https://yourwebsite.com',
    defaultTitle: 'Official Website',
  },
  custom: {
    label: 'Custom Link',
    placeholder: 'https://example.com/offer',
    defaultTitle: 'Featured Link',
  },
};
