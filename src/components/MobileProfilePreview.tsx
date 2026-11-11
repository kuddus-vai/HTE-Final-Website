import React, { useState } from 'react';
import { NfcProfile } from '../types/nfc';
import { downloadVCard } from '../utils/vcard';
import { Badge } from './ui/badge';
import { 
  UserPlus, 
  MessageCircle, 
  Globe, 
  ExternalLink, 
  Check, 
  Copy, 
  Building2, 
  Sparkles, 
  Wifi, 
  Battery, 
  Smartphone,
  ShieldCheck,
  Share2,
  Phone,
  Mail,
  MapPin,
  Loader2,
  ArrowRight,
  Maximize2
} from 'lucide-react';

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
  onCopyLink
}) => {
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);

  // Derived links directly from Supabase profile data
  const cleanPhone = (profile.phone || '').replace(/[^0-9]/g, '');
  const existingWhatsappLink = profile.social_links?.find(l => l.platform === 'whatsapp' && l.is_active)?.url;
  const whatsappUrl = existingWhatsappLink || (
    cleanPhone 
      ? `https://wa.me/${cleanPhone}?text=Hi%20${encodeURIComponent(profile.full_name)},%20I%20connected%20via%20your%20High-Tech%20Enterprise%20NFC%20Smart%20Card!`
      : 'https://wa.me/8801996921149'
  );

  const websiteUrl = profile.website?.trim() || `https://hightechenterprise.xyz/${profile.slug}`;
  const publicCardUrl = `https://hightechenterprise.xyz/${profile.slug}`;
  const themeColor = profile.theme_color || '#FF6B00';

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

  // Glass card content
  const previewCardContent = (
    <div className="relative rounded-[2rem] overflow-hidden bg-[#0A0E1A]/85 border border-white/15 backdrop-blur-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.2)] text-left flex flex-col justify-between">
      
      {/* Ambient Radial Glass Backlight */}
      <div 
        className="absolute top-0 right-1/2 translate-x-1/2 w-64 h-44 rounded-full blur-[70px] pointer-events-none opacity-40 transition-colors duration-500"
        style={{ backgroundColor: themeColor }}
      />
      <div className="absolute -bottom-10 -left-10 w-44 h-44 rounded-full bg-cyan-500/15 blur-[60px] pointer-events-none" />

      {/* Top Banner / Cover */}
      <div className="relative h-28 w-full bg-slate-900/80 overflow-hidden border-b border-white/10">
        {profile.cover_url ? (
          <img
            src={profile.cover_url}
            alt="Cover"
            className="w-full h-full object-cover opacity-75"
          />
        ) : (
          <div 
            className="w-full h-full bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900"
            style={{ backgroundImage: `radial-gradient(circle at 80% 20%, ${themeColor}33, transparent 60%)` }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E1A] via-transparent to-black/30" />

        {/* Live Tap Link Pill */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            className="px-2 py-1 rounded-full bg-black/60 hover:bg-black/90 text-[10px] font-mono text-white/90 border border-white/20 backdrop-blur-md flex items-center gap-1 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            title="Copy Public NFC URL"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-[#FFA149]" />}
            <span>/{profile.slug}</span>
          </button>
        </div>
      </div>

      {/* Profile Header & Avatar */}
      <div className="px-5 pt-0 -mt-12 relative space-y-3 z-10">
        <div className="flex items-end justify-between">
          {/* Avatar with dynamic theme ring */}
          <div className="relative w-20 h-20 rounded-2xl p-0.5 bg-[#0A0E1A] shadow-xl group">
            <div 
              className="w-full h-full rounded-[14px] p-0.5"
              style={{ background: `linear-gradient(135deg, ${themeColor}, rgba(255,255,255,0.3))` }}
            >
              <img
                src={profile.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}
                alt={profile.full_name}
                className="w-full h-full rounded-[12px] object-cover bg-slate-900"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80';
                }}
              />
            </div>
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#0A0E1A] flex items-center justify-center shadow-xs" title="NFC Authenticated">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            </span>
          </div>

          {/* Active Hardware UID Badge */}
          {profile.card_uid ? (
            <Badge variant="outline" className="text-[9px] font-mono border-emerald-500/40 text-emerald-300 bg-emerald-950/60 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1 animate-pulse" />
              {profile.card_uid}
            </Badge>
          ) : (
            <Badge variant="outline" className="text-[9px] font-mono border-white/10 text-slate-400 bg-black/40">
              NFC SMART CARD
            </Badge>
          )}
        </div>

        {/* User Identity Info */}
        <div className="space-y-0.5">
          <h3 className="text-lg font-black text-white font-['Outfit',sans-serif] leading-tight flex items-center gap-1.5">
            <span>{profile.full_name}</span>
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          </h3>
          <p className="text-xs font-semibold" style={{ color: themeColor }}>
            {profile.designation || 'Professional'}
          </p>
          {profile.company_name && (
            <p className="text-[11px] text-slate-300 font-mono flex items-center gap-1 pt-0.5">
              <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="truncate">{profile.company_name}</span>
            </p>
          )}
        </div>

        {/* Bio Glass Card */}
        {profile.bio && (
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-[11px] text-slate-300 leading-relaxed backdrop-blur-xs">
            <p className="line-clamp-2">{profile.bio}</p>
          </div>
        )}

        {/* =========================================================================
            PRIMARY ACTION BUTTONS TRIO (Save Contact, WhatsApp Chat, Visit Website)
           ========================================================================= */}
        <div className="space-y-2 pt-1">
          
          {/* 1. 'Save Contact' Button */}
          <button
            type="button"
            onClick={handleSaveContact}
            disabled={isSaving}
            className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 transition-all shadow-lg active:scale-98 cursor-pointer relative overflow-hidden group"
            style={{
              backgroundColor: themeColor,
              boxShadow: `0 8px 20px -4px ${themeColor}66`
            }}
          >
            {/* Shimmer line */}
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />

            {hasSaved ? (
              <>
                <Check className="w-4 h-4 text-white animate-bounce" />
                <span>Contact Saved to Phone!</span>
              </>
            ) : isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Generating .vcf Contact...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4 text-white" />
                <span>Save Contact</span>
              </>
            )}
          </button>

          {/* 2 & 3. 'WhatsApp Chat' & 'Visit Website' Dual Glass Buttons */}
          <div className="grid grid-cols-2 gap-2">
            
            {/* WhatsApp Chat Button */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-sm hover:shadow-emerald-500/20 backdrop-blur-md"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">WhatsApp Chat</span>
            </a>

            {/* Visit Website Button */}
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-sm hover:shadow-cyan-500/20 backdrop-blur-md"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="truncate">Visit Website</span>
              <ExternalLink className="w-2.5 h-2.5 text-cyan-400/70" />
            </a>

          </div>
        </div>

        {/* Quick Contact Micro-Pills */}
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          {profile.phone && (
            <a
              href={`tel:${profile.phone}`}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 text-[10px] text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors font-mono"
            >
              <Phone className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="truncate">{profile.phone}</span>
            </a>
          )}
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 text-[10px] text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors font-mono"
            >
              <Mail className="w-3 h-3 text-cyan-400 shrink-0" />
              <span className="truncate">{profile.email}</span>
            </a>
          )}
        </div>

        {/* Social Links Mini Glass Grid (if available) */}
        {profile.social_links && profile.social_links.filter(l => l.is_active).length > 0 && (
          <div className="pt-2 border-t border-white/10 space-y-1.5">
            <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
              Active Connected Channels
            </div>
            <div className="flex flex-wrap gap-1.5">
              {profile.social_links.filter(l => l.is_active).slice(0, 4).map(link => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-[10px] text-slate-300 hover:text-white transition-all flex items-center gap-1 group font-medium"
                >
                  <span className="text-[10px]">{link.title}</span>
                  <ArrowRight className="w-2.5 h-2.5 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-transform" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Address if present */}
        {profile.address && (
          <div className="pt-1 text-[10px] text-slate-400 flex items-center gap-1 font-mono">
            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
            <span className="truncate">{profile.address}</span>
          </div>
        )}

      </div>

      {/* Footer Branding Bar */}
      <div className="mt-4 px-4 py-2 border-t border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span className="flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-[#FF8A33]" />
          <span>High-Tech NFC</span>
        </span>
        <span className="text-slate-400">TAP TO CONNECT</span>
      </div>
    </div>
  );

  // If device frame is disabled, render direct glass card
  if (!showDeviceFrame) {
    return (
      <div className={`w-full max-w-sm mx-auto ${className}`}>
        {previewCardContent}
      </div>
    );
  }

  // Realistic Smartphone Device Bezel Frame
  return (
    <div className={`w-full max-w-sm mx-auto ${className}`}>
      <div className="relative rounded-[2.8rem] p-3.5 bg-gradient-to-b from-[#1E293B] via-[#0F172A] to-[#020617] border-2 border-white/20 shadow-[0_30px_70px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.1),inset_0_1px_2px_rgba(255,255,255,0.3)]">
        
        {/* Outer Phone Buttons */}
        <div className="absolute -left-[5px] top-24 w-1 h-8 rounded-l-md bg-slate-700/80" />
        <div className="absolute -left-[5px] top-36 w-1 h-8 rounded-l-md bg-slate-700/80" />
        <div className="absolute -right-[5px] top-28 w-1 h-12 rounded-r-md bg-slate-700/80" />

        {/* Top Dynamic Island / Speaker Notch & Status Bar */}
        <div className="px-5 pt-1.5 pb-2 flex items-center justify-between text-[10px] font-mono font-bold text-white/80 z-20 relative">
          <span>9:41</span>
          
          {/* Dynamic Island pill */}
          <div className="w-20 h-4 rounded-full bg-black border border-white/10 flex items-center justify-center gap-1.5 px-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="w-1 h-1 rounded-full bg-white/40" />
          </div>

          <div className="flex items-center gap-1.5">
            <Wifi className="w-3 h-3 text-white/70" />
            <Battery className="w-3.5 h-3.5 text-emerald-400" />
          </div>
        </div>

        {/* Screen Bezel Inset */}
        <div className="relative rounded-[2.2rem] overflow-hidden bg-black">
          {previewCardContent}
        </div>

        {/* Bottom Home Indicator Bar */}
        <div className="pt-2 pb-0.5 flex justify-center">
          <div className="w-28 h-1 rounded-full bg-white/30" />
        </div>
      </div>
    </div>
  );
};

export default MobileProfilePreview;
