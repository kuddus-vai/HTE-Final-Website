import React from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  Sparkles, 
  ArrowRight, 
  MessageCircle, 
  Video, 
  Layers, 
  ShieldCheck, 
  CheckCircle2, 
  Zap, 
  Star 
} from 'lucide-react';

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

export const Hero: React.FC<HeroProps> = ({
  trustBadge,
  headline = {
    line1: 'High-Converting Websites',
    line2: '& AI UGC Video Ads for Brands'
  },
  subtitle = 'We build lightning-fast web flagships ($300–$700), viral AI UGC ad creatives ($20/video), and automated WhatsApp order-dispatch engines for high-growth DTC brands in US, UK, UAE & Bangladesh.',
  buttons,
  onOpenDemoModal,
  onNavigate
}) => {
  return (
    <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      {/* Dynamic Background Glow & Minimalist Grid */}
      <div className="absolute inset-0 bg-cyber-grid opacity-60 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] sm:w-[900px] h-[400px] bg-gradient-to-tr from-[#FF6B00]/15 via-[#FF8A33]/10 to-cyan-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-72 h-72 bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8">
        
        {/* Floating Trust Badge using shadcn Badge */}
        {trustBadge && (
          <div className="inline-flex items-center gap-2">
            <Badge variant="default" className="py-1.5 px-4 text-xs sm:text-sm font-semibold rounded-full shadow-lg shadow-[#FF6B00]/10 border-[#FF6B00]/30 bg-[#FF6B00]/10 text-white backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-[#FF8A33] animate-pulse" />
              <span>{trustBadge.text}</span>
            </Badge>
          </div>
        )}

        {/* Hero Main Headline with High-End Typography */}
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight text-white font-['Outfit',sans-serif] leading-[1.04]">
            {headline.line1}
            <span className="block mt-2 bg-gradient-to-r from-white via-slate-100 to-[#FFA149] bg-clip-text text-transparent">
              {headline.line2}
            </span>
          </h1>
        </div>

        {/* Subtitle */}
        <p className="max-w-3xl mx-auto text-base sm:text-lg md:text-xl text-slate-300 font-normal leading-relaxed">
          {subtitle}
        </p>

        {/* Strategic CTA Buttons using shadcn Button component */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          {buttons?.primary ? (
            <Button
              size="lg"
              variant="default"
              onClick={buttons.primary.onClick}
              className="w-full sm:w-auto h-13 px-8 text-base shadow-xl shadow-[#FF6B00]/30 hover:scale-[1.02] active:scale-[0.98] transition-transform"
            >
              <span>{buttons.primary.text}</span>
              <ArrowRight className="w-5 h-5 ml-1" />
            </Button>
          ) : (
            <Button
              size="lg"
              variant="default"
              onClick={onOpenDemoModal}
              className="w-full sm:w-auto h-13 px-8 text-base shadow-xl shadow-[#FF6B00]/30 hover:scale-[1.02] active:scale-[0.98] transition-transform"
            >
              <Sparkles className="w-5 h-5 mr-1 text-amber-200" />
              <span>Get Free Blueprint & Quote</span>
              <ArrowRight className="w-5 h-5 ml-1" />
            </Button>
          )}

          {buttons?.secondary ? (
            <Button
              size="lg"
              variant="outline"
              onClick={buttons.secondary.onClick}
              className="w-full sm:w-auto h-13 px-7 text-base border-white/15 bg-white/[0.04] hover:bg-white/[0.09] text-white backdrop-blur-md"
            >
              <span>{buttons.secondary.text}</span>
            </Button>
          ) : (
            <Button
              size="lg"
              variant="outline"
              onClick={() => onNavigate && onNavigate('offers')}
              className="w-full sm:w-auto h-13 px-7 text-base border-white/15 bg-white/[0.04] hover:bg-white/[0.09] text-white backdrop-blur-md"
            >
              <span>Explore Public Pricing</span>
            </Button>
          )}
        </div>

        {/* 3 Value Pillars Mini Bar */}
        <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5 max-w-3xl mx-auto text-left">
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/30 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-[#FF8A33]" />
            </div>
            <div>
              <div className="text-white font-bold text-sm">0.5s Web Speed</div>
              <div className="text-xs text-slate-400">High-converting landing pages</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center shrink-0">
              <Video className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <div className="text-white font-bold text-sm">AI UGC Ads ($20)</div>
              <div className="text-xs text-slate-400">Creator-style in 48 hours</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-white font-bold text-sm">24/7 WhatsApp AI</div>
              <div className="text-xs text-slate-400">Pathao & Steadfast sync</div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default Hero;
