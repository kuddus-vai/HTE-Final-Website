import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from './ui/accordion';
import { Badge } from './ui/badge';
import { HelpCircle, Sparkles } from 'lucide-react';

export const FaqAccordion: React.FC = () => {
  const { language } = useLanguage();
  const isBn = language === 'bn';

  const faqs = [
    {
      id: 'item-1',
      q: isBn 
        ? 'High-Tech Enterprise আসলে কী এবং আপনারা কী কাজ করেন?' 
        : 'What is High-Tech Enterprise and what do you engineer?',
      a: isBn
        ? 'High-Tech Enterprise (সাভার, ঢাকা ১২১৭) একটি আধুনিক ওয়েব ইঞ্জিনিয়ারিং ও বিজনেস অটোমেশন ফার্ম। আমরা ভারী ওয়ার্ডপ্রেস বা ভাঙা প্লাগইন ছাড়াই সাব-সেকেন্ড নেক্সট.জেএস ওয়েব প্ল্যাটফর্ম, ২৪/৭ মেটা ক্লাউড এপিআই হোয়াটসঅ্যাপ অটো-রিপ্লাই বট, AI UGC ভিডিও বিজ্ঞাপন এবং পাঠাও/স্টেডফাস্ট সরাসরি ২-ওয়ে ওয়েবহুক সিঙ্ক সিস্টেম তৈরি করি।'
        : 'High-Tech Enterprise is an engineering and business automation agency based in Savar, Dhaka. We engineer high-converting Next.js web platforms, 24/7 autonomous WhatsApp AI engines using the official Meta Cloud API, creator-style AI UGC video ads ($20/video), and 2-way courier logistics webhooks (Pathao & Steadfast).'
    },
    {
      id: 'item-2',
      q: isBn 
        ? 'ওয়েবসাইট বানাতে ও হোয়াটসঅ্যাপ বট সেটআপ করতে খরচ কেমন হয়?' 
        : 'How much do websites, AI UGC ads, and automation setups cost?',
      a: isBn
        ? 'আমাদের মূল্যতালিকা সম্পূর্ণ স্বচ্ছ ও এককালীন। কনভার্সন ল্যান্ডিং পেজ $300 থেকে, মাল্টি-পেজ বিজনেস ওয়েবসাইট $700 থেকে, এবং AI UGC ক্রিয়েটর ভিডিও বিজ্ঞাপন মাত্র $20 থেকে শুরু। প্রতিটি প্রজেক্টে কোনো মাসিক ফি বা প্ল্যাটফর্ম ট্যাক্স নেই — কোডের ১০০% মালিকানা আপনার।'
        : 'Our pricing is transparent and public. High-converting landing pages start from $300, full business websites from $700, and AI UGC creator video ads from $20/video. For automation, starter one-time deployment begins from ৳12,000 (~$105). Zero platform tax, zero hidden monthly subscription fees.'
    },
    {
      id: 'item-3',
      q: isBn 
        ? 'AI UGC ভিডিও বিজ্ঞাপন কীভাবে কাজ করে? কোনো ক্যামেরা বা মডেল শুট লাগে?' 
        : 'How do AI UGC video ads work? Are real camera shoots or creators required?',
      a: isBn
        ? 'কোনো ক্যামেরা শুট, মডেল হায়ার বা স্টুডিওর প্রয়োজন নেই। আপনি শুধু আপনার প্রোডাক্টের লিংক পাঠাবেন। আমাদের ফটোরিয়ালিস্টিক এআই ক্রিয়েটর ইঞ্জিন আপনার ব্র্যান্ড ভয়েসে স্ক্রিপ্ট, হুক এবং ৯:১৬ ভার্টিক্যাল ভিডিও তৈরি করে মাত্র ৪৮ ঘণ্টায় ডেলিভারি দেবে।'
        : 'No studio shoots, actors, or weeks of usage-rights negotiations needed. You simply send your product link, and our photorealistic AI creator engine generates high-converting 9:16 vertical video ads tailored to your brand voice with delivery in 48 hours.'
    },
    {
      id: 'item-4',
      q: isBn 
        ? 'পাঠাও ও স্টেডফাস্ট কুরিয়ারের সাথে স্বয়ংক্রিয় সিঙ্ক কীভাবে কাজ করে?' 
        : 'How does automated courier dispatch work with Pathao and Steadfast?',
      a: isBn
        ? 'ওয়েবসাইট বা হোয়াটসঅ্যাপে কাস্টমার অর্ডার নিশ্চিত করলেই আমাদের সিস্টেম ব্যাকএন্ডে স্বয়ংক্রিয়ভাবে পাঠাও বা স্টেডফাস্ট এপিআই কল করে পার্সেল কনসাইনমেন্ট ট্র্যাকিং আইডি জেনারেট করে। একই সাথে কাস্টমারকে হোয়াটসঅ্যাপে ট্র্যাকিং লিংক পাঠায় এবং সিওডি স্ট্যাটাস রিয়েল-টাইমে আপডেট করে।'
        : 'As soon as an order is confirmed via website checkout or WhatsApp conversation, our webhook listeners dispatch the consignment payload directly into Pathao or Steadfast API, ping the customer back with instant tracking on WhatsApp, and auto-update delivery status.'
    },
    {
      id: 'item-5',
      q: isBn 
        ? 'আমরা কি সরাসরি অফিসে আসতে পারি বা হোয়াটসঅ্যাপে কথা বলতে পারি?' 
        : 'Can we visit your office or consult directly on WhatsApp?',
      a: isBn
        ? 'অবশ্যই! আমাদের প্রধান কার্যালয় সাভার, ঢাকা ১২১৭-এ অবস্থিত। আপনি যেকোনো দিন সকাল ৯টা থেকে রাত ১০টা পর্যন্ত অফিসে আসতে পারেন অথবা হোয়াটসঅ্যাপে (+880 1996-921149) মেসেজ পাঠালে আমাদের ইঞ্জিনিয়ারিং টিম ৩ মিনিটের মধ্যে রিপ্লাই দেবে।'
        : 'Yes! Our headquarters is in Savar, Dhaka 1217. You are welcome to visit our office or message us 24/7 on WhatsApp at +880 1996-921149. Our engineering team typically responds within 3 minutes.'
    }
  ];

  return (
    <section className="py-20 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center space-y-4 mb-12">
          <Badge variant="default" className="py-1 px-3.5">
            <HelpCircle className="w-3.5 h-3.5 text-[#FF8A33]" />
            <span>{isBn ? 'সচরাচর জিজ্ঞাসিত প্রশ্ন' : 'FREQUENTLY ASKED QUESTIONS'}</span>
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-['Outfit',sans-serif] tracking-tight">
            {isBn ? 'স্বচ্ছ তথ্য ও স্পষ্ট উত্তর' : 'Clear Answers to Common Questions'}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
            {isBn 
              ? 'আমাদের সিস্টেম আর্কিটেকচার, ডেলিভারি টাইম ও পারফরম্যান্স নিয়ে আপনার প্রয়োজনীয় প্রশ্নের উত্তর।'
              : 'Everything you need to know about our web engineering, AI UGC ads, and automation deployments.'}
          </p>
        </div>

        {/* shadcn Accordion */}
        <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
          {faqs.map((faq) => (
            <AccordionItem key={faq.id} value={faq.id}>
              <AccordionTrigger>{faq.q}</AccordionTrigger>
              <AccordionContent>{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

      </div>
    </section>
  );
};
