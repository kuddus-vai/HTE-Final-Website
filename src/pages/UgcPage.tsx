import React from 'react';
import { PageId } from '../types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../components/ui/accordion';
import { 
  ArrowRight, 
  Check, 
  Video, 
  Link2, 
  Clapperboard, 
  Rocket, 
  Star, 
  MessageCircle, 
  Sparkles, 
  Mic, 
  Layers, 
  Timer, 
  Play 
} from 'lucide-react';

interface UgcPageProps {
  onNavigate: (page: PageId) => void;
}

const PLANS = [
  {
    name: 'Single Spot',
    price: '$20',
    unit: 'per 20-second video',
    blurb: 'A risk-free first taste. One product, one hook angle.',
    features: ['20-second creator-style video', 'Vertical 9:16 format', '1 revision round', 'Delivery in 48 hours'],
    cta: 'Try a single spot',
  },
  {
    name: 'Creative Pack',
    price: '$450',
    unit: '30 videos · $15 each',
    blurb: 'A full month of ad creatives, produced in days.',
    features: ['30 × 20-second videos', 'Multiple hook angles to test', 'Vertical 9:16 format', '2 revision rounds', 'Priority delivery'],
    cta: 'Scale my creatives',
    featured: true,
  },
  {
    name: 'Signature Spot',
    price: '$55',
    unit: 'per 60-second video',
    blurb: 'Longer storytelling for hero placements and landing pages.',
    features: ['60-second video', 'Script + hook development', 'Vertical + square formats', '2 revision rounds'],
    cta: 'Order signature spot',
  },
];

const CRAFT = [
  { icon: Sparkles, title: 'Photoreal AI creators', text: 'Lifelike presenters matched to your brand — no casting, no scheduling, no usage-rights negotiations.' },
  { icon: Mic, title: 'Scripts in your voice', text: 'Hooks and scripts written for your product and your buyer, not generic ad-speak.' },
  { icon: Layers, title: 'Creative volume', text: 'Test 30 hook angles for the price of 3 human-shot videos. Volume is how ad accounts win.' },
  { icon: Timer, title: '48-hour turnaround', text: 'From product link to finished video in two days. Human creators take two weeks.' },
];

const STEPS = [
  { icon: Link2, title: 'Share your product', text: 'Send a product link. No shoot, no shipping samples, no briefing calls.' },
  { icon: Clapperboard, title: 'We craft the ads', text: 'Our AI video engine produces creator-style videos in your brand voice.' },
  { icon: Check, title: 'You approve', text: 'Review, request revisions, approve. Nothing ships without your sign-off.' },
  { icon: Rocket, title: 'Launch everywhere', text: 'Drop the videos into Meta, TikTok, Shorts — wherever your buyers scroll.' },
];

const USE_CASES = ['Product demos', 'Customer testimonials', 'Unboxing videos', 'Founder stories', 'Before / after', 'Offer announcements'];

const FAQS = [
  { q: 'Is the creator a real person?', a: 'No — a photorealistic AI presenter, consistent across every video and available on demand. That is exactly why there is no scheduling, no per-post fee, and no usage-rights expiry.' },
  { q: 'How does this compare to hiring a UGC creator?', a: 'A human creator typically charges $150–$3,000 per video and needs 1–2 weeks. Our engine delivers in 48 hours from $20, so you can test dozens of angles for the same budget.' },
  { q: 'What if the first video misses the mark?', a: 'Every order includes revision rounds, and the $20 single exists precisely as a low-risk trial — approve the style once, then scale with confidence.' },
  { q: 'Which platforms are the videos made for?', a: 'Vertical 9:16 by default — Reels, TikTok, YouTube Shorts. Square 1:1 is included with the Signature spot.' },
];

