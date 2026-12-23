import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '@/src/components/ui/BrandLogo';
import { useSiteConfig } from '@/src/context/SiteConfigContext';

interface NavbarProps {
  onOpenTour: (context?: string) => void;
  onOpenPortal: () => void;
  isSignedIn?: boolean;
}

const PRIMARY_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Memberships', href: '#memberships' },
  { label: 'Trainers', href: '#trainers' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
] as const;

const MOBILE_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'Memberships', href: '#memberships' },
  { label: 'Trainers', href: '#trainers' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'BMI Calculator', href: '#bmi' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Login', href: '#login' },
  { label: 'Contact', href: '#contact' },
] as const;

export function Navbar({ onOpenTour, onOpenPortal, isSignedIn = false }: NavbarProps) {
  const { config } = useSiteConfig();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navStyle = config.navigation.style;
  const ctaLabel = config.navigation.ctaLabel || 'Book a Tour';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 h-16 md:h-20 border-b transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          navStyle === 'solid'
            ? 'bg-[#09090B] border-white/[0.14] shadow-[0_12px_36px_rgba(0,0,0,0.52)]'
            : navStyle === 'deep-glass'
              ? scrolled
                ? 'bg-[#09090B]/82 backdrop-blur-2xl border-white/[0.16] shadow-[0_14px_42px_rgba(0,0,0,0.52)]'
                : 'bg-[#09090B]/48 backdrop-blur-xl border-white/[0.12] shadow-[0_8px_32px_rgba(0,0,0,0.32)]'
              : scrolled
                ? 'bg-[#09090B]/62 backdrop-blur-2xl border-white/[0.16] shadow-[0_14px_42px_rgba(0,0,0,0.46)]'
                : 'bg-white/[0.04] backdrop-blur-md border-white/[0.10] shadow-[0_8px_32px_rgba(0,0,0,0.22)]'
        }`}
        style={
          navStyle === 'solid'
            ? undefined
            : {
                WebkitBackdropFilter: scrolled
                  ? 'blur(28px) saturate(160%)'
                  : navStyle === 'deep-glass'
                    ? 'blur(20px) saturate(145%)'
                    : 'blur(12px) saturate(135%)',
                backdropFilter: scrolled
                  ? 'blur(28px) saturate(160%)'
                  : navStyle === 'deep-glass'
                    ? 'blur(20px) saturate(145%)'
                    : 'blur(12px) saturate(135%)',
              }
        }
      >
        <div className="max-w-[1280px] mx-auto h-full px-5 md:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Locked Brand Wordmark (single line, zero subtitle clutter) */}
          <a
            href="#hero"
            className="whitespace-nowrap shrink-0 focus-visible:rounded-sm transition-transform duration-200 hover:scale-[1.02]"
            aria-label={`${config.branding.fullName} home`}
          >
            <BrandLogo tone="light" size="md" />
          </a>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-white/85"
          >
            {PRIMARY_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 whitespace-nowrap shrink-0 hover:text-white transition-all duration-200 hover:-translate-y-[1px] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-gradient-to-r after:from-[#FB923C] after:to-[#EA580C] after:transition-all after:duration-250 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Login + 1 Primary Action + Mobile drawer button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenPortal}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium btn-glass whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {isSignedIn ? 'Dashboard' : 'Login'}
            </button>

            <button
              type="button"
              onClick={() => onOpenTour('Private Tour')}
              className="hidden md:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold btn-orange-glow whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {ctaLabel}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white/[0.06] border border-white/[0.12] text-white hover:text-[#F97316] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 md:hidden bg-[#09090B]/98 backdrop-blur-lg flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
          >
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <BrandLogo tone="light" size="md" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-11 h-11 text-white hover:text-[#F97316] transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-1">
              {MOBILE_LINKS.map((link, index) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * index, duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="py-3 text-3xl font-bold tracking-tight text-white/90 hover:text-[#F97316] border-b border-white/8 transition-colors"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {link.label}
                </motion.a>
              ))}
            </nav>

            <div className="p-6 border-t border-white/10 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenPortal();
                }}
                className="w-full py-3.5 px-6 text-base font-semibold btn-glass min-h-[48px]"
              >
                {isSignedIn ? 'Open Dashboard' : 'Login / Portal'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenTour('Private Tour');
                }}
                className="w-full py-3.5 px-6 text-base font-semibold btn-orange-glow min-h-[48px]"
              >
                {ctaLabel}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
