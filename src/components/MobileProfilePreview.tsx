import React, { useEffect, useState } from 'react';
import { NfcProfile, NfcProfileThemeMode } from '../types/nfc';
import { resolveProfileThemeConfig } from '../data/nfcProfileThemes';
import { downloadVCard } from '../utils/vcard';
import { NfcProfileCardRenderer } from './NfcProfileCardRenderer';
import { Wifi, Battery } from 'lucide-react';

interface MobileProfilePreviewProps {
  profile: NfcProfile;
  showDeviceFrame?: boolean;
  className?: string;
  onCopyLink?: () => void;
}

export const MobileProfilePreview: React.FC<MobileProfilePreviewProps> = ({
  profile,
  showDeviceFrame = true,
  className = '',
  onCopyLink,
}) => {
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [previewModeOverride, setPreviewModeOverride] = useState<NfcProfileThemeMode | null>(null);

  const defaultConfig = resolveProfileThemeConfig(profile);

  // Sync preview override whenever the owner changes the default theme mode or layout in the form
  useEffect(() => {
    setPreviewModeOverride(null);
  }, [profile.theme_mode, profile.theme_id, profile.theme_color]);

  const effectiveMode: NfcProfileThemeMode = previewModeOverride ?? defaultConfig.mode;
  const publicCardUrl = `https://hightechenterprise.xyz/${profile.slug}`;

  const handleCopy = () => {
    if (onCopyLink) {
      onCopyLink();
    } else {
      navigator.clipboard.writeText(publicCardUrl);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveContact = () => {
    setIsSaving(true);
    try {
      downloadVCard(profile);
      setHasSaved(true);
      setTimeout(() => setHasSaved(false), 3000);
    } catch (err) {
      console.error('Failed to download vCard from preview:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePreviewMode = () => {
    setPreviewModeOverride(effectiveMode === 'dark' ? 'light' : 'dark');
  };

  const cardNode = (
    <NfcProfileCardRenderer
      profile={profile}
      mode={effectiveMode}
      compact
      onSaveContact={handleSaveContact}
      isSavingContact={isSaving}
      contactSaved={hasSaved}
      onCopyLink={handleCopy}
      copiedLink={copied}
      onToggleMode={handleTogglePreviewMode}
    />
  );

  if (!showDeviceFrame) {
    return <div className={`w-full max-w-sm mx-auto ${className}`}>{cardNode}</div>;
  }

  return (
    <div className={`w-full max-w-sm mx-auto ${className}`}>
      <div className="relative rounded-[2.8rem] p-3.5 bg-gradient-to-b from-[#23262F] via-[#12141B] to-[#08090D] border-2 border-white/15 shadow-[0_30px_70px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.08)]">
        <div className="absolute -left-[5px] top-24 w-1 h-8 rounded-l-md bg-slate-700/80" />
        <div className="absolute -left-[5px] top-36 w-1 h-8 rounded-l-md bg-slate-700/80" />
        <div className="absolute -right-[5px] top-28 w-1 h-12 rounded-r-md bg-slate-700/80" />

        {/* Status Bar */}
        <div className="px-5 pt-1.5 pb-2 flex items-center justify-between text-[10px] font-mono font-semibold text-white/80 z-20 relative">
          <span>9:41</span>
          <div className="w-20 h-4 rounded-full bg-black border border-white/10 flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-white/25" />
          </div>
          <div className="flex items-center gap-1.5">
            <Wifi className="w-3 h-3 text-white/75" />
            <Battery className="w-3.5 h-3.5 text-white/80" />
          </div>
        </div>

        {/* Screen Inset */}
        <div className="relative rounded-[2.1rem] overflow-hidden bg-black">
          {cardNode}
        </div>

        {/* Home Indicator */}
        <div className="pt-2 pb-0.5 flex justify-center">
          <div className="w-28 h-1 rounded-full bg-white/25" />
        </div>
      </div>
    </div>
  );
};

export default MobileProfilePreview;
