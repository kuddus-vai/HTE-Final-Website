import React from 'react';
import { PageId } from '../types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../components/ui/accordion';
import { ArrowRight, Check, Globe, Zap, Search, PenTool, Rocket, Star, MessageCircle, Sparkles } from 'lucide-react';

interface WebsitesPageProps {
  onNavigate: (page: PageId) => void;
}

const PLANS = [
  {
    name: 'Landing Page',
    price: '$300',
    unit: 'from',
    blurb: 'A single conversion-focused page built to turn visitors into buyers.',
    features: ['Conversion-first copy structure', 'Mobile-first responsive design', 'Sub-second load times', 'Contact / checkout CTA wiring', 'Basic SEO + analytics setup'],
    cta: 'Start my page',
  },
  {
    name: 'Business Website',
    price: '$700',
    unit: 'from',
    blurb: 'A full multi-page website engineered to sell around the clock.',
    features: ['Everything in Landing Page', 'Up to 8 pages', 'Blog / CMS ready', 'Advanced SEO setup', 'Speed + Core Web Vitals tuned'],
    cta: 'Build my website',
    featured: true,
  },
  {
    name: 'E-commerce Build',
    price: 'Custom',
    unit: 'quote',
    blurb: 'A complete online store — products, payments, and order flow.',
    features: ['Everything in Business Website', 'Product catalog + cart', 'Payment gateway integration', 'Order notification automation', 'Post-launch support'],
    cta: 'Get a quote',
  },
];

const STEPS = [
  { icon: Search, title: 'Audit', text: 'We study your offer, your buyers, and what your current page is leaking.' },
  { icon: PenTool, title: 'Design', text: 'Wireframe to polished design — every section earns its place by converting.' },
  { icon: Zap, title: 'Build', text: 'Coded for speed: sub-second loads, responsive on every device.' },
  { icon: Rocket, title: 'Launch', text: 'Deployed, measured, and tuned. You get the keys and the analytics.' },
];

const WORK = [
  { name: 'Blessed Boutique', kind: 'Fashion e-commerce website' },
  { name: 'Xorell Fashion', kind: 'Fashion brand website' },
  { name: 'Janata Bastralay', kind: 'Retail business website' },
];

const FAQS = [
  { q: 'How long does a website take?', a: 'A landing page typically ships in 5–7 days. A full business website takes 2–3 weeks depending on content readiness.' },
  { q: 'What do you need from me to start?', a: 'Your offer details, any brand assets you have (logo, photos), and 50% deposit. We handle copy structure, design, and build.' },
  { q: 'Will my site rank on Google?', a: 'Every build ships with technical SEO basics: semantic HTML, meta tags, sitemap, and fast Core Web Vitals. Content SEO is a separate engagement.' },
  { q: 'Do you write the copy?', a: 'We structure and sharpen conversion copy from your raw material. Full copywriting from scratch is available as an add-on.' },
];

export const WebsitesPage: React.FC<WebsitesPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto pt-6 text-center space-y-6">
        <Badge variant="default" className="py-1 px-3.5">
          <Globe className="w-3.5 h-3.5 text-[#FF8A33]" />
          <span>Websites for DTC & E-commerce Brands</span>
        </Badge>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white font-['Outfit',sans-serif] leading-tight">
          Websites engineered<br />to <span className="text-[#FF6B00]">sell.</span>
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
          High-converting landing pages and business websites for brands that need
          more than pretty — pages built to turn traffic into revenue.
        </p>
        <div className="flex flex-col sm:flex-row gap-3.5 justify-center pt-2">
          <Button
            size="lg"
            variant="default"
            onClick={() => onNavigate('contact')}
            className="font-bold shadow-lg shadow-[#FF6B00]/25"
          >
            <span>Get a free quote</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => onNavigate('portfolio')}
            className="border-slate-300 dark:border-white/10"
          >
            <span>See recent work</span>
          </Button>
        </div>
        <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-[#FF6B00] text-[#FF6B00]" />
            ))}
          </div>
          <span>5.0 rating across 12 client reviews</span>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            Simple, public pricing
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            No discovery-call pricing games. 50% deposit to start, 50% on launch.
          </p>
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
                  <CardTitle className="text-xl">{p.name}</CardTitle>
                  {p.featured && (
                    <Badge variant="default" className="text-[10px] font-bold">
                      MOST POPULAR
                    </Badge>
                  )}
                </div>
                <div className="flex items-baseline gap-2 pt-2">
                  <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
                    {p.price}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 text-xs font-mono">{p.unit}</span>
                </div>
                <CardDescription className="pt-2 text-sm">{p.blurb}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider pt-2 border-t border-slate-100 dark:border-white/5">
                  Deliverables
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
                  variant={p.featured ? 'default' : 'outline'}
                  className="w-full font-bold"
                  onClick={() => onNavigate('contact')}
                >
                  <span>{p.cta}</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      {/* Process / Steps */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center space-y-3 mb-10">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            How we build
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm">Four focused milestones from agreement to deployment.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS.map((s, idx) => (
            <Card key={s.title} glow className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/10 dark:bg-[#FF6B00]/15 border border-[#FF6B00]/25 dark:border-[#FF6B00]/30 flex items-center justify-center">
                  <s.icon className="w-5 h-5 text-[#FF6B00] dark:text-[#FF8A33]" />
                </div>
                <span className="text-xs font-mono font-bold text-slate-400 dark:text-slate-500">0{idx + 1}</span>
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white font-['Outfit',sans-serif]">{s.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{s.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQs with shadcn Accordion */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-black text-center text-slate-900 dark:text-white font-['Outfit',sans-serif] mb-8">
          Web Development FAQ
        </h2>
        <Accordion type="single" collapsible className="w-full">
          {FAQS.map((f, i) => (
            <AccordionItem key={i} value={`web-faq-${i}`}>
              <AccordionTrigger>{f.q}</AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* CTA */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center">
        <div className="rounded-3xl border border-[#FF6B00]/30 bg-gradient-to-b from-orange-50/80 via-white to-slate-50 dark:from-[#FF6B00]/15 dark:to-transparent p-10 shadow-sm dark:shadow-2xl">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif]">
            Ready to upgrade your conversion rate?
          </h2>
          <p className="text-slate-600 dark:text-slate-300 mt-3 text-sm max-w-lg mx-auto">
            Book a free architecture review and receive a fixed-price proposal in 24 hours.
          </p>
          <div className="mt-6 flex justify-center">
            <Button
              size="lg"
              variant="default"
              onClick={() => onNavigate('contact')}
              className="font-bold shadow-lg shadow-[#FF6B00]/25"
            >
              <MessageCircle className="w-4 h-4 mr-1" />
              <span>Start your project</span>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
