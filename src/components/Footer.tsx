import { SlidersHorizontal } from 'lucide-react';
import { BrandLogo } from '@/src/components/ui/BrandLogo';
import { useSiteConfig } from '@/src/context/SiteConfigContext';

interface FooterProps {
  onOpenAdminMedia: () => void;
  onOpenPortal: () => void;
}

export function Footer({ onOpenAdminMedia, onOpenPortal }: FooterProps) {
  const { config } = useSiteConfig();

  const socialItems = [
    { label: 'Instagram', href: config.social.instagram.trim() },
    { label: 'YouTube', href: config.social.youtube.trim() },
    { label: 'X', href: config.social.twitter.trim() },
    { label: 'LinkedIn', href: config.social.linkedin.trim() },
  ].filter((item) => Boolean(item.href));

  return (
    <footer className="relative z-10 bg-[#09090B]/88 backdrop-blur-xl text-white border-t border-white/10 pt-16 pb-10">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo tone="light" size="lg" />
            <p className="text-sm text-[#A1A1AA] max-w-[38ch] leading-relaxed">
              {config.branding.fullName} — {config.footer.tagline}
            </p>
            <p className="text-xs text-[#71717A]">{config.contact.address}</p>
            {socialItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#A1A1AA]">
                {socialItems.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="hover:text-[#F97316] transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-xs font-semibold tracking-[0.1em] text-white">Club</p>
            <ul className="space-y-2 text-sm text-[#A1A1AA]">
              <li><a href="#about" className="hover:text-white transition-colors">About</a></li>
              <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#memberships" className="hover:text-white transition-colors">Memberships</a></li>
              <li><a href="#trainers" className="hover:text-white transition-colors">Trainers</a></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-xs font-semibold tracking-[0.1em] text-white">Explore</p>
            <ul className="space-y-2 text-sm text-[#A1A1AA]">
              {config.widgets.showGallery && (
                <li><a href="#gallery" className="hover:text-white transition-colors">Gallery</a></li>
              )}
              {config.widgets.showTestimonials && (
                <li><a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a></li>
              )}
              {config.widgets.showBmiCalculator && (
                <li><a href="#bmi" className="hover:text-white transition-colors">BMI Calculator</a></li>
              )}
              {config.widgets.showFaq && (
                <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
              )}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-semibold tracking-[0.1em] text-white">Direct</p>
            <ul className="space-y-2 text-sm text-[#A1A1AA]">
              <li className="tabular-nums">{config.contact.phone}</li>
              <li>{config.contact.email}</li>
              <li className="pt-1 text-xs text-[#71717A]">24/7 Biometric Member Access</li>
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#71717A]">
          <p>
            © {new Date().getFullYear()} {config.footer.legalText}
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onOpenPortal}
              className="text-[#A1A1AA] hover:text-[#F97316] transition-colors whitespace-nowrap"
            >
              Club Portal
            </button>

            <button
              type="button"
              onClick={onOpenAdminMedia}
              className="inline-flex items-center gap-2 text-[#A1A1AA] hover:text-[#F97316] transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admin Media Settings</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