export const UgcPage: React.FC<UgcPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-6 overflow-hidden">
        <div className="relative grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <Badge variant="default" className="py-1 px-3.5">
              <Video className="w-3.5 h-3.5 text-[#FF8A33]" />
              <span>AI UGC Video Ads</span>
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white font-['Outfit',sans-serif] leading-[1.08]">
              UGC ads that stop<br />the scroll.<br />
              <span className="bg-gradient-to-r from-[#FF6B00] via-[#FF8A33] to-[#FFB25E] bg-clip-text text-transparent">
                Crafted by AI.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-lg leading-relaxed">
              Creator-style product videos for DTC brands — photorealistic presenters,
              scripts in your voice, delivered in 48 hours. From <span className="text-slate-900 dark:text-white font-bold">$20 a video</span>.
            </p>
            <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
              <Button
                size="lg"
                variant="default"
                onClick={() => onNavigate('contact')}
                className="font-bold shadow-lg shadow-[#FF6B00]/25"
              >
                <span>Start with a $20 video</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => onNavigate('websites')}
                className="border-slate-300 dark:border-white/10"
              >
                <span>Pair with a landing page</span>
              </Button>
            </div>
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#FF6B00] text-[#FF6B00]" />
                ))}
              </div>
              <span>5.0 across 12 client reviews</span>
            </div>
          </div>

          {/* Interactive Phone mockup */}
          <div className="hidden lg:flex justify-center">
            <div className="relative w-[280px] h-[580px] rounded-[2.5rem] border border-slate-300 dark:border-white/15 bg-slate-100 dark:bg-slate-950 p-3 shadow-2xl shadow-slate-200 dark:shadow-black/80">
              <div className="w-full h-full rounded-[2rem] bg-gradient-to-b from-orange-50 via-white to-slate-100 dark:from-[#1a1208] dark:via-[#0d0a06] dark:to-[#07090E] border border-slate-200 dark:border-white/10 flex flex-col items-center justify-center gap-4 p-6 text-center overflow-hidden relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-[#FF6B00]/15 dark:bg-[#FF6B00]/25 blur-[90px] rounded-full pointer-events-none" />
                <div className="w-16 h-16 rounded-2xl bg-[#FF6B00]/15 border border-[#FF6B00]/30 flex items-center justify-center shadow-lg shadow-[#FF6B00]/10">
                  <Video className="w-7 h-7 text-[#FF8A33]" />
                </div>
                <Badge variant="default" className="text-xs font-mono">
                  Photorealistic AI Creator
                </Badge>
                <p className="text-sm font-semibold text-slate-800 dark:text-white relative">
                  "This product completely changed how we work..."
                </p>
                <div className="flex gap-1.5 relative">
                  <span className="w-8 h-1.5 rounded-full bg-[#FF6B00]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 relative mt-2 font-mono">
                  9:16 Vertical • Captions • 48h Turnaround
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Samples */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-10">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            Watch real AI creators
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            Every sample below was generated by our AI UGC engine — zero studio shoots, zero actor scheduling delays.
          </p>
        </div>
        <div className="grid sm:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[1, 2, 3].map((i) => (
            <Card key={i} glow className="overflow-hidden p-0 border-slate-200 dark:border-white/10">
              <div className="relative aspect-[9/16] w-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
                <img
                  src={`/samples/ugc-creator-${i}.jpg`}
                  alt={`AI-generated creator ${i} holding a product`}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute top-3 right-3">
                  <Badge variant="default" className="text-[10px] font-bold backdrop-blur-md">
                    100% AI
                  </Badge>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between border-t border-slate-200 dark:border-white/5 bg-white dark:bg-transparent">
                <span className="text-sm font-bold text-slate-900 dark:text-white">AI Creator Sample {i}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">9:16 Vertical</span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Craft / Why it performs */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-10">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            Why AI UGC outperforms human shoots
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
            The high-converting format buyers trust, produced at a fraction of human cost.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CRAFT.map((c) => (
            <Card key={c.title} glow className="p-6">
              <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/30 flex items-center justify-center mb-4">
                <c.icon className="w-5 h-5 text-[#FF8A33]" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-['Outfit',sans-serif]">{c.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{c.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing with shadcn Card */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-10">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            Simple pricing, serious volume
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm">Start with a single spot. Scale to a full pack when it converts.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map((p) => (
            <Card
              key={p.name}
              glow
              className={`flex flex-col justify-between ${
                p.featured ? 'border-[#FF6B00]/70 bg-gradient-to-b from-orange-50/80 via-white to-white dark:from-[#FF6B00]/10 dark:via-[#0C101C] dark:to-[#0C101C]' : ''
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <CardTitle className="text-xl text-slate-900 dark:text-white">{p.name}</CardTitle>
                  {p.featured && (
                    <Badge variant="default" className="text-[10px] font-bold">
                      MOST BRANDS START HERE
                    </Badge>
                  )}
                </div>
                <div className="flex items-baseline gap-2 pt-2">
                  <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                    {p.price}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 text-xs font-mono">{p.unit}</span>
                </div>
                <CardDescription className="pt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">{p.blurb}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider pt-2 border-t border-slate-200 dark:border-white/5">
                  Package includes
                </div>
                <ul className="space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                      <Check className="w-4 h-4 text-emerald-500 dark:text-emerald-400 mt-0.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="pt-4">
                <Button
                  variant={p.featured ? 'default' : 'outline'}
                  className="w-full font-bold"
                  onClick={() => onNavigate('contact')}
                >
                  <span>{p.cta}</span>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ with shadcn Accordion */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-black text-center text-slate-900 dark:text-white font-['Outfit',sans-serif] mb-8">
          AI UGC FAQ
        </h2>
        <Accordion type="single" collapsible className="w-full">
          {FAQS.map((f, i) => (
            <AccordionItem key={i} value={`ugc-faq-${i}`}>
              <AccordionTrigger>{f.q}</AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
};
