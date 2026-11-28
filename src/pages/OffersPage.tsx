import React from 'react';
import { PageId } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { TRANSLATIONS } from '../data/translations';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../components/ui/accordion';
import {
  ArrowRight,
  Check,
  Tag,
  Globe,
  Video,
  Bot,
  Workflow,
  MessageCircle,
  Database,
  Search,
  ExternalLink,
  Sparkles,
  Zap,
  CreditCard,
  Radio,
  QrCode,
  Star
} from 'lucide-react';

interface OffersPageProps {
  onNavigate: (page: PageId) => void;
}

const FIVERR_WEBSITE_GIG =
  'https://www.fiverr.com/avimistry4800/build-a-fast-responsive-website-with-react-or-wordpress';
const FIVERR_UGC_GIG =
  'https://www.fiverr.com/avimistry4800/create-ai-ugc-video-ads-with-multiple-hooks-for-tiktok-and-meta';

const AUTOMATION_ICONS = [Workflow, MessageCircle, Database, Bot, Search];

export const OffersPage: React.FC<OffersPageProps> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const t = TRANSLATIONS[language].offers;

  const webPlans = [t.landing, t.website];
  const ugcPlans = [t.ugcSingle, t.ugcPack, t.ugcSignature];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto pt-6 text-center space-y-6">
        <Badge variant="default" className="py-1 px-3.5 shadow-md">
          <Tag className="w-3.5 h-3.5 text-[#FF8A33]" />
          <span>{t.badge}</span>
        </Badge>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white font-['Outfit',sans-serif] leading-tight">
          {t.titleA}
          <span className="block mt-2 bg-gradient-to-r from-slate-900 via-slate-800 to-[#FF6B00] dark:from-white dark:via-slate-100 dark:to-[#FFA149] bg-clip-text text-transparent">
            {t.titleB}
          </span>
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
          {t.subtitle}
        </p>
        <div className="flex flex-col sm:flex-row gap-3.5 justify-center pt-2">
          <Button
            size="lg"
            variant="default"
            onClick={() => onNavigate('contact')}
            className="font-bold shadow-lg shadow-[#FF6B00]/25"
          >
            <span>{t.quoteCta}</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => onNavigate('ai-ugc')}
            className="border-slate-300 dark:border-white/10"
          >
            <span>{t.ugcCta}</span>
          </Button>
        </div>
      </section>

      {/* Websites & landing pages */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center space-y-3 mb-10">
          <Badge variant="secondary" className="font-mono text-xs text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-500/30 bg-cyan-50 dark:bg-cyan-950/40">
            <Globe className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>SUB-SECOND WEB STACK</span>
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            {t.webHeading}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            {t.webSub}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {webPlans.map((p) => {
            const featured = p.name === t.website.name;
            return (
              <Card
                key={p.name}
                glow
                className={`flex flex-col justify-between ${
                  featured ? 'border-[#FF6B00]/70 bg-gradient-to-b from-orange-50/80 via-white to-white dark:from-[#FF6B00]/10 dark:via-[#0C101C] dark:to-[#0C101C]' : ''
                }`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <CardTitle className="text-2xl">{p.name}</CardTitle>
                    {featured && (
                      <Badge variant="default" className="text-[10px] font-bold">
                        {t.popularLabel}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-baseline gap-2 pt-2">
                    <span className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                      {p.price}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 text-sm font-mono">{p.unit}</span>
                  </div>
                  <CardDescription className="pt-2 text-sm">{p.blurb}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-3">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider pt-2 border-t border-slate-100 dark:border-white/5">
                    What is included
                  </div>
                  <ul className="space-y-2.5">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter className="pt-4">
                  <Button
                    variant={featured ? 'default' : 'outline'}
                    size="lg"
                    className="w-full font-bold"
                    onClick={() => onNavigate('contact')}
                  >
                    <span>{p.cta}</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Button
            variant="ghost"
            onClick={() => onNavigate('websites')}
            className="text-[#FF6B00] dark:text-[#FFA149] hover:text-[#D45500] dark:hover:text-white font-bold"
          >
            <span>{t.webMoreCta}</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </section>

      {/* AI UGC video ads */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-10">
          <Badge variant="secondary" className="font-mono text-xs text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/30 bg-purple-50 dark:bg-purple-950/40">
            <Video className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>TIKTOK & REELS CREATIVE ENGINE</span>
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            {t.ugcHeading}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            {t.ugcSub}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {ugcPlans.map((p) => {
            const featured = p.name === t.ugcPack.name;
            return (
              <Card
                key={p.name}
                glow
                className={`flex flex-col justify-between ${
                  featured ? 'border-[#FF6B00]/70 bg-gradient-to-b from-orange-50/80 via-white to-white dark:from-[#FF6B00]/10 dark:via-[#0C101C] dark:to-[#0C101C]' : ''
                }`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <CardTitle className="text-xl">{p.name}</CardTitle>
                    {featured && (
                      <Badge variant="default" className="text-[10px] font-bold">
                        {t.popularLabel}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-baseline gap-2 pt-2">
                    <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                      {p.price}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 text-xs font-mono">{p.unit}</span>
                  </div>
                  <CardDescription className="pt-2 text-xs sm:text-sm">{p.blurb}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-3">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider pt-2 border-t border-slate-100 dark:border-white/5">
                    Specs & Turnaround
                  </div>
                  <ul className="space-y-2.5">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter className="pt-4">
                  <Button
                    variant={featured ? 'default' : 'outline'}
                    className="w-full font-bold"
                    onClick={() => onNavigate('contact')}
                  >
                    <span>{p.cta}</span>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Button
            variant="ghost"
            onClick={() => onNavigate('ai-ugc')}
            className="text-[#FF6B00] dark:text-[#FFA149] hover:text-[#D45500] dark:hover:text-white font-bold"
          >
            <span>{t.ugcMoreCta}</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </section>

      {/* Fiverr direct options */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <Card className="p-8 border-slate-200 dark:border-white/10 bg-white dark:bg-[#090D18]/90 shadow-sm">
          <div className="text-center space-y-2 mb-6">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">{t.fiverrHeading}</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">{t.fiverrSub}</p>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex flex-col justify-between space-y-4 shadow-xs">
              <div>
                <div className="font-bold text-slate-900 dark:text-white text-base">{t.fiverrWebName}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{t.fiverrWebLines}</p>
              </div>
              <a
                href={FIVERR_WEBSITE_GIG}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
              >
                <span>{t.fiverrWebCta}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex flex-col justify-between space-y-4 shadow-xs">
              <div>
                <div className="font-bold text-slate-900 dark:text-white text-base">{t.fiverrUgcName}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{t.fiverrUgcLines}</p>
              </div>
              <a
                href={FIVERR_UGC_GIG}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-500/40 hover:bg-purple-100 dark:hover:bg-purple-900/60 inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
              >
                <span>{t.fiverrUgcCta}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </Card>
      </section>

      {/* Automation Systems Grid */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-10">
          <Badge variant="secondary" className="font-mono text-xs text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/40">
            <Bot className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>WORKFLOW AUTOMATION & AI AGENTS</span>
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            {t.automationHeading}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            {t.automationSub}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.automationItems.map((item, i) => {
            const Icon = AUTOMATION_ICONS[i % AUTOMATION_ICONS.length];
            return (
              <Card key={item.name} glow className="p-6 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/10 dark:bg-[#FF6B00]/15 border border-[#FF6B00]/25 dark:border-[#FF6B00]/30 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#FF6B00] dark:text-[#FF8A33]" />
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">{item.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{item.blurb}</p>
                </div>
                <ul className="mt-4 space-y-2 border-t border-slate-100 dark:border-white/5 pt-3">
                  {item.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>

        <div className="text-center mt-10">
          <Button
            size="lg"
            variant="default"
            onClick={() => onNavigate('contact')}
            className="font-bold shadow-lg shadow-[#FF6B00]/25"
          >
            <span>{t.auditCta}</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </section>

      {/* NFC Smart Business Hardware & Stands */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-10">
          <Badge variant="secondary" className="font-mono text-xs text-[#D45500] dark:text-[#FFA149] border-[#FF6B00]/25 dark:border-[#FF6B00]/30 bg-orange-50 dark:bg-[#FF6B00]/10">
            <Radio className="w-3.5 h-3.5 text-[#FF6B00]" />
            <span>NFC HARDWARE & DIGITAL PROFILES</span>
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            {language === 'bn' ? 'এনএফসি স্মার্ট গ্যাজেট ও রিভিউ স্ট্যান্ড অফার' : 'NFC Smart Hardware & Review Stand Packages'}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            {language === 'bn' 
              ? 'জিরো-অ্যাপ রিকোয়ার্ড। একবার কিনুন এবং আনলিমিটেড লাইভ প্রোফাইল আপডেট উপভোগ করুন।' 
              : 'Zero app required. One-time hardware purchase with lifetime dynamic profile updates.'}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Google Review Stand */}
          <Card glow className="p-6 flex flex-col justify-between border-slate-200 dark:border-emerald-500/30 bg-white dark:bg-slate-900/90 shadow-sm hover:shadow-md">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">
                  Counter Top
                </span>
                <Star className="w-4 h-4 text-emerald-500 dark:text-emerald-400 fill-emerald-500 dark:fill-emerald-400" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">NFC Google Review Stand</h3>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium mt-0.5">গুগল রিভিউ কাউন্টার স্ট্যান্ড</p>
              <div className="mt-4 pb-3 border-b border-slate-100 dark:border-white/10">
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">৳ 1,000 – ৳ 1,900</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">$10 – $18 • One-time purchase</div>
                <div className="text-[10px] text-emerald-700 dark:text-emerald-300 font-medium mt-1">Acrylic (৳ 1,000) • Walnut (৳ 1,900)</div>
              </div>
              <ul className="mt-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Instant 1-tap Google Maps review form</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Anti-metal interference shielding</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>High-contrast fallback QR stand</span>
                </li>
              </ul>
            </div>
            <div className="mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('nfc')}
                className="w-full text-xs border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
              >
                <span>View Stand Details</span>
                <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          </Card>

          {/* Social Share Card */}
          <Card glow className="p-6 flex flex-col justify-between border-slate-200 dark:border-purple-500/30 bg-white dark:bg-slate-900/90 shadow-sm hover:shadow-md">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-500/30">
                  Creator Pick
                </span>
                <Radio className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">NFC Social Share Card</h3>
              <p className="text-xs text-purple-700 dark:text-purple-400 font-medium mt-0.5">সোশ্যাল শেয়ার কার্ড</p>
              <div className="mt-4 pb-3 border-b border-slate-100 dark:border-white/10">
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">৳ 850</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">$9 • One-time purchase</div>
                <div className="text-[10px] text-purple-700 dark:text-purple-300 font-medium mt-1">Unlimited dynamic social updates</div>
              </div>
              <ul className="mt-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>Consolidate Instagram, TikTok & YouTube</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>bKash / Nagad tip buttons</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>Live tap & visit analytics</span>
                </li>
              </ul>
            </div>
            <div className="mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('nfc')}
                className="w-full text-xs border-purple-300 dark:border-purple-500/40 text-purple-800 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/50"
              >
                <span>View Card Details</span>
                <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          </Card>

          {/* Smart Ring & Tags */}
          <Card glow className="p-6 flex flex-col justify-between border-slate-200 dark:border-cyan-500/30 bg-white dark:bg-slate-900/90 shadow-sm hover:shadow-md">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/30">
                  Wearable Tech
                </span>
                <Zap className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">NFC Smart Ring & Tags</h3>
              <p className="text-xs text-cyan-700 dark:text-cyan-400 font-medium mt-0.5">স্মার্ট রিং ও ট্যাগস</p>
              <div className="mt-4 pb-3 border-b border-slate-100 dark:border-white/10">
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">৳ 800 – ৳ 1,900</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">$8 – $18 • Battery-Free</div>
                <div className="text-[10px] text-cyan-700 dark:text-cyan-300 font-medium mt-1">Tags (৳ 800) • Ceramic Ring (৳ 1,900)</div>
              </div>
              <ul className="mt-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  <span>IP68 waterproof micro-ceramic</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  <span>Passive RF power — never needs charging</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  <span>Emergency contact & keycard support</span>
                </li>
              </ul>
            </div>
            <div className="mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('nfc')}
                className="w-full text-xs border-cyan-300 dark:border-cyan-500/40 text-cyan-800 dark:text-cyan-300 hover:bg-cyan-50 dark:hover:bg-cyan-950/50"
              >
                <span>View Wearables</span>
                <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          </Card>

          {/* Business Card */}
          <Card glow className="p-6 flex flex-col justify-between border-slate-200 dark:border-orange-500/30 bg-white dark:bg-slate-900/90 shadow-sm hover:shadow-md">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-500/10 text-[#D45500] dark:text-orange-400 border border-orange-200 dark:border-orange-500/30">
                  Executive
                </span>
                <CreditCard className="w-4 h-4 text-[#FF6B00] dark:text-[#FF8A33]" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">NFC Business Card</h3>
              <p className="text-xs text-[#FF6B00] font-medium mt-0.5">ডিজিটাল বিজনেস কার্ড</p>
              <div className="mt-4 pb-3 border-b border-slate-100 dark:border-white/10">
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">৳ 990 – ৳ 4,500</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">$10 – $42 • 1-Tap Save</div>
                <div className="text-[10px] text-amber-700 dark:text-amber-300 font-medium mt-1">PVC (৳ 990) • Luxury Laser Metal (৳ 4,500)</div>
              </div>
              <ul className="mt-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#FF6B00] dark:text-[#FF8A33] shrink-0" />
                  <span>1-click vCard phonebook download</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#FF6B00] dark:text-[#FF8A33] shrink-0" />
                  <span>Custom UV print & laser engraving</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#FF6B00] dark:text-[#FF8A33] shrink-0" />
                  <span>Dynamic profile at hightechenterprise.xyz</span>
                </li>
              </ul>
            </div>
            <div className="mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onNavigate('nfc')}
                className="w-full text-xs border-orange-300 dark:border-orange-500/40 text-orange-800 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-950/50"
              >
                <span>View Card Specs</span>
                <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* FAQ with shadcn Accordion */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-black text-center text-slate-900 dark:text-white font-['Outfit',sans-serif] mb-8">
          {t.faqHeading}
        </h2>
        <Accordion type="single" collapsible className="w-full">
          {t.faqs.map((f, i) => (
            <AccordionItem key={i} value={`offer-faq-${i}`}>
              <AccordionTrigger>{f.q}</AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Final Conversion Banner */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <div className="rounded-3xl border border-[#FF6B00]/30 bg-gradient-to-b from-orange-50/80 via-white to-slate-50 dark:from-[#FF6B00]/15 dark:via-[#0C101C] dark:to-[#07090E] p-10 sm:p-14 shadow-sm dark:shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-1/2 translate-x-1/2 w-80 h-80 bg-[#FF6B00]/15 dark:bg-[#FF6B00]/20 blur-[100px] rounded-full pointer-events-none" />
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            {t.finalHeading}
          </h2>
          <p className="text-slate-600 dark:text-slate-300 mt-4 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            {t.finalSub}
          </p>
          <div className="mt-8 flex justify-center">
            <Button
              size="lg"
              variant="default"
              onClick={() => onNavigate('contact')}
              className="font-bold text-base shadow-xl shadow-[#FF6B00]/25 h-13 px-8"
            >
              <MessageCircle className="w-5 h-5 mr-1" />
              <span>{t.finalCta}</span>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
