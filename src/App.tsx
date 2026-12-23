import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  loadHeroMediaConfig,
  saveHeroMediaConfig,
  type HeroMediaConfig,
} from '@/src/config/heroMedia';
import { useSiteConfig } from '@/src/context/SiteConfigContext';
import { auth } from '@/src/lib/firebase';
import { loadDeveloperSiteConfig } from '@/src/services/firestoreService';
import { Navbar } from '@/src/components/Navbar';
import { HeroSection } from '@/src/components/HeroSection';
import { AboutSection } from '@/src/components/AboutSection';
import { Footer } from '@/src/components/Footer';

// Code-split below-the-fold sections & heavy modals for rapid initial paint
const FeaturesSection = lazy(() =>
  import('@/src/components/FeaturesSection').then((m) => ({ default: m.FeaturesSection }))
);
const MembershipSection = lazy(() =>
  import('@/src/components/MembershipSection').then((m) => ({ default: m.MembershipSection }))
);
const TrainersSection = lazy(() =>
  import('@/src/components/TrainersSection').then((m) => ({ default: m.TrainersSection }))
);
const GallerySection = lazy(() =>
  import('@/src/components/GallerySection').then((m) => ({ default: m.GallerySection }))
);
const TestimonialsSection = lazy(() =>
  import('@/src/components/TestimonialsSection').then((m) => ({ default: m.TestimonialsSection }))
);
const BmiCalculatorSection = lazy(() =>
  import('@/src/components/BmiCalculatorSection').then((m) => ({
    default: m.BmiCalculatorSection,
  }))
);
const FaqSection = lazy(() =>
  import('@/src/components/FaqSection').then((m) => ({ default: m.FaqSection }))
);
const ContactSection = lazy(() =>
  import('@/src/components/ContactSection').then((m) => ({ default: m.ContactSection }))
);
const AdminMediaDrawer = lazy(() =>
  import('@/src/components/AdminMediaDrawer').then((m) => ({ default: m.AdminMediaDrawer }))
);
const TourModal = lazy(() =>
  import('@/src/components/TourModal').then((m) => ({ default: m.TourModal }))
);
const PortalDrawer = lazy(() => import('@/src/components/portal/PortalDrawer'));
const DeveloperPanel = lazy(() => import('@/src/components/developer/DeveloperPanel'));

