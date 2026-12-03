import React, { useState } from 'react';
import { PageId } from '../types';
import { SHOW_URBAN_BEAST_BD } from '../data/liveDemos';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { 
  CreditCard, 
  Star, 
  Share2, 
  Sparkles, 
  Check, 
  ArrowRight, 
  Smartphone, 
  ShieldCheck, 
  ExternalLink, 
  QrCode, 
  Zap, 
  Radio, 
  Award, 
  Users, 
  Building2, 
  ShoppingBag,
  HelpCircle,
  Eye,
  KeyRound,
  Download
} from 'lucide-react';

interface NfcProductPageProps {
  onNavigate: (page: PageId) => void;
  onOpenDemoModal: () => void;
}

export const NfcProductPage: React.FC<NfcProductPageProps> = ({ onNavigate, onOpenDemoModal }) => {
  const [selectedProductIndex, setSelectedProductIndex] = useState(0);

  const products = [
    {
      id: 'business-card',
      title: 'NFC Smart Business Card',
      bengaliTitle: 'এনএফসি ডিজিটাল বিজনেস কার্ড',
      badge: 'Bestseller for Executives',
      badgeColor: 'border-orange-500/40 text-orange-400 bg-orange-500/10',
      tagline: '1-Tap instant contact exchange. Never print paper cards again.',
      description: 'Engineered for founders, executives, consultants, and sales directors. Tap against any modern smartphone to instantly download a full contact card (.vcf) directly into their phonebook without any third-party app.',
      demoSlug: 'avimistry',
      demoLabel: 'View Executive Card (/avimistry)',
      specs: [
        'NTAG216 High-Frequency NFC Chip (888 bytes)',
        'Dual-surface Laser Engraved Matte PVC or Anodized Metal',
        'Dynamic profile updating anytime without reprinting',
        'Built-in Fallback Dynamic QR code on reverse',
        'Zero-app required — Native iOS & Android support'
      ],
      priceBDT: '৳ 990 – ৳ 4,500',
      priceUSD: '$10 – $42',
      priceNote: 'Matte PVC (৳ 990) • Luxury Laser Metal Card (৳ 4,500)',
      deliveryTime: '24-48 Hours Express in BD'
    },
    {
      id: 'google-review',
      title: 'NFC Google Review Stand',
      bengaliTitle: 'এনএফসি গুগল রিভিউ স্ট্যান্ড',
      badge: '5x Local Review Booster',
      badgeColor: 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10',
      tagline: 'Multiply your Google Maps 5-star ratings right at the cashier counter.',
      description: 'Designed for restaurants, cafes, dental clinics, beauty salons, and retail showrooms. Customers simply tap their phone at the counter or scan the high-contrast QR code to open your verified Google Review form in 1 second.',
      demoSlug: SHOW_URBAN_BEAST_BD ? 'urban-beast-review' : '',
      demoLabel: SHOW_URBAN_BEAST_BD ? 'View Review Stand (/urban-beast-review)' : '',
      specs: [
        'Ultra-durable Crystal Acrylic or Walnut Wood base',
        'Anti-interference Ferrite shielding for metal desks',
        'Direct deeplink to verified Google Business CID',
        'Real-time tap count & conversion analytics',
        'Custom enterprise logo printing included'
      ],
      priceBDT: '৳ 1,000 – ৳ 1,900',
      priceUSD: '$10 – $18',
      priceNote: 'Crystal Acrylic (৳ 1,000) • Premium Walnut / Metal (৳ 1,900)',
      deliveryTime: 'Same Day Dispatch in Dhaka'
    },
    {
      id: 'social-share',
      title: 'NFC Social Share Card',
      bengaliTitle: 'এনএফসি সোশ্যাল শেয়ার কার্ড',
      badge: 'Creator & Event Networker',
      badgeColor: 'border-purple-500/40 text-purple-400 bg-purple-500/10',
      tagline: 'Connect Instagram, TikTok, YouTube, WhatsApp & Spotify in 1 tap.',
      description: 'The ultimate tool for creators, music artists, DJs, photographers, and influencers. Consolidate your entire digital footprint into a responsive, high-speed micro-hub hosted under your personal slug.',
      demoSlug: 'aumecho',
      demoLabel: 'View Creator Hub (/aumecho)',
      specs: [
        'Rich media preview cards & direct streaming embeds',
        'Unlimited social channels & portfolio links',
        'Vibrant holographic, neon, or matte black finishes',
        'Integrated tip jar / bKash / Nagad / PayPal buttons',
        'Scan geo-metrics and engagement analytics'
      ],
      priceBDT: '৳ 850',
      priceUSD: '$9',
      priceNote: 'One-time purchase • Unlimited dynamic updates',
      deliveryTime: '24-48 Hours Express in BD'
    },
    {
      id: 'smart-ring-tags',
      title: 'NFC Smart Ring & Wearable Tags',
      bengaliTitle: 'এনএফসি স্মার্ট রিং ও ট্যাগস',
      badge: 'Next-Gen Wearable Tech',
      badgeColor: 'border-cyan-500/40 text-cyan-400 bg-cyan-500/10',
      tagline: 'Wear your digital identity on your finger. Zero charging needed.',
      description: 'IP68 waterproof micro-ceramic rings and epoxy adhesive tags. Program your business profile, digital Wi-Fi credentials, or emergency contact data directly into a wearable piece of jewelry or sticky counter tag.',
      demoSlug: 'smartring-vip',
      demoLabel: 'View Smart Ring VIP (/smartring-vip)',
      specs: [
        'High-density Micro-crystalline Zirconia ceramic or 3M Epoxy Tags',
        'Passive RF power — 100% battery-free, never needs charging',
        'IP68 Waterproof, Scratch-resistant & hypoallergenic',
        'Can trigger smart shortcuts or unlock digital keycards',
        'Available in Ring Sizes 7 through 12 & adhesive tag form factors'
      ],
      priceBDT: '৳ 800 – ৳ 1,900',
      priceUSD: '$8 – $18',
      priceNote: 'Epoxy Adhesive Tags / Fobs (৳ 800) • Ceramic Smart Ring (৳ 1,900)',
      deliveryTime: 'Pre-calibrated in Savar HQ'
    }
  ];

  const handleTestDemo = (slug: string) => {
    // Navigate cleanly to /{slug}
    window.history.pushState({ page: slug }, '', `/${slug}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07090E] text-slate-900 dark:text-slate-100">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 overflow-hidden border-b border-slate-200 dark:border-slate-800/80">
        {/* Ambient gradient glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-[#FF6B00]/10 via-amber-400/10 to-orange-500/10 dark:from-[#FF6B00]/15 dark:via-purple-600/10 dark:to-cyan-500/10 blur-[130px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 shadow-xs">
              <Radio className="w-4 h-4 text-[#FF6B00] animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                High-Tech Enterprise NFC Ecosystem
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-tight font-['Outfit',sans-serif]">
              One Tap to Share <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B00] via-amber-500 to-orange-500">Everything</span>.
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 leading-relaxed">
              Replace paper business cards and manual review requests with dynamic NFC hardware. 
              Integrated with our real-time profile management platform at{' '}
              <code className="text-[#FF6B00] font-mono text-sm bg-white dark:bg-slate-900/90 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 shadow-xs">
                hightechenterprise.xyz/[your-slug]
              </code>
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <Button
                onClick={() => onNavigate('dashboard')}
                size="lg"
                className="bg-gradient-to-r from-[#FF6B00] to-amber-500 hover:from-[#FF6B00]/90 hover:to-amber-500/90 text-white font-bold shadow-lg shadow-orange-500/25 px-8 h-12"
              >
                <KeyRound className="w-4 h-4 mr-2" />
                Open NFC Dashboard
              </Button>
              <Button
                onClick={onOpenDemoModal}
                variant="outline"
                size="lg"
                className="border-slate-300 dark:border-slate-700 bg-white dark:bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200 h-12 px-6 shadow-xs"
              >
                <ShoppingBag className="w-4 h-4 mr-2 text-[#FF6B00]" />
                Order Hardware & Custom Branding
              </Button>
            </div>

            {/* Quick stats banner */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 text-left">
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 shadow-xs">
                <div className="text-2xl font-bold text-slate-900 dark:text-white">0.3s</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Instant Tap Exchange</div>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 shadow-xs">
                <div className="text-2xl font-bold text-[#FF6B00]">100%</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">No App Required</div>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 shadow-xs">
                <div className="text-2xl font-bold text-slate-900 dark:text-white">iOS & Android</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Universal Compatibility</div>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 shadow-xs">
                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">3 Years Free</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Cloud Profile Hosting</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Products Showcase */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <Badge className="bg-orange-100 dark:bg-slate-800 text-[#FF6B00] border-orange-200 dark:border-slate-700">Hardware Lineup</Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            4 Distinct NFC Form Factors Tailored for You
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
            Choose the form factor best suited for your business model. Every piece of hardware comes pre-encoded or blank with a unique UID.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {products.map((prod, idx) => (
            <Card 
              key={prod.id} 
              className={`bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden relative group ${
                selectedProductIndex === idx ? 'ring-1 ring-[#FF6B00]/40' : ''
              }`}
            >
              <div className="p-6 sm:p-8 space-y-6 flex-1">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border mb-2 ${prod.badgeColor}`}>
                      {prod.badge}
                    </span>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">{prod.title}</h3>
                    <p className="text-xs text-[#FF6B00] font-medium mt-0.5">{prod.bengaliTitle}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{prod.priceBDT}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{prod.priceUSD} • One-time purchase</div>
                    {prod.priceNote && (
                      <div className="text-[11px] text-[#D45500] dark:text-[#FFA149] font-medium mt-1 max-w-[200px] text-right">
                        {prod.priceNote}
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                  "{prod.tagline}"
                </p>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {prod.description}
                </p>

                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Specifications & Features</span>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    {prod.specs.map((spec, sIdx) => (
                      <li key={sIdx} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                {prod.demoSlug ? (
                  <button
                    type="button"
                    onClick={() => handleTestDemo(prod.demoSlug)}
                    className="text-xs text-[#FF6B00] hover:text-orange-600 dark:hover:text-orange-400 font-semibold inline-flex items-center gap-1.5 transition-colors group-hover:underline"
                  >
                    <Eye className="w-4 h-4" />
                    <span>{prod.demoLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>Instant Counter Setup Included</span>
                  </span>
                )}

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Button
                    onClick={onOpenDemoModal}
                    size="sm"
                    className="w-full sm:w-auto bg-[#FF6B00] hover:bg-orange-600 text-white font-medium text-xs h-9 px-4 shadow-sm"
                  >
                    Order Now
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* How it Works Step-by-Step */}
      <section className="py-16 bg-white dark:bg-slate-950 border-y border-slate-200 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">
              How the NFC Ecosystem Works in 3 Steps
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              From physical card unboxing to live digital lead generation in under 2 minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 relative space-y-4 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-[#FF6B00] font-bold text-lg">
                1
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">Receive Your Blank NFC Hardware</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Receive your laser-crafted metal card, acrylic stand, or ring delivered from Savar, Dhaka. Each card comes printed with a secure 12-character Hardware UID and 4-digit PIN.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 relative space-y-4 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 font-bold text-lg">
                2
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">Claim in Your Merchant Dashboard</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Sign in to <span className="text-[#FF6B00] font-semibold">hightechenterprise.xyz/dashboard</span>, type your Card UID, and assign your desired username slug (e.g., <code className="text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">/yourname</code>).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 relative space-y-4 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold text-lg">
                3
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit',sans-serif]">Tap to Impress & Track Live Analytics</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Tap against clients’ smartphones to share vCard, social channels, or your Google Maps review page. Monitor daily tap counts and device insights from your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Demonstration Profiles Preview Strip */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-white via-slate-50 to-orange-50/40 dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-950 border border-slate-200 dark:border-slate-800 p-8 sm:p-12 rounded-3xl relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#FF6B00]/10 rounded-full blur-[100px] pointer-events-none" />

          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="text-xs font-semibold text-[#FF6B00] uppercase tracking-wider">Test Drive Live Profiles</span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
              Try Any of the {SHOW_URBAN_BEAST_BD ? '4' : '3'} Live Presets Right Now
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              Experience the exact interface your clients will see when they tap your card or scan your counter stand.
            </p>
          </div>

          <div className={`grid grid-cols-1 sm:grid-cols-2 ${SHOW_URBAN_BEAST_BD ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-4 mt-8 relative z-10`}>
            <button
              type="button"
              onClick={() => handleTestDemo('avimistry')}
              className="p-4 rounded-xl bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-[#FF6B00]/50 text-left transition-all shadow-xs group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#D45500] dark:text-orange-400">Corporate vCard</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors" />
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#FF6B00] transition-colors">/avimistry</div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Avi Mistry • Lead Architect & Director</p>
            </button>

            {SHOW_URBAN_BEAST_BD && (
              <button
                type="button"
                onClick={() => handleTestDemo('urban-beast-review')}
                className="p-4 rounded-xl bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 text-left transition-all shadow-xs group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Google Review Stand</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors" />
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">/urban-beast-review</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Urban Beast Fitness Club & Cafe</p>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleTestDemo('aumecho')}
              className="p-4 rounded-xl bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-purple-500/50 text-left transition-all shadow-xs group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-purple-700 dark:text-purple-400">Social Share Card</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors" />
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">/aumecho</div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Aumecho Visuals • Digital Artist</p>
            </button>

            <button
              type="button"
              onClick={() => handleTestDemo('smartring-vip')}
              className="p-4 rounded-xl bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 text-left transition-all shadow-xs group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">Smart Ring & Tags</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors" />
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">/smartring-vip</div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Smart Ring VIP • Executive Access</p>
            </button>
          </div>

          <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
              <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                Protected by High-Tech Enterprise Zero-Leak Security & Instant vCard Download.
              </span>
            </div>
            <Button
              onClick={() => onNavigate('dashboard')}
              variant="outline"
              className="border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 shadow-xs"
            >
              Go to Claim & Management Portal
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <Badge className="bg-orange-100 dark:bg-slate-800 text-[#FF6B00] border-orange-200 dark:border-slate-700">Frequently Asked Questions</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2 font-['Outfit',sans-serif]">
            NFC Technology & Platform Queries
          </h2>
        </div>

        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Check className="w-4 h-4 text-[#FF6B00]" />
              Do my clients or customers need to install any app to scan the card?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-6">
              No. Zero app is required. Modern iPhones (iPhone XS and newer) and all NFC-enabled Android devices have native NFC hardware enabled out-of-the-box. When they tap their phone near your card, a native notification appears instantly. For older devices, our cards include a dynamic fallback QR code.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Check className="w-4 h-4 text-[#FF6B00]" />
              Can I change my phone number or social links after purchasing the card?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-6">
              Yes, anytime! Your physical card simply redirects to your dynamic profile URL (<code className="text-slate-800 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">hightechenterprise.xyz/[slug]</code>). You can log in to your merchant dashboard anytime from your smartphone or laptop, update your job title, WhatsApp number, or links, and the changes reflect instantly across all taps.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Check className="w-4 h-4 text-[#FF6B00]" />
              Can I get my company logo custom printed or laser engraved?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-6">
              Absolutely. We provide full high-precision UV printing, gold/silver foil stamping, and laser engraving on our matte black PVC and brushed stainless steel cards. Bulk orders for corporate teams receive custom branding and volume discounts.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Check className="w-4 h-4 text-[#FF6B00]" />
              How do I program blank NFC cards with mobile tools like NFC Tools?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-6">
              You can write the NDEF URL record using any standard free app (such as NFC Tools on Android/iOS). Simply select Write &gt; Add a record &gt; URL/URI, and enter <code className="text-slate-800 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">https://hightechenterprise.xyz/[slug]</code> or your card's unique code. The card will immediately launch your High-Tech Enterprise digital profile on every tap.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
