import { TESTIMONIALS } from '@/src/data/clubData';
import { SectionHeading } from '@/src/components/ui/SectionHeading';
import { Reveal } from '@/src/components/ui/Reveal';
import { TiltCard } from '@/src/components/ui/TiltCard';

export function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      className="relative bg-[#111113]/68 backdrop-blur-lg text-white py-20 md:py-28 border-t border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <Reveal variant="blur" className="mb-14">
          <SectionHeading
            kicker="Member Proof"
            title="Measured progress from members who stay for years."
            tone="dark"
          />
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {TESTIMONIALS.map((item, idx) => (
            <Reveal
              key={item.id}
              variant={idx === 0 ? 'left' : idx === 1 ? 'scale' : 'right'}
              delay={idx * 0.08}
              className="flex"
            >
              <TiltCard glowTone="dark" className="w-full rounded-2xl">
                <blockquote className="w-full h-full flex flex-col justify-between p-7 md:p-8 rounded-2xl bg-white/[0.05] backdrop-blur-xl border border-white/[0.12] hover:border-[#F97316]/55 shadow-[0_18px_46px_-14px_rgba(0,0,0,0.62)] transition-all duration-300 hover:-translate-y-1">
                  <div>
                    <p className="text-xs font-medium text-[#F97316] mb-5">{item.outcome}</p>
                    <p className="text-base leading-relaxed text-[#E4E4E7]">“{item.quote}”</p>
                  </div>

                  <footer className="mt-8 pt-5 border-t border-white/12">
                    <p className="text-sm font-semibold text-white">{item.author}</p>
                    <p className="text-xs text-[#A1A1AA] mt-0.5">
                      {item.role} · {item.tenure}
                    </p>
                  </footer>
                </blockquote>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
