import React, { useState, useEffect } from 'react';
import { Logo } from './Logo';
import { COMPANY_INFO } from '../data/mockData';
import { PageId } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { TRANSLATIONS } from '../data/translations';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  MessageCircle, 
  Menu, 
  X, 
  ArrowRight, 
  Sparkles, 
  PhoneCall, 
  Globe, 
  Languages, 
  ExternalLink,
  ChevronDown,
  Layers,
  Flame,
  CheckCircle2
} from 'lucide-react';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenDemoModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  currentPage, 
  onNavigate, 
  onOpenDemoModal 
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, toggleLanguage, detectedCountry } = useLanguage();
  const t = TRANSLATIONS[language];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Clean primary menu items for the main navbar to eliminate clutter
  const primaryNavItems: { id: PageId; label: string; badge?: string }[] = [
    { id: 'websites', label: language === 'bn' ? 'ওয়েবসাইট' : 'Websites' },
    { id: 'ai-ugc', label: language === 'bn' ? 'AI UGC অ্যাডস' : 'AI UGC Ads', badge: '$20' },
    { id: 'automation', label: language === 'bn' ? 'অটোমেশন' : 'Automation' },
    { id: 'nfc', label: language === 'bn' ? 'স্মার্ট এনএফসি' : 'Smart NFC', badge: 'New' },
    { id: 'offers', label: language === 'bn' ? 'অফার ও প্রাইসিং' : 'Offers & Pricing' },
    { id: 'demos', label: language === 'bn' ? 'লাইভ ডেমো' : 'Live Demos' },
    { id: 'about', label: language === 'bn' ? 'আমাদের সম্পর্কে' : 'About' },
  ];

  const handleLinkClick = (pageId: PageId) => {
    onNavigate(pageId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      {/* Sleek Announcement Pill Bar */}
      <div className="bg-[#07090E]/90 border-b border-white/[0.06] backdrop-blur-md py-1.5 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px] text-slate-300">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-emerald-400 font-mono font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              {t.navbar.alwaysOpen}
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400">{t.navbar.headquarters}</span>
            <span className="text-slate-600">•</span>
            <a 
              href="https://monitor.hightechenterprise.xyz/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-mono text-[10px] transition-colors"
            >
              <span>{t.navbar.pulseMonitor}</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[10px] text-slate-400 font-mono px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/5">
              IP: {detectedCountry ? `${detectedCountry}` : 'Auto'}
            </span>

            <button
              onClick={toggleLanguage}
              className="text-slate-300 hover:text-white flex items-center gap-1.5 font-medium transition-colors cursor-pointer"
            >
              <Languages className="w-3 h-3 text-[#FF8A33]" />
              <span>{language === 'bn' ? 'বাংলা' : 'English'}</span>
            </button>

            <span className="text-slate-600">•</span>
            <a 
              href={`tel:${COMPANY_INFO.phone}`} 
              className="text-[#FFA149] hover:underline flex items-center gap-1 font-mono text-[11px]"
            >
              <PhoneCall className="w-3 h-3" />
              <span>{COMPANY_INFO.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Glass Navigation Bar */}
      <div className={`px-4 sm:px-6 lg:px-8 transition-all duration-300 ${isScrolled ? 'py-2.5' : 'py-3.5'}`}>
        <div className="max-w-7xl mx-auto">
          <nav className="flex items-center justify-between rounded-2xl bg-[#090D18]/85 border border-white/[0.08] px-4 sm:px-6 py-2.5 shadow-2xl backdrop-blur-xl transition-all">
            {/* Brand Logo */}
            <button 
              onClick={() => handleLinkClick('home')}
              className="flex items-center gap-2 text-left focus:outline-none cursor-pointer group"
            >
              <Logo size="md" />
            </button>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-1">
              {primaryNavItems.map((item) => {
                const isActive = currentPage === item.id || (item.id === 'demos' && currentPage === 'portfolio');
                return (
                  <button
                    key={item.id}
                    onClick={() => handleLinkClick(item.id)}
                    className={`relative px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'text-white bg-white/[0.08] shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-[#FF6B00]/20 text-[#FFA149] border border-[#FF6B00]/30 font-bold">
                        {item.badge}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute bottom-1 left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-[#FF6B00] to-transparent rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Actions: Direct WhatsApp & shadcn Quote Button */}
            <div className="hidden sm:flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleLinkClick('dashboard')}
                className={`text-xs border-slate-700/80 hover:bg-slate-800 ${currentPage === 'dashboard' ? 'bg-[#FF6B00]/15 text-[#FFA149] border-[#FF6B00]/40' : 'text-slate-300'}`}
              >
                <span>{language === 'bn' ? 'ড্যাশবোর্ড' : 'NFC Portal'}</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={toggleLanguage}
                className="hidden xl:inline-flex text-xs border-white/10"
              >
                <Languages className="w-3.5 h-3.5 text-[#FF8A33]" />
                <span>{language === 'bn' ? 'EN' : 'বাং'}</span>
              </Button>

              <a
                href={COMPANY_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 hover:bg-emerald-900/40 hover:border-emerald-500/50 transition-all"
                title="WhatsApp Direct Contact"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>WhatsApp</span>
              </a>

              <Button
                variant="default"
                size="sm"
                onClick={onOpenDemoModal}
                className="font-bold text-xs shadow-md shadow-[#FF6B00]/25"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                <span>{language === 'bn' ? 'ফ্রি কোট' : 'Get Free Quote'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                onClick={toggleLanguage}
                className="p-2 rounded-xl text-slate-300 hover:text-white bg-white/[0.04] border border-white/10 text-xs font-bold"
              >
                {language === 'bn' ? 'EN' : 'বাং'}
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-slate-300 hover:text-white bg-white/[0.04] border border-white/10"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </nav>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden px-4 pb-4">
          <div className="max-w-7xl mx-auto rounded-2xl bg-[#090D18]/95 border border-white/10 p-5 shadow-2xl backdrop-blur-2xl space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {primaryNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleLinkClick(item.id)}
                  className={`p-3 rounded-xl text-left text-xs font-bold transition-all border ${
                    currentPage === item.id
                      ? 'bg-[#FF6B00]/15 text-[#FFA149] border-[#FF6B00]/40'
                      : 'bg-white/[0.02] text-slate-300 border-white/5 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#FF6B00]/20 text-[#FFA149]">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-white/10 space-y-2">
              <Button
                variant="default"
                className="w-full justify-center"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenDemoModal();
                }}
              >
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>{language === 'bn' ? 'ফ্রি প্রোটোটাইপ ও কোটেশন নিন' : 'Claim Free Prototype & Quote'}</span>
              </Button>

              <a
                href={COMPANY_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-center text-emerald-300 bg-emerald-950/50 border border-emerald-500/30 flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>WhatsApp: {COMPANY_INFO.phone}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