export default function App() {
  const { config, updateConfig } = useSiteConfig();
  const [heroMedia, setHeroMedia] = useState<HeroMediaConfig>(() => loadHeroMediaConfig());
  const [heroCopy, setHeroCopy] = useState({
    heading: config.hero.heading,
    description: config.hero.description,
    offerBanner: config.hero.offerBanner,
  });
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [adminMediaOpen, setAdminMediaOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const [devPanelState, setDevPanelState] = useState<{
    open: boolean;
    user: User | null;
    role: string;
  }>({ open: false, user: null, role: 'member' });
  const [showLoader, setShowLoader] = useState(config.loader.enabled);
  const [tourModal, setTourModal] = useState<{ open: boolean; context: string }>({
    open: false,
    context: 'Book a Private Tour',
  });

  // Track Firebase auth session (does not open Firestore streams)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setAuthUser(nextUser);
    });
    return unsub;
  }, []);

  // Load cloud Developer configuration once (non-blocking REST read)
  useEffect(() => {
    let active = true;
    loadDeveloperSiteConfig().then((remote) => {
      if (active && remote) {
        updateConfig(remote);
      }
    });
    return () => {
      active = false;
    };
  }, [updateConfig]);

  // Keep Hero copy synced with live Developer edits
  useEffect(() => {
    setHeroCopy({
      heading: config.hero.heading,
      description: config.hero.description,
      offerBanner: config.hero.offerBanner,
    });
  }, [config.hero.heading, config.hero.description, config.hero.offerBanner]);

  // Optional splash loader (disabled by default for instant LCP)
  useEffect(() => {
    if (!config.loader.enabled) {
      setShowLoader(false);
      return;
    }
    setShowLoader(true);
    const id = window.setTimeout(() => setShowLoader(false), 650);
    return () => window.clearTimeout(id);
  }, [config.loader.enabled]);

  const handleUpdateHeroMedia = useCallback((next: HeroMediaConfig) => {
    setHeroMedia(next);
    saveHeroMediaConfig(next);
  }, []);

  const handleOpenTour = useCallback((context = 'Book a Private Tour') => {
    setTourModal({ open: true, context });
  }, []);

  const handleSelectPlan = useCallback((planName: string, billing: 'Monthly' | 'Annual') => {
    setTourModal({
      open: true,
      context: `${planName} Plan (${billing})`,
    });
  }, []);

  const handleOpenDeveloperPanel = useCallback((user: User, role: string) => {
    setPortalOpen(false);
    setDevPanelState({ open: true, user, role });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen text-white"
        style={{ backgroundColor: config.theme.backgroundColor }}
      >
        {showLoader && (
          <div className="fixed inset-0 z-[70] bg-[#09090B] flex flex-col items-center justify-center gap-3">
            <span className="w-8 h-8 rounded-full border-2 border-white/15 border-t-[#F97316] animate-spin" />
            <p className="text-xs tracking-[0.14em] text-[#D4D4D8] uppercase">
              {config.loader.label}
            </p>
          </div>
        )}

        <Navbar
          onOpenTour={handleOpenTour}
          onOpenPortal={() => setPortalOpen(true)}
          isSignedIn={Boolean(authUser)}
        />

        <main className="relative z-10">
          <HeroSection
            heroMedia={heroMedia}
            onOpenTour={handleOpenTour}
            heroHeading={heroCopy.heading}
            heroDescription={heroCopy.description}
            offerBanner={heroCopy.offerBanner}
          />
          <AboutSection onOpenTour={handleOpenTour} />

          <Suspense fallback={null}>
            <FeaturesSection />
            <MembershipSection onSelectPlan={handleSelectPlan} />
            <TrainersSection onBookTrainer={handleOpenTour} />
            {config.widgets.showGallery && <GallerySection />}
            {config.widgets.showTestimonials && <TestimonialsSection />}
            {config.widgets.showBmiCalculator && (
              <BmiCalculatorSection onRequestAssessment={handleOpenTour} />
            )}
            {config.widgets.showFaq && <FaqSection />}
            <ContactSection />
          </Suspense>
        </main>

        <Footer
          onOpenAdminMedia={() => setAdminMediaOpen(true)}
          onOpenPortal={() => setPortalOpen(true)}
        />

        <Suspense fallback={null}>
          {adminMediaOpen && (
            <AdminMediaDrawer
              open={adminMediaOpen}
              onClose={() => setAdminMediaOpen(false)}
              heroMedia={heroMedia}
              onUpdateHeroMedia={handleUpdateHeroMedia}
            />
          )}

          {portalOpen && (
            <PortalDrawer
              open={portalOpen}
              onClose={() => setPortalOpen(false)}
              heroMedia={heroMedia}
              heroHeading={heroCopy.heading}
              heroDescription={heroCopy.description}
              offerBanner={heroCopy.offerBanner}
              onUpdateHeroMedia={handleUpdateHeroMedia}
              onUpdateHeroCopy={setHeroCopy}
              onOpenDeveloperPanel={handleOpenDeveloperPanel}
            />
          )}

          {devPanelState.open && devPanelState.user && (
            <DeveloperPanel
              open={devPanelState.open}
              onClose={() => setDevPanelState((prev) => ({ ...prev, open: false }))}
              user={devPanelState.user}
              userRole={devPanelState.role}
            />
          )}

          {tourModal.open && (
            <TourModal
              open={tourModal.open}
              context={tourModal.context}
              onClose={() => setTourModal((prev) => ({ ...prev, open: false }))}
            />
          )}
        </Suspense>
      </div>
    </MotionConfig>
  );
}
