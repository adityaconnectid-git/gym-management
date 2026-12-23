import { ArrowUpRight } from 'lucide-react';
import { HERO_STATS } from '@/src/data/clubData';
import { LOCKED_BRAND_CONFIG } from '@/src/config/brand';
import { useSiteConfig } from '@/src/context/SiteConfigContext';
import { SectionHeading } from '@/src/components/ui/SectionHeading';
import { Reveal } from '@/src/components/ui/Reveal';

import { TiltCard } from '@/src/components/ui/TiltCard';

interface AboutSectionProps {
  onOpenTour: (context?: string) => void;
}

export function AboutSection({ onOpenTour }: AboutSectionProps) {
  const { config } = useSiteConfig();
  return (
    <section
      id="about"
      className="relative bg-white/92 backdrop-blur-xl text-[#09090B] py-20 md:py-28 border-t border-white/40 shadow-[0_-24px_60px_rgba(0,0,0,0.45)]"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        {/* Balanced 2-Column Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <Reveal variant="left" className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <SectionHeading
                kicker={`About ${config.branding.gymName} · Est. ${LOCKED_BRAND_CONFIG.foundedYear}`}
                title="Precision architecture built around uninterrupted training."
                tone="light"
              />

              <p className="text-base md:text-lg leading-relaxed text-[#3F3F46] max-w-[58ch]">
                Commercial gyms optimize for foot traffic. We designed{' '}
                {config.branding.fullName} for members who measure progress in years—pairing
                competition-calibrated strength stations with quiet acoustics, thoughtful lighting,
                and clinical recovery tools under a single roof.
              </p>

              <p className="text-base leading-relaxed text-[#52525B] max-w-[58ch]">
                Membership is intentionally capped to preserve open rack availability during peak
                morning and evening sessions. Every detail—from shock-dampened oak platforms to
                basalt plunge pools—removes friction between intention and execution.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <button
                type="button"
                onClick={() => onOpenTour('Private Club Walkthrough')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold btn-orange-glow min-h-[44px] whitespace-nowrap"
              >
                <span>Schedule a Walkthrough</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <a
                href="#features"
                className="text-sm font-semibold text-[#09090B] hover:text-[#EA580C] border-b border-[#09090B]/25 hover:border-[#EA580C] py-1 transition-all duration-200 hover:-translate-y-[1px] whitespace-nowrap"
              >
                Inspect Training Floors
              </a>
            </div>
          </Reveal>

          <Reveal variant="right" delay={0.1} className="lg:col-span-6">
            <TiltCard glowTone="light" maxTilt={2.5} className="rounded-2xl">
              <div className="relative h-full min-h-[320px] lg:min-h-[460px] rounded-2xl overflow-hidden bg-[#18181B] shadow-[0_24px_60px_-16px_rgba(9,9,11,0.32)] border border-black/10">
                <img
                  src="/src/assets/images/gallery_conditioning_1798019250585.jpg"
                  alt="Vantage Athletic Club conditioning turf arena with sled track and curved manual treadmills"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-end p-5 md:p-6">
                  <p className="text-xs font-medium tracking-[0.12em] text-white/90">
                    Floor 02 · Conditioning Turf &amp; Daylight Track
                  </p>
                </div>
              </div>
            </TiltCard>
          </Reveal>
        </div>

        {/* Full-Width 4-Column Club Metric Row */}
        <Reveal variant="scale" delay={0.12} className="mt-16 pt-10 border-t border-black/10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {HERO_STATS.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col gap-1.5 p-5 rounded-2xl bg-white/70 backdrop-blur-md border border-black/[0.06] shadow-[0_8px_28px_-10px_rgba(9,9,11,0.12)] transition-transform duration-200 hover:-translate-y-1"
              >
                <span
                  className="text-4xl md:text-5xl font-bold tracking-tight text-[#09090B] tabular-nums leading-none"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {stat.value}
                </span>
                <span className="text-sm font-semibold text-[#09090B]">{stat.label}</span>
                <span className="text-xs text-[#71717A]">{stat.detail}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
