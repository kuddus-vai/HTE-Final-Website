import React, { useState, useEffect, useCallback } from 'react';
import { PageId, LiveDemoItem } from './types';
import { NfcUser } from './types/nfc';
import { isAdminUser, nfcService } from './services/nfcService';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FreeDemoModal } from './components/FreeDemoModal';
import { LiveDemoModal } from './components/LiveDemoModal';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { EmailCollectorModal } from './components/EmailCollectorModal';

// Dedicated Page Modules
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { ProductsPage } from './pages/ProductsPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { PricingPage } from './pages/PricingPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { WebsitesPage } from './pages/WebsitesPage';
import { UgcPage } from './pages/UgcPage';
import { AutomationPage } from './pages/AutomationPage';
import { OffersPage } from './pages/OffersPage';
import { NfcProductPage } from './pages/NfcProductPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { SetupPage } from './pages/SetupPage';
import { PublicNfcProfileView } from './components/PublicNfcProfileView';

const VALID_PAGES: PageId[] = [
  'home', 
  'services', 
  'products', 
  'demos', 
  'portfolio', 
  'pricing', 
  'about', 
  'contact', 
  'websites', 
  'ai-ugc', 
  'automation', 
  'offers',
  'nfc',
  'dashboard',
  'admin',
  'login',
  'setup'
];

const PAGE_TITLES: Record<PageId, string> = {
  home: 'High-Tech Enterprise | Smart Solutions • Digital Growth • WhatsApp AI & Automation',
  services: 'Engineering Services & Automation | High-Tech Enterprise BD',
  products: 'Proprietary Software Systems & SaaS Platforms | High-Tech Enterprise BD',
  demos: 'Live Interactive Demos & Systems Sandbox | High-Tech Enterprise BD',
  portfolio: 'Flagship Web Engineering & Client Deployments | High-Tech Enterprise BD',
  pricing: 'Transparent Pricing & TCO Cost Calculator | High-Tech Enterprise BD',
  about: 'About High-Tech Enterprise • Savar Headquarters & Core Team',
  contact: 'Contact & Instant System Blueprint | High-Tech Enterprise BD',
  websites: 'High-Converting Websites & Landing Pages for DTC Brands | High-Tech Enterprise',
  'ai-ugc': 'AI UGC Video Ads from $20 for DTC Brands | High-Tech Enterprise',
  automation: 'n8n Workflow Automation & AI Agents | High-Tech Enterprise',
  offers: 'All Offers & Public Prices — Websites, AI UGC Ads & Automation | High-Tech Enterprise',
  nfc: 'NFC Smart Business Platform • Digital Business Cards, Google Review Stands & Smart Rings | High-Tech Enterprise',
  dashboard: 'Client NFC Profile & Card Portal | High-Tech Enterprise',
  admin: 'NFC Admin Operations Console — Inventory, Users & Dynamic QR | High-Tech Enterprise',
  login: 'NFC Portal Authentication & Card Claim | High-Tech Enterprise',
  setup: 'Universal NFC Setup & Permanent 1-Click Card Binding | High-Tech Enterprise',
};

