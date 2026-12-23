import { CLUB_FEATURES } from '@/src/data/clubData';
import { SectionHeading } from '@/src/components/ui/SectionHeading';
import { Reveal, type RevealVariant } from '@/src/components/ui/Reveal';
import { TiltCard } from '@/src/components/ui/TiltCard';

const CARD_VARIANTS: readonly RevealVariant[] = ['left', 'right', 'up', 'scale', 'left', 'right'];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="relative bg-[#09090B]/70 backdrop-blur-md text-white py-20 md:py-28 border-t border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <Reveal variant="blur" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <SectionHeading
            kicker="Training Disciplines"
            title="Six purpose-built environments. Zero dead floor space."
            description="Every zone operates on clear acoustic, lighting, and equipment specifications so heavy lifts, sprint intervals, and thermal recovery coexist effortlessly."
            tone="dark"
          />
          <p className="text-xs font-medium text-[#A1A1AA] whitespace-nowrap">
            01 – 06 · All floors open 24/7
          </p>
        </Reveal>

        {/* Asymmetric Glassmorphism Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CLUB_FEATURES.map((feature, idx) => {
            const isWide = feature.span === 'wide';
            return (
              <Reveal
                key={feature.number}
                variant={CARD_VARIANTS[idx % CARD_VARIANTS.length]}
                delay={Math.min(idx * 0.05, 0.22)}
                className={isWide ? 'lg:col-span-2' : 'lg:col-span-1'}
              >
                <TiltCard glowTone="dark" className="rounded-2xl">
                  <article className="group relative h-full min-h-[268px] flex flex-col justify-between overflow-hidden rounded-2xl bg-white/[0.05] backdrop-blur-xl border border-white/[0.12] hover:border-[#F97316]/60 shadow-[0_18px_48px_-14px_rgba(0,0,0,0.65)] transition-all duration-300 hover:-translate-y-1">
                    {feature.image && (
                      <>
                        <img
                          src={feature.image}
                          alt={feature.title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-48 group-hover:scale-[1.04] transition-all duration-500 ease-out"
                        />
                        <div
                          className="absolute inset-0 bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/70 to-[#09090B]/35"
                          aria-hidden="true"
                        />
                      </>
                    )}

                    <div className="relative z-10 p-6 md:p-8 flex items-center justify-between gap-4">
                      <span
                        className="text-xs font-medium tracking-[0.14em] text-[#F97316] tabular-nums"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {feature.number}
                      </span>
                      <span className="text-xs text-[#A1A1AA]">{feature.category}</span>
                    </div>

                    <div className="relative z-10 p-6 md:p-8 pt-10">
                      <h3
                        className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2.5"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {feature.title}
                      </h3>
                      <p className="text-sm md:text-base leading-relaxed text-[#D4D4D8] max-w-[56ch] mb-5">
                        {feature.description}
                      </p>
                      <p className="text-xs font-medium text-[#A1A1AA] border-t border-white/12 pt-3.5">
                        {feature.detail}
                      </p>
                    </div>
                  </article>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
