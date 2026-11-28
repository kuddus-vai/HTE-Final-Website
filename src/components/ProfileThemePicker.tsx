import React from 'react';
import { NfcProfileThemeId, NfcProfileThemeMode } from '../types/nfc';
import {
  NFC_PROFILE_THEMES,
  NfcProfileLayoutTheme,
  NfcProfilePalette,
} from '../data/nfcProfileThemes';
import { Check, Moon, Palette, Sun, Crown } from 'lucide-react';

interface ProfileThemePickerProps {
  selectedThemeId: NfcProfileThemeId;
  selectedMode: NfcProfileThemeMode;
  onSelectTheme: (themeId: NfcProfileThemeId) => void;
  onSelectMode: (mode: NfcProfileThemeMode) => void;
  compactGrid?: boolean;
}

/** Miniature architectural schematic illustrating each layout's actual structure */
const LayoutSchematicPreview: React.FC<{
  layout: NfcProfileLayoutTheme;
  palette: NfcProfilePalette;
}> = ({ layout, palette }) => {
  const { canvasBgHex, surfaceBgHex, elevatedBgHex, accentHex, inkHex, borderHex } = palette;

  if (layout.id === 'royal-gold') {
    return (
      <div
        className="h-20 rounded-xl p-2 relative overflow-hidden border flex flex-col items-center justify-between"
        style={{ backgroundColor: canvasBgHex, borderColor: borderHex }}
      >
        <div
          className="absolute inset-1 rounded-lg border pointer-events-none"
          style={{ borderColor: `${accentHex}55` }}
        />
        <span className="w-4 h-1 rounded-full relative z-10" style={{ backgroundColor: accentHex }} />
        <span
          className="w-6 h-6 rounded-full border-2 relative z-10"
          style={{ backgroundColor: elevatedBgHex, borderColor: accentHex }}
        />
        <div className="w-full space-y-1 px-2 relative z-10 flex flex-col items-center">
          <span className="h-1.5 w-12 rounded-full" style={{ backgroundColor: inkHex, opacity: 0.9 }} />
          <span className="h-2 w-full rounded-md" style={{ backgroundColor: accentHex }} />
        </div>
      </div>
    );
  }

  if (layout.id === 'executive-banner') {
    return (
      <div
        className="h-20 rounded-xl overflow-hidden border flex flex-col"
        style={{ backgroundColor: canvasBgHex, borderColor: borderHex }}
      >
        <div className="h-7 w-full" style={{ background: palette.coverFallbackStyle }} />
        <div className="px-2.5 pb-2 -mt-3 flex-1 flex flex-col justify-between">
          <div className="flex items-end gap-2">
            <span
              className="w-6 h-6 rounded-md border shrink-0"
              style={{ backgroundColor: surfaceBgHex, borderColor: accentHex }}
            />
            <span className="h-1.5 w-12 rounded-full mb-1" style={{ backgroundColor: inkHex, opacity: 0.85 }} />
          </div>
          <div className="flex gap-1.5">
            <span className="h-2.5 flex-1 rounded-sm" style={{ backgroundColor: accentHex }} />
            <span className="h-2.5 w-8 rounded-sm" style={{ backgroundColor: elevatedBgHex }} />
          </div>
        </div>
      </div>
    );
  }

  if (layout.id === 'atelier-portrait') {
    return (
      <div
        className="h-20 rounded-xl overflow-hidden border flex flex-col justify-between"
        style={{ backgroundColor: canvasBgHex, borderColor: borderHex }}
      >
        <div
          className="h-11 w-full p-2 flex flex-col justify-end"
          style={{
            background: `linear-gradient(180deg, ${elevatedBgHex} 0%, #141210 100%)`,
          }}
        >
          <span className="h-1.5 w-14 rounded-full bg-white/90" />
          <span className="h-1 w-8 rounded-full mt-1" style={{ backgroundColor: accentHex }} />
        </div>
        <div className="px-2.5 py-1.5 flex items-center justify-between gap-1.5">
          {[0, 1, 2, 3].map((dot) => (
            <span
              key={dot}
              className="w-3.5 h-3.5 rounded-full border"
              style={{ backgroundColor: surfaceBgHex, borderColor: `${accentHex}70` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (layout.id === 'bento-modular') {
    return (
      <div
        className="h-20 rounded-xl p-2 border grid grid-cols-3 grid-rows-2 gap-1.5"
        style={{ backgroundColor: canvasBgHex, borderColor: borderHex }}
      >
        <div
          className="rounded-md border"
          style={{ backgroundColor: elevatedBgHex, borderColor: accentHex }}
        />
        <div
          className="col-span-2 rounded-md p-1.5 flex flex-col justify-center gap-1"
          style={{ backgroundColor: surfaceBgHex }}
        >
          <span className="h-1.5 w-10 rounded-full" style={{ backgroundColor: inkHex, opacity: 0.9 }} />
          <span className="h-1 w-7 rounded-full" style={{ backgroundColor: accentHex }} />
        </div>
        <div
          className="col-span-2 rounded-md"
          style={{ backgroundColor: accentHex }}
        />
        <div
          className="col-span-1 rounded-md"
          style={{ backgroundColor: surfaceBgHex }}
        />
      </div>
    );
  }

  if (layout.id === 'swiss-monolith') {
    return (
      <div
        className="h-20 rounded-xl p-2.5 border flex flex-col justify-between"
        style={{ backgroundColor: canvasBgHex, borderColor: borderHex }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="space-y-1 flex-1">
            <span className="block h-2 w-14 rounded-xs" style={{ backgroundColor: inkHex }} />
            <span className="block h-1 w-9 rounded-xs opacity-50" style={{ backgroundColor: inkHex }} />
          </div>
          <span
            className="w-6 h-6 rounded-full border shrink-0"
            style={{ backgroundColor: elevatedBgHex, borderColor: inkHex }}
          />
        </div>
        <div className="space-y-1 pt-1 border-t" style={{ borderColor: borderHex }}>
          <div className="flex items-center gap-1.5">
            <span className="text-[7px] font-mono opacity-60" style={{ color: inkHex }}>01</span>
            <span className="h-1 flex-1 rounded-xs opacity-40" style={{ backgroundColor: inkHex }} />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[7px] font-mono opacity-60" style={{ color: inkHex }}>02</span>
            <span className="h-1 w-10 rounded-xs opacity-40" style={{ backgroundColor: inkHex }} />
          </div>
        </div>
      </div>
    );
  }

  // emerald-salon
  return (
    <div
      className="h-20 rounded-xl overflow-hidden border flex flex-col"
      style={{ backgroundColor: canvasBgHex, borderColor: borderHex }}
    >
      <div
        className="h-10 w-full flex items-end justify-center pb-1"
        style={{ backgroundColor: elevatedBgHex }}
      >
        <span
          className="w-6 h-7 rounded-t-full rounded-b-sm border"
          style={{ backgroundColor: surfaceBgHex, borderColor: accentHex }}
        />
      </div>
      <div className="px-3 -mt-1.5 flex items-center justify-center gap-1.5">
        <span className="w-4 h-2.5 rounded-sm" style={{ backgroundColor: accentHex }} />
        <span className="w-4 h-2.5 rounded-sm" style={{ backgroundColor: surfaceBgHex }} />
        <span className="w-4 h-2.5 rounded-sm" style={{ backgroundColor: surfaceBgHex }} />
      </div>
      <div className="flex-1 flex flex-col items-center justify-center gap-1">
        <span className="h-1.5 w-12 rounded-full" style={{ backgroundColor: inkHex, opacity: 0.85 }} />
        <span className="h-1 w-8 rounded-full opacity-50" style={{ backgroundColor: accentHex }} />
      </div>
    </div>
  );
};

export const ProfileThemePicker: React.FC<ProfileThemePickerProps> = ({
  selectedThemeId,
  selectedMode,
  onSelectTheme,
  onSelectMode,
  compactGrid = false,
}) => {
  const activeLayout =
    NFC_PROFILE_THEMES.find((t) => t.id === selectedThemeId) || NFC_PROFILE_THEMES[0];

  return (
    <div className="space-y-3.5">
      {/* Header Row: Title + Default Light/Dark Mode Segmented Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <Palette className="w-4 h-4 text-[#FF6B00]" />
            <span>Profile Layout &amp; Appearance</span>
          </label>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Active: <span className="font-semibold text-slate-800 dark:text-slate-200">{activeLayout.name}</span> ·{' '}
            {selectedMode === 'dark' ? 'Dark Mode' : 'Light Mode'} (visitors can also toggle Light/Dark)
          </p>
        </div>

        {/* Owner Default Light / Dark Switch */}
        <div
          role="group"
          aria-label="Default card appearance mode"
          className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => onSelectMode('dark')}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              selectedMode === 'dark'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>Dark</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectMode('light')}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              selectedMode === 'light'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Light</span>
          </button>
        </div>
      </div>

      {/* 6 Structural Profile Layout Cards */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          compactGrid ? '' : 'lg:grid-cols-3'
        } gap-3`}
      >
        {NFC_PROFILE_THEMES.map((layout) => {
          const isSelected = selectedThemeId === layout.id;
          const previewPalette = selectedMode === 'light' ? layout.light : layout.dark;
          const isGold = layout.isFeaturedGold;

          return (
            <button
              key={layout.id}
              type="button"
              onClick={() => onSelectTheme(layout.id)}
              className={`group relative text-left rounded-2xl p-3 border transition-all cursor-pointer ${
                isSelected
                  ? isGold
                    ? 'border-[#C99B36] ring-2 ring-[#D4AF37]/30 bg-amber-50/70 dark:bg-[#D4AF37]/10 shadow-md'
                    : 'border-[#FF6B00] ring-2 ring-[#FF6B00]/25 bg-orange-50/70 dark:bg-white/[0.06] shadow-md'
                  : isGold
                    ? 'border-[#D4AF37]/40 bg-amber-50/25 dark:bg-[#D4AF37]/[0.04] hover:border-[#D4AF37]/75'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:border-slate-300 dark:hover:border-white/25'
              }`}
            >
              <div className="mb-2.5">
                <LayoutSchematicPreview layout={layout} palette={previewPalette} />
              </div>

              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                    {isGold && <Crown className="w-3.5 h-3.5 text-[#C99B36] shrink-0" />}
                    <span className="truncate">{layout.name}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {layout.subtitle}
                  </div>
                </div>

                {isSelected && (
                  <span
                    className={`w-5 h-5 rounded-full text-white flex items-center justify-center shrink-0 ${
                      isGold ? 'bg-[#B88926]' : 'bg-[#FF6B00]'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ProfileThemePicker;