const PAGE_DESCRIPTIONS: Record<PageId, string> = {
  home: 'High-Tech Enterprise (hightechenterprise.xyz) engineers 24/7 WhatsApp AI auto-reply bots, CRM workflows, eCommerce integrations & sub-second web platforms in Savar, Dhaka, Bangladesh.',
  services: 'Explore conversational AI bots, Pathao/Steadfast courier webhook integrations, headless web platforms & enterprise automation flows.',
  products: 'Discover enterprise-grade automation modules: Meta Cloud API connectors, 2-way courier dispatchers, headless stores, and custom POS sync.',
  demos: 'Test 10+ live interactive demos & client websites: ShopFlow stores, WhatsApp bots, parcel tracking, Enterprise Pulse Monitor cyber-threat dashboard, and cloud POS.',
  portfolio: 'Inspect our portfolio of bespoke web platforms, live eCommerce stores, industrial corporate sites, and autonomous WhatsApp engines.',
  pricing: 'Calculate your exact system deployment cost, Meta WhatsApp API fees, hosting and monthly subscriptions with our interactive TCO calculator.',
  about: 'Learn about High-Tech Enterprise BD Ltd., our engineering principles, Savar Dhaka headquarters, 99.98% SLA, and zero-trust security standards.',
  contact: 'Connect directly with our engineering team in Savar, Dhaka via WhatsApp (+880 1996-921149) or email (hightechenterprisebd@gmail.com).',
  websites: 'High-Converting landing pages (from $300) and business websites (from $700) for DTC and e-commerce brands. Designed to convert, built for speed.',
  'ai-ugc': 'AI UGC video ads for DTC brands from $20. Creator-style product videos made with AI — no shoot, no creator fees, 48-hour delivery.',
  automation: 'n8n workflow automation, AI agent deployment, and CRM sync for agencies and service businesses. Free automation audit.',
  offers: 'Every High-Tech Enterprise offer on one page: websites from $700, landing pages from $300, AI UGC video ads from $20, Fiverr packages, and automation with a free audit.',
  nfc: 'Explore 4 core NFC Smart form factors: NFC Business Cards, Google Review Counter Stands, Social Share Cards, and Smart Rings. 1-tap contact sharing with zero apps required.',
  dashboard: 'Manage your NFC profiles, edit phonebook vCards, check 3-year free cloud hosting, download unique Dynamic QRs, and inspect real-time tap analytics.',
  admin: 'High-Tech Enterprise NFC Admin Operations Console: mint hardware batches, print Dynamic QR sheets, onboard client accounts, suspend lost cards, and track 3-year hosting.',
  login: 'Sign in to your High-Tech Enterprise NFC Admin Console or Client Portal, or register to claim your blank NFC card.',
  setup: 'Scan your physical box QR code to register your account, build your digital profile, and 1-click permanently bind your blank NFC smart card.',
};

