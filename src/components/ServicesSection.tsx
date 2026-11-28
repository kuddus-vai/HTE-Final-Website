import React, { useState } from 'react';
import { SERVICES_DATA, COMPANY_INFO } from '../data/mockData';
import { useLanguage } from '../context/LanguageContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  MessageSquareCode, 
  Globe, 
  Workflow, 
  ShoppingBag, 
  ShieldCheck, 
  Cpu, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles,
  Zap,
  Check
} from 'lucide-react';

interface ServicesSectionProps {
  onOpenDemoModal: () => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onOpenDemoModal }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { language } = useLanguage();

  const iconMap: Record<string, React.ReactNode> = {
    MessageSquareCode: <MessageSquareCode className="w-5 h-5 text-[#FF8A33]" />,
    Globe: <Globe className="w-5 h-5 text-cyan-400" />,
    Workflow: <Workflow className="w-5 h-5 text-purple-400" />,
    ShoppingBag: <ShoppingBag className="w-5 h-5 text-amber-400" />,
    ShieldCheck: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
    Cpu: <Cpu className="w-5 h-5 text-[#FF8A33]" />
  };

  const bnServicesData: Record<string, {
    title: string;
    tagline: string;
    description: string;
    features: string[];
    metrics: string;
  }> = {
    'whatsapp-automation': {
      title: 'হোয়াটসঅ্যাপ অটো-রিপ্লাই ও কনভার্সেশনাল এআই',
      tagline: '৭০% কাস্টমার প্রশ্নের জন্য কোনো মানুষের প্রয়োজন নেই',
      description: 'আপনার হোয়াটসঅ্যাপকে ২৪/৭ স্বয়ংক্রিয় সেলস ও কাস্টমার কেয়ার মেশিনে পরিণত করুন। অর্ডার গ্রহণ, এফএকিউ রিপ্লাই, ডেলিভারি ট্র্যাকিং এবং লিড কোয়ালিফিকেশন সম্পূর্ণ স্বয়ংক্রিয়।',
      features: [
        'অফিসিয়াল মেটা ক্লাউড হোয়াটসঅ্যাপ এপিআই ইন্টিগ্রেশন',
        'বাংলা, বাংলিশ ও ইংরেজি ভাষায় সাবলীল এনএলপি বোঝাপড়া',
        'স্বয়ংক্রিয় প্রোডাক্ট ক্যাটালগ ও ১-ক্লিক কার্ট চেকআউট',
        'প্রয়োজনীয় মুহূর্তে সরাসরি হিউম্যান এজেন্টের কাছে হ্যান্ডওভার'
      ],
      metrics: '৭০% কাস্টমার সাপোর্ট চাপ দূর করে'
    },
    'high-performance-web': {
      title: 'বিদ্যুৎগতির আধুনিক ওয়েব প্ল্যাটফর্ম',
      tagline: 'আপনার ওয়েবসাইট কোনো সাধারণ ব্রোশিউর নয়, একটি লাভজনক এসেট',
      description: 'আমরা নেক্সট.জেএস ১৫ ও আধুনিক ফ্রেমওয়ার্কে আল্ট্রা-ফাস্ট ওয়েবসাইট তৈরি করি, যা গুগল কোর ওয়েব ভাইটালস এবং সর্বোচ্চ বিক্রয় কনভার্সনের জন্য অপ্টিমাইজড।',
      features: [
        'মোবাইল ৪জি/৫জি নেটওয়ার্কে ০.৫ সেকেন্ডে লোড স্পিড',
        'গুগল সার্চ ও সোশ্যাল মিডিয়ার জন্য নিখুঁত এসইও অপ্টিমাইজেশন',
        'সর্বোচ্চ বিক্রয় নিশ্চিত করতে কনভার্সন-ফার্স্ট ডিজাইন',
        'PWA সাপোর্ট, অফলাইন ক্যাশিং ও রেসপন্সিভ লেআউট'
      ],
      metrics: '৩.৪ গুণ বেশি কনভার্সন রেট'
    },
    'crm-autonomous-workflows': {
      title: 'স্বয়ংক্রিয় সিআরএম ও বিজনেস ওয়ার্কফ্লো',
      tagline: 'আমরা আলাদা আলাদা টুল নয়, সম্পূর্ণ নার্ভাস সিস্টেম তৈরি করি',
      description: 'হাবস্পট, জোহো, সেলসফোর্স, গুগল শিটস এবং আপনার ইন্টারনাল ডেটাবেসের মধ্যে সম্পূর্ণ মানুষের স্পর্শ ছাড়া স্বয়ংক্রিয় ডেটা সিঙ্ক।',
      features: [
        'স্বয়ংক্রিয় লিড স্কোরের সাথে তাৎক্ষণিক সেলস নোটিফিকেশন',
        'মেটা, ওয়েব ও ইমেইলের মধ্যে রিয়েল-টাইম ডেটা সিঙ্ক্রোনাইজেশন',
        'অটোমেটেড ইনভয়েস জেনারেশন ও পেমেন্ট রিমাইন্ডার',
        'এরর-মুক্ত ওয়েবহুক পাইপলাইন ও অটো-রিট্রাই আর্কিটেকচার'
      ],
      metrics: 'সাপ্তাহিক ২৫+ ঘণ্টা সময় বাঁচায়'
    },
    'ecommerce-sync': {
      title: 'ই-কমার্স ও কুরিয়ার ইন্টিগ্রেশন',
      tagline: 'শপিফাই, উকমার্স ও কাস্টম চেকআউট সিস্টেম',
      description: 'ইনভেন্টরি, অর্ডার এবং পেমেন্ট গেটওয়ের (বিকাশ, নগদ, এসএসএলকমার্জ) সাথে পাঠাও, স্টেডফাস্ট ও রেডএক্স কুরিয়ার এপিআইয়ের সরাসরি সংযোগ।',
      features: [
        'পাঠাও ও স্টেডফাস্ট পার্সেল বুকিং সম্পূর্ণ অটোমেটেড',
        'ওয়েব ও ফিজিক্যাল দোকানের মধ্যে রিয়েল-টাইম ইনভেন্টরি সিঙ্ক',
        'বিকাশ, নগদ ও কার্ড গেটওয়ে পেমেন্ট রেকনসিলিয়েশন',
        'অর্ডার নিশ্চিত হওয়ার পর তাৎক্ষণিক হোয়াটসঅ্যাপে কনফার্মেশন'
      ],
      metrics: '০ ওভারসেলিং ও নিমেষে পার্সেল বুকিং'
    },
    'ai-agents': {
      title: 'অটোনোমাস এআই এজেন্টস ও ইন্টারনাল টুলস',
      tagline: 'আপনার কোম্পানির জন্য কাস্টম ট্রেইন্ড এআই ব্রেন',
      description: 'আপনার নিজস্ব বিজনেস ডকুমেন্টেশন, ইনভয়েস ও পলিসির উপর ট্রেইন্ড প্রাইভেট এলএলএম যা কর্মচারীদের প্রশ্ন সমাধান ও ডেটা প্রসেসিং করে।',
      features: [
        'কোম্পানির নিজস্ব নলেজ বেসের উপর প্রাইভেট আরএজি সিস্টেম',
        'কাস্টম ইন্টারনাল অ্যাডমিন ও অপারেশনাল কন্ট্রোল ড্যাশবোর্ড',
        'স্বয়ংক্রিয় ডকুমেন্ট রিডিং, ডেটা এক্সট্রাকশন ও পিডিএফ জেনারেশন',
        'রোবোটিক প্রসেস অটোমেশন (RPA) ও ডাটা পাইপলাইন'
      ],
      metrics: '১০ গুণ দ্রুত ডেটা প্রসেসিং গতি'
    },
    'security-compliance': {
      title: 'এন্টারপ্রাইজ জিরো-ট্রাস্ট সাইবার সিকিউরিটি',
      tagline: 'কখনোই বিশ্বাস করবেন না, সর্বদা যাচাই করবেন',
      description: 'এন্টারপ্রাইজ-গ্রেড সাইবার সুরক্ষা, ওয়েব অ্যাপ্লিকেশন ফায়ারওয়াল (WAF), ডিডস প্রটেকশন ও ডেটা এনক্রিপশন যাতে আপনার ডেটা কখনো ফাঁস না হয়।',
      features: [
        'ডিডস (DDoS) প্রটেকশন ও ক্লাউডফ্লেয়ার এন্টারপ্রাইজ ডব্লিউএএফ',
        'এন্ড-টু-এন্ড ডেটা এনক্রিপশন ও সিকিউর সেশন ম্যানেজমেন্ট',
        'রো-লেভেল সিকিউরিটি ও আইডেন্টিটি অ্যাক্সেস কন্ট্রোল (RBAC)',
        'রেগুলার সিকিউরিটি অডিট ও ভলনারেবিলিটি স্ক্যানিং'
      ],
      metrics: '৯৯.৯৮% সুরক্ষিত আপটাইম গ্যারান্টি'
    }
  };

  const categories = [
    { id: 'all', label: language === 'bn' ? 'সকল সার্ভিস' : 'All Solutions' },
    { id: 'automation', label: language === 'bn' ? 'অটোমেশন ও এআই' : 'AI & Automation' },
    { id: 'web', label: language === 'bn' ? 'ওয়েব প্ল্যাটফর্ম' : 'Web Engineering' },
    { id: 'ecommerce', label: language === 'bn' ? 'ই-কমার্স' : 'eCommerce' }
  ];

  const filteredServices = SERVICES_DATA.filter(service => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'automation') {
      return ['whatsapp-automation', 'crm-autonomous-workflows', 'ai-agents'].includes(service.id);
    }
    if (selectedCategory === 'web') {
      return ['high-performance-web', 'security-compliance'].includes(service.id);
    }
    if (selectedCategory === 'ecommerce') {
      return ['ecommerce-sync', 'whatsapp-automation'].includes(service.id);
    }
    return true;
  });

  return (
    <section id="services" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
          <Badge variant="default" className="py-1 px-3.5">
            <Sparkles className="w-3.5 h-3.5 text-[#FF8A33]" />
            <span>{language === 'bn' ? 'ইঞ্জিনিয়ারিং স্পেশালাইজেশন' : 'CORE CAPABILITIES'}</span>
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif] tracking-tight">
            {language === 'bn' ? (
              <>ব্যবসা বড় করার <span className="text-[#FF6B00] dark:text-[#FF7A00]">পূর্ণাঙ্গ সিস্টেম আর্কিটেকচার</span></>
            ) : (
              <>Modern Engineering & <span className="text-[#FF6B00] dark:text-[#FF7A00]">Autonomous Systems</span></>
            )}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
            {language === 'bn'
              ? 'আমরা আলাদা কোনো জোড়াতালি দেওয়া প্লাগইন দিই না — তৈরি করি আধুনিক ওয়েব প্ল্যাটফর্ম ও স্বয়ংক্রিয় এআই নার্ভাস সিস্টেম।'
              : 'We do not build generic template sites or install fragile plugins. We architect sub-second web platforms and 24/7 autonomous revenue engines.'}
          </p>

          {/* Filter Pills */}
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#FF6B00] text-white shadow-lg shadow-[#FF6B00]/25'
                    : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/5'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid using shadcn Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => {
            const localized = language === 'bn' && bnServicesData[service.id] 
              ? bnServicesData[service.id] 
              : {
                  title: service.title,
                  tagline: service.tagline,
                  description: service.description,
                  features: service.features,
                  metrics: service.metrics
                };

            return (
              <Card 
                key={service.id} 
                glow 
                className="flex flex-col justify-between hover:-translate-y-1 group"
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                      {iconMap[service.iconName] || <Cpu className="w-5 h-5 text-[#FF8A33]" />}
                    </div>
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {localized.metrics}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg sm:text-xl group-hover:text-[#FF6B00] dark:group-hover:text-[#FFA149] transition-colors">
                    {localized.title}
                  </CardTitle>
                  <div className="text-xs font-mono text-[#D45500] dark:text-[#FF8A33] font-medium pt-1">
                    {localized.tagline}
                  </div>
                  <CardDescription className="pt-2 text-xs sm:text-sm">
                    {localized.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-2.5">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider pt-2 border-t border-slate-100 dark:border-white/5">
                    {language === 'bn' ? 'সিস্টেম ফিচারসমূহ' : 'Deliverables & Capabilities'}
                  </div>
                  <ul className="space-y-2">
                    {localized.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter className="pt-4">
                  <Button
                    variant="outline"
                    className="w-full justify-between group-hover:border-[#FF6B00]/40 group-hover:bg-[#FF6B00]/10 group-hover:text-[#FFA149]"
                    onClick={onOpenDemoModal}
                  >
                    <span>{language === 'bn' ? 'সিস্টেম কোট ও ডেমো' : 'Request Architecture'}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

      </div>
    </section>
  );
};
