import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check } from 'lucide-react';
import { MEMBERSHIP_PLANS } from '@/src/data/clubData';
import { SectionHeading } from '@/src/components/ui/SectionHeading';
import { Reveal } from '@/src/components/ui/Reveal';
import { TiltCard } from '@/src/components/ui/TiltCard';

interface MembershipSectionProps {
  onSelectPlan: (planName: string, billing: 'Monthly' | 'Annual') => void;
}

export function MembershipSection({ onSelectPlan }: MembershipSectionProps) {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('annual');

  return (
    <section
      id="memberships"
      className="relative bg-[#111113]/68 backdrop-blur-lg text-white py-20 md:py-28 border-t border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <Reveal
          variant="blur"
          className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14"
        >
          <SectionHeading
            kicker="Memberships"
            title="Transparent tiers. Capped capacity."
            description="Every membership begins with a private walkthrough and movement baseline. Switch between monthly flexibility and annual savings."
            tone="dark"
          />

          {/* Interactive Glass Segmented Billing Toggle */}
          <div
            className="inline-flex items-center p-1 rounded-xl bg-white/[0.06] backdrop-blur-md border border-white/[0.14] shadow-[0_8px_24px_rgba(0,0,0,0.28)] self-start md:self-auto shrink-0"
            role="group"
            aria-label="Billing cycle"
          >
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap min-h-[36px] ${
                billing === 'monthly'
                  ? 'bg-white text-[#09090B] shadow-sm'
                  : 'text-[#D4D4D8] hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling('annual')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap min-h-[36px] ${
                billing === 'annual'
                  ? 'btn-orange-glow rounded-lg'
                  : 'text-[#D4D4D8] hover:text-white'
              }`}
            >
              Annual · Save 18%
            </button>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {MEMBERSHIP_PLANS.map((plan, idx) => {
            const activePrice = billing === 'annual' ? plan.annualPrice : plan.monthlyPrice;
            const isFeatured = Boolean(plan.featured);
            return (
              <Reveal
                key={plan.id}
                variant={idx === 0 ? 'left' : idx === 1 ? 'scale' : 'right'}
                delay={idx * 0.08}
                className="flex"
              >
                <TiltCard glowTone="dark" className="w-full rounded-2xl">
                  <div
                    className={`w-full h-full flex flex-col justify-between p-7 md:p-8 rounded-2xl backdrop-blur-xl border transition-all duration-300 hover:-translate-y-1.5 ${
                      isFeatured
                        ? 'bg-white/[0.08] border-[#F97316]/75 shadow-[0_24px_60px_-14px_rgba(234,88,12,0.28)]'
                        : 'bg-white/[0.04] border-white/[0.12] hover:border-white/30 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.6)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-4 mb-2">
                        <h3
                          className="text-3xl font-bold tracking-tight text-white"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {plan.name}
                        </h3>
                        {isFeatured && (
                          <span className="text-xs font-semibold tracking-[0.08em] text-[#F97316]">
                            Recommended
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-[#D4D4D8] leading-relaxed min-h-[42px]">
                        {plan.tagline}
                      </p>

                      <div className="my-7 pb-6 border-b border-white/12">
                        <div className="flex items-baseline gap-1.5">
                          <motion.span
                            key={`${plan.id}-${billing}`}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.22 }}
                            className="text-5xl font-bold tracking-tight text-white tabular-nums leading-none"
                            style={{ fontFamily: 'var(--font-display)' }}
                          >
                            ₹{activePrice.toLocaleString('en-IN')}
                          </motion.span>
                          <span className="text-sm text-[#A1A1AA]">/ month</span>
                        </div>
                        <p className="mt-2 text-xs text-[#A1A1AA]">
                          {billing === 'annual'
                            ? `Billed annually · ₹${(activePrice * 12).toLocaleString('en-IN')}/year`
                            : 'Billed monthly · No annual lock-in'}
                        </p>
                      </div>

                      <ul className="space-y-3.5 mb-8">
                        {plan.features.map((item) => (
                          <li key={item} className="flex items-start gap-3 text-sm text-[#E4E4E7]">
                            <Check
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                isFeatured ? 'text-[#F97316]' : 'text-[#A1A1AA]'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          onSelectPlan(plan.name, billing === 'annual' ? 'Annual' : 'Monthly')
                        }
                        className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold min-h-[46px] ${
                          isFeatured
                            ? 'btn-orange-glow'
                            : 'rounded-xl bg-white text-[#09090B] transition-all duration-200 hover:-translate-y-[2px] hover:bg-[#EA580C] hover:text-white hover:shadow-[0_12px_28px_-6px_rgba(234,88,12,0.5)]'
                        }`}
                      >
                        <span>{plan.ctaLabel}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                      <p className="mt-3 text-xs text-[#A1A1AA] text-center">{plan.commitment}</p>
                    </div>
                  </div>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