// Helper function to sync SEO, OpenGraph & Canonical tags dynamically
function syncMetaTags(page: PageId, customTitle?: string) {
  const title = customTitle || PAGE_TITLES[page] || PAGE_TITLES.home;
  const description = PAGE_DESCRIPTIONS[page] || PAGE_DESCRIPTIONS.home;
  const canonicalUrl = page === 'home' 
    ? 'https://hightechenterprise.xyz/' 
    : `https://hightechenterprise.xyz/${page}`;

  document.title = title;

  // Description
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) descMeta.setAttribute('content', description);

  // OG Title & Description & URL
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', title);

  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', description);

  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);

  // Canonical link
  let canonicalLink = document.querySelector('link[rel="canonical"]');
  if (canonicalLink) {
    canonicalLink.setAttribute('href', canonicalUrl);
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [activeNfcSlug, setActiveNfcSlug] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<NfcUser | null>(() => nfcService.getCurrentUser());
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  // Hydrate Supabase Auth session on mount & keep user reactive across tabs/events
  useEffect(() => {
    let mounted = true;
    nfcService.syncSessionFromSupabase().then((u) => {
      if (mounted) setCurrentUser(u);
    });
    const syncUser = () => {
      setCurrentUser(nfcService.getCurrentUser());
    };
    window.addEventListener('htc_nfc_update', syncUser);
    window.addEventListener('storage', syncUser);
    return () => {
      mounted = false;
      window.removeEventListener('htc_nfc_update', syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, []);
  const [activeLiveDemo, setActiveLiveDemo] = useState<LiveDemoItem | null>(null);
  const [isEmailCollectorOpen, setIsEmailCollectorOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('hte_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  // Sync theme to root HTML element
  useEffect(() => {
    try {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('hte_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Trigger popup email collector exactly 45 seconds after visitor lands
  useEffect(() => {
    let isSubscribed = false;
    let isDismissed = false;
    try {
      isSubscribed = !!localStorage.getItem('ht_email_subscriber');
      isDismissed = sessionStorage.getItem('ht_email_collector_dismissed') === 'true';
    } catch {
      // ignore
    }

    if (isSubscribed || isDismissed) {
      return;
    }

    const timer = setTimeout(() => {
      setIsEmailCollectorOpen(true);
    }, 45000);

    return () => clearTimeout(timer);
  }, []);

  const handleCloseEmailCollector = () => {
    setIsEmailCollectorOpen(false);
    try {
      sessionStorage.setItem('ht_email_collector_dismissed', 'true');
    } catch {
      // ignore
    }
  };

  // Resolve current route: static page vs dynamic NFC profile slug
  const resolveRoute = useCallback((): { page: PageId; nfcSlug: string | null } => {
    const rawPath = window.location.pathname.replace(/^\/+|\/+$/g, '').trim().toLowerCase();

    // 1. Root / Home
    if (!rawPath || rawPath === 'home') {
      const hashSlug = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
      if (VALID_PAGES.includes(hashSlug as PageId)) {
        const cleanPath = hashSlug === 'home' ? '/' : `/${hashSlug}`;
        window.history.replaceState({ page: hashSlug }, '', cleanPath);
        return { page: hashSlug as PageId, nfcSlug: null };
      }
      if (window.location.hash) {
        window.history.replaceState(null, '', '/');
      }
      return { page: 'home', nfcSlug: null };
    }

    // 2. Known static applet page
    if (VALID_PAGES.includes(rawPath as PageId)) {
      return { page: rawPath as PageId, nfcSlug: null };
    }

    // 3. Dynamic NFC profile slug (e.g., /avimistry, /urban-beast-review, /aumecho, /smartring-vip, /HTC-BLANK-1001)
    return { page: 'nfc', nfcSlug: rawPath };
  }, []);

  // Sync state on initial mount & browser back/forward buttons
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const route = resolveRoute();
    if (route.nfcSlug) {
      setActiveNfcSlug(route.nfcSlug);
      syncMetaTags('nfc', `${route.nfcSlug} | NFC Smart Business Profile • High-Tech Enterprise`);
    } else {
      setActiveNfcSlug(null);
      setCurrentPage(route.page);
      syncMetaTags(route.page);
    }

    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }

    const handlePopState = () => {
      const r = resolveRoute();
      if (r.nfcSlug) {
        setActiveNfcSlug(r.nfcSlug);
        syncMetaTags('nfc', `${r.nfcSlug} | NFC Smart Business Profile • High-Tech Enterprise`);
      } else {
        setActiveNfcSlug(null);
        setCurrentPage(r.page);
        syncMetaTags(r.page);
      }
      if (!window.location.hash) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [resolveRoute]);

  // Clean navigation using HTML5 pushState
  const handleNavigate = (page: PageId) => {
    setActiveNfcSlug(null);
    setCurrentPage(page);
    syncMetaTags(page);

    const targetPath = page === 'home' ? '/' : `/${page}`;
    
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState({ page }, '', targetPath);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (user: NfcUser, claimCardUid?: string) => {
    setCurrentUser(user);
    if (claimCardUid) {
      setActiveNfcSlug(null);
      setCurrentPage('setup');
      syncMetaTags('setup');
      window.history.pushState({ page: 'setup' }, '', `/setup?claim=${encodeURIComponent(claimCardUid)}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    handleNavigate(isAdminUser(user) ? 'admin' : 'dashboard');
  };

  const handleLogout = async () => {
    await nfcService.logout();
    setCurrentUser(null);
    handleNavigate('home');
  };

  const openDemoModal = () => setIsDemoModalOpen(true);
  const closeDemoModal = () => setIsDemoModalOpen(false);

  const launchLiveDemo = (demo: LiveDemoItem) => {
    setActiveLiveDemo(demo);
  };

  // If viewing a dynamic NFC profile, render the profile view directly
  if (activeNfcSlug) {
    return (
      <PublicNfcProfileView 
        slug={activeNfcSlug} 
        onNavigateHome={() => handleNavigate('home')} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#07090E] text-slate-900 dark:text-slate-100 selection:bg-[#FF6B00] selection:text-white flex flex-col font-['Plus_Jakarta_Sans',sans-serif] transition-colors duration-200">
      
      {/* Universal Sticky Header Navigation with Clean Path Navigation & Bright Mode Toggle */}
      <Navbar 
        currentPage={currentPage} 
        onNavigate={handleNavigate} 
        onOpenDemoModal={openDemoModal} 
        theme={theme}
        onToggleTheme={toggleTheme}
        currentUser={currentUser}
      />

      {/* Multipage Dynamic View Router */}
      <main className="flex-1 pt-24 sm:pt-28 print:pt-0">
        {currentPage === 'home' && (
          <HomePage
            onOpenDemoModal={openDemoModal}
            onNavigate={handleNavigate}
            onLaunchLiveDemo={launchLiveDemo}
          />
        )}

        {currentPage === 'nfc' && (
          <NfcProductPage
            onNavigate={handleNavigate}
            onOpenDemoModal={openDemoModal}
          />
        )}

        {currentPage === 'dashboard' && (
          <DashboardPage
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        )}

        {currentPage === 'admin' && (
          <AdminPage
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
            onAdminInitialized={(u) => setCurrentUser(u)}
          />
        )}

        {currentPage === 'login' && (
          <AuthPage
            onNavigate={handleNavigate}
            onLoginSuccess={handleLoginSuccess}
          />
        )}

        {currentPage === 'setup' && (
          <SetupPage
            onNavigate={handleNavigate}
            onLoginSuccess={(u) => setCurrentUser(u)}
          />
        )}

        {currentPage === 'services' && (
          <ServicesPage
            onOpenDemoModal={openDemoModal}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'products' && (
          <ProductsPage
            onOpenDemoModal={openDemoModal}
            onNavigate={handleNavigate}
            onLaunchLiveDemo={launchLiveDemo}
          />
        )}

        {(currentPage === 'demos' || currentPage === 'portfolio') && (
          <PortfolioPage
            onOpenDemoModal={openDemoModal}
            onNavigate={handleNavigate}
            onLaunchLiveDemo={launchLiveDemo}
          />
        )}

        {currentPage === 'pricing' && (
          <PricingPage
            onOpenDemoModal={openDemoModal}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage
            onOpenDemoModal={openDemoModal}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage
            onOpenDemoModal={openDemoModal}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'websites' && (
          <WebsitesPage
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'ai-ugc' && (
          <UgcPage
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'automation' && (
          <AutomationPage
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'offers' && (
          <OffersPage
            onNavigate={handleNavigate}
          />
        )}

        {/* Fallback to prevent blank page on unknown state */}
        {!VALID_PAGES.includes(currentPage) && (
          <HomePage
            onOpenDemoModal={openDemoModal}
            onNavigate={handleNavigate}
            onLaunchLiveDemo={launchLiveDemo}
          />
        )}
      </main>

      {/* Universal Footer */}
      <div className="print-hidden">
        <Footer 
          onOpenDemoModal={openDemoModal} 
          onNavigate={handleNavigate} 
        />
      </div>

      {/* Interactive Device Viewport & Live Demo Modal */}
      {activeLiveDemo && (
        <LiveDemoModal
          demo={activeLiveDemo}
          onClose={() => setActiveLiveDemo(null)}
          onOpenConsultation={openDemoModal}
        />
      )}

      {/* Free Website & Bot Prototype Consultation Modal */}
      {isDemoModalOpen && (
        <FreeDemoModal 
          isOpen={isDemoModalOpen} 
          onClose={closeDemoModal} 
        />
      )}

      {/* 45-Second Timed Email Collector Popup */}
      <EmailCollectorModal
        isOpen={isEmailCollectorOpen}
        onClose={handleCloseEmailCollector}
        onOpenConsultation={openDemoModal}
      />

      {/* Automated Rule-Based Chatbot & WhatsApp Support Widget */}
      <div className="print-hidden">
        <FloatingWhatsApp onOpenDemoModal={openDemoModal} />
      </div>

    </div>
  );
}
