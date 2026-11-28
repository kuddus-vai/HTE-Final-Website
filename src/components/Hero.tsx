import React from 'react';
import { Button } from './ui/button';
import {
  Sparkles,
  ArrowRight,
  MessageCircle,
  Zap,
} from 'lucide-react';

export interface HeroPillar {
  title: string;
  subtitle: string;
}

export interface HeroProps {
  trustBadge?: {
    text: string;
    icons?: string[];
  };
  headline?: {
    line1: string;
    line2: string;
  };
  subtitle?: string;
  pillars?: HeroPillar[];
  buttons?: {
    primary?: {
      text: string;
      onClick?: () => void;
    };
    secondary?: {
      text: string;
      onClick?: () => void;
    };
  };
  className?: string;
  onOpenDemoModal?: () => void;
  onNavigate?: (page: any) => void;
}

const DEFAULT_PILLARS: HeroPillar[] = [
  {
    title: '0.5s Web Flagships',
    subtitle: 'Conversion-ready websites & landing pages',
  },
  {
    title: '24/7 WhatsApp AI',
    subtitle: 'Auto orders with Pathao & Steadfast sync',
  },
  {
    title: 'AI Ads & Smart NFC',
    subtitle: 'Video creatives & 1-tap digital cards',
  },
];

const PILLAR_ICONS = [
  {
    Icon: Zap,
    boxClass: 'bg-[#FF6B00]/10 dark:bg-[#FF6B00]/15 border-[#FF6B00]/25 dark:border-[#FF6B00]/30',
    iconClass: 'text-[#FF6B00] dark:text-[#FF8A33]',
  },
  {
    Icon: MessageCircle,
    boxClass: 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/25 dark:border-emerald-500/30',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    Icon: Sparkles,
    boxClass: 'bg-amber-500/10 dark:bg-amber-500/15 border-amber-500/25 dark:border-amber-500/30',
    iconClass: 'text-amber-600 dark:text-amber-400',
  },
];

export const Hero: React.FC<HeroProps> = ({
  trustBadge,
  headline = {
    line1: 'Smart Business Systems.',
    line2: 'Built for Digital Growth.',
  },
  subtitle = 'High-Tech Enterprise engineers sub-second websites, 24/7 WhatsApp AI sales automation, converting AI video ads, and smart NFC solutions for modern brands.',
  pillars = DEFAULT_PILLARS,
  buttons,
  onOpenDemoModal,
  onNavigate,
}) => {
  const activePillars = pillars && pillars.length > 0 ? pillars : DEFAULT_PILLARS;

  return (
    <section className="relative min-h-[88vh] flex items-center justify-center overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20 px-4 sm:px-6 lg:px-8">
      {/* Subtle Ambient Background & Minimalist Grid */}
      <div className="absolute inset-0 bg-cyber-grid opacity-50 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] sm:w-[900px] h-[380px] bg-gradient-to-tr from-[#FF6B00]/12 via-[#FF8A33]/8 to-transparent blur-[130px] rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto text-center space-y-7 sm:space-y-8">
        {/* Unboxed Editorial Trust Kicker (WCAG AA contrast in Light & Dark modes) */}
        {trustBadge && (
          <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#C24E00] dark:text-[#FFA149] max-w-2xl mx-auto [text-wrap:balance]">
            {trustBadge.text}
          </p>
        )}

        {/* Hero Display Headline with Bengali Matra-Safe Line Height & Balance */}
        <div className="space-y-2">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 dark:text-white font-['Outfit',sans-serif] leading-[1.15] [text-wrap:balance]">
            <span className="block">{headline.line1}</span>
            <span className="block mt-2 pb-1.5 bg-gradient-to-r from-slate-900 via-slate-800 to-[#FF6B00] dark:from-white dark:via-slate-100 dark:to-[#FFA149] bg-clip-text text-transparent">
              {headline.line2}
            </span>
          </h1>
        </div>

        {/* Subtitle */}
        <p className="max-w-3xl mx-auto text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-300 font-normal leading-relaxed [text-wrap:pretty]">
          {subtitle}
        </p>

        {/* Primary & Secondary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          {buttons?.primary ? (
            <Button
              size="lg"
              variant="default"
              onClick={buttons.primary.onClick}
              className="w-full sm:w-auto h-13 px-8 text-base shadow-lg shadow-[#FF6B00]/20 hover:scale-[1.015] active:scale-[0.985] transition-transform whitespace-nowrap"
            >
              <span>{buttons.primary.text}</span>
              <ArrowRight className="w-5 h-5 ml-1" />
            </Button>
          ) : (
            <Button
              size="lg"
              variant="default"
              onClick={onOpenDemoModal}
              className="w-full sm:w-auto h-13 px-8 text-base shadow-lg shadow-[#FF6B00]/20 hover:scale-[1.015] active:scale-[0.985] transition-transform whitespace-nowrap"
            >
              <span>Get a Free Quote</span>
              <ArrowRight className="w-5 h-5 ml-1" />
            </Button>
          )}

          {buttons?.secondary ? (
            <Button
              size="lg"
              variant="outline"
              onClick={buttons.secondary.onClick}
              className="w-full sm:w-auto h-13 px-7 text-base border-slate-300 dark:border-white/15 bg-white dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.09] text-slate-800 dark:text-white whitespace-nowrap"
            >
              <span>{buttons.secondary.text}</span>
            </Button>
          ) : (
            <Button
              size="lg"
              variant="outline"
              onClick={() => onNavigate && onNavigate('offers')}
              className="w-full sm:w-auto h-13 px-7 text-base border-slate-300 dark:border-white/15 bg-white dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.09] text-slate-800 dark:text-white whitespace-nowrap"
            >
              <span>Explore Public Pricing</span>
            </Button>
          )}
        </div>

        {/* Localized 3 Value Pillars Strip */}
        <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto text-left">
          {activePillars.slice(0, 3).map((pillar, idx) => {
            const { Icon, boxClass, iconClass } = PILLAR_ICONS[idx % PILLAR_ICONS.length];
            return (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex items-center gap-3.5 transition-colors"
              >
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${boxClass}`}
                >
                  <Icon className={`w-5 h-5 ${iconClass}`} />
                </div>
                <div className="min-w-0">
                  <div className="text-slate-900 dark:text-white font-bold text-sm leading-snug">
                    {pillar.title}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
                    {pillar.subtitle}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Hero;
