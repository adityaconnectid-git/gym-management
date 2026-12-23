import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { TRAINERS, type Trainer } from '@/src/data/clubData';
import { SectionHeading } from '@/src/components/ui/SectionHeading';
import { Reveal } from '@/src/components/ui/Reveal';
import { TiltCard } from '@/src/components/ui/TiltCard';

interface TrainersSectionProps {
  onBookTrainer: (trainerName: string) => void;
}

export function TrainersSection({ onBookTrainer }: TrainersSectionProps) {
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);

  useEffect(() => {
    if (!selectedTrainer) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedTrainer(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedTrainer]);

  return (
    <section
      id="trainers"
      className="relative bg-white/92 backdrop-blur-xl text-[#09090B] py-20 md:py-28 border-t border-white/40"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <Reveal
          variant="blur"
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14"
        >
          <SectionHeading
            kicker="Coaching Roster"
            title="Coaches grounded in biomechanics and real results."
            description="No commissioned sales scripts. Our senior performance staff holds accredited strength, mobility, and sports nutrition credentials."
            tone="light"
          />
          <p className="text-xs font-medium text-[#71717A] whitespace-nowrap">
            1-on-1 &amp; Small-Group Leads
          </p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {TRAINERS.map((trainer, idx) => (
            <Reveal
              key={trainer.id}
              variant={idx % 2 === 0 ? 'up' : 'scale'}
              delay={idx * 0.06}
              className="flex"
            >
              <TiltCard glowTone="light" maxTilt={3.5} className="w-full rounded-2xl">
                <article className="group w-full h-full flex flex-col justify-between rounded-2xl overflow-hidden border border-black/[0.08] hover:border-[#EA580C]/60 bg-white/85 backdrop-blur-md shadow-[0_14px_38px_-14px_rgba(9,9,11,0.18)] transition-all duration-300 hover:-translate-y-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedTrainer(trainer)}
                    className="relative w-full aspect-[3/4] overflow-hidden bg-[#111113] text-left focus-visible:outline-offset-[-2px]"
                    aria-label={`View profile for ${trainer.name}`}
                  >
                    {trainer.image ? (
                      <>
                        <img
                          src={trainer.image}
                          alt={`${trainer.name}, ${trainer.role}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      </>
                    ) : (
                      <div className="relative w-full h-full flex flex-col justify-between p-6 bg-[#09090B] text-white">
                        <svg
                          viewBox="0 0 240 320"
                          fill="none"
                          className="absolute inset-0 w-full h-full opacity-20"
                          aria-hidden="true"
                        >
                          <line x1="0" y1="80" x2="240" y2="80" stroke="#FFFFFF" strokeWidth="0.6" />
                          <line x1="0" y1="160" x2="240" y2="160" stroke="#FFFFFF" strokeWidth="0.6" />
                          <line x1="0" y1="240" x2="240" y2="240" stroke="#FFFFFF" strokeWidth="0.6" />
                          <line x1="80" y1="0" x2="80" y2="320" stroke="#FFFFFF" strokeWidth="0.6" />
                          <line x1="160" y1="0" x2="160" y2="320" stroke="#FFFFFF" strokeWidth="0.6" />
                          <path d="M24 270 L120 70 L216 270" stroke="#F97316" strokeWidth="1.5" />
                        </svg>
                        <div className="relative z-10 flex items-center justify-between text-xs text-[#A1A1AA]">
                          <span>{trainer.credentials}</span>
                        </div>
                        <div className="relative z-10">
                          <span
                            className="block text-6xl font-bold tracking-tight text-white leading-none"
                            style={{ fontFamily: 'var(--font-display)' }}
                          >
                            {trainer.monogram}
                          </span>
                          <span className="mt-3 block text-xs font-medium text-[#F97316]">
                            {trainer.accentMetric}
                          </span>
                        </div>
                      </div>
                    )}

                    <span className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-medium text-white/90">
                      <span>{trainer.credentials}</span>
                      <ArrowUpRight className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:text-[#F97316] transition-all" />
                    </span>
                  </button>

                  <div className="p-5 flex flex-col gap-3 flex-1 justify-between">
                    <div>
                      <h3
                        className="text-2xl font-bold tracking-tight text-[#09090B]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {trainer.name}
                      </h3>
                      <p className="text-sm font-medium text-[#EA580C] mt-0.5">{trainer.role}</p>
                      <p className="mt-2.5 text-xs text-[#52525B] leading-relaxed">
                        {trainer.specialties.join(' · ')}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedTrainer(trainer)}
                      className="mt-2 pt-3 border-t border-black/8 flex items-center justify-between text-xs font-semibold text-[#09090B] hover:text-[#EA580C] transition-colors"
                    >
                      <span>View Profile &amp; Schedule</span>
                      <span className="text-[#71717A] font-normal">{trainer.experience}</span>
                    </button>
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Trainer Profile Detail Modal */}
      <AnimatePresence>
        {selectedTrainer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSelectedTrainer(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedTrainer.name} profile`}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl bg-[#09090B]/92 backdrop-blur-2xl text-white border border-white/15 shadow-[0_28px_80px_rgba(0,0,0,0.65)] overflow-hidden grid grid-cols-1 md:grid-cols-12"
            >
              <div className="md:col-span-5 relative min-h-[220px] bg-[#18181B]">
                {selectedTrainer.image ? (
                  <img
                    src={selectedTrainer.image}
                    alt={selectedTrainer.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col justify-end p-6 bg-[#111113]">
                    <span
                      className="text-6xl font-bold text-white leading-none"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {selectedTrainer.monogram}
                    </span>
                    <span className="mt-2 text-xs text-[#F97316]">
                      {selectedTrainer.accentMetric}
                    </span>
                  </div>
                )}
              </div>

              <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-[#F97316]">
                        {selectedTrainer.credentials} · {selectedTrainer.experience}
                      </p>
                      <h3
                        className="text-3xl font-bold text-white mt-1"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {selectedTrainer.name}
                      </h3>
                      <p className="text-sm text-[#A1A1AA]">{selectedTrainer.role}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedTrainer(null)}
                      aria-label="Close trainer profile"
                      className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#A1A1AA] hover:text-white border border-white/15"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-[#D4D4D8]">
                    {selectedTrainer.bio}
                  </p>

                  <div className="mt-5 pt-4 border-t border-white/10 space-y-2 text-xs">
                    <div className="flex justify-between gap-4">
                      <span className="text-[#71717A]">Focus Areas</span>
                      <span className="text-white text-right">
                        {selectedTrainer.specialties.join(' · ')}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-[#71717A]">Floor Availability</span>
                      <span className="text-white tabular-nums text-right">
                        {selectedTrainer.scheduleFocus}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const name = selectedTrainer.name;
                    setSelectedTrainer(null);
                    onBookTrainer(`1-on-1 Session with ${name}`);
                  }}
                  className="w-full py-3.5 px-5 text-sm font-semibold btn-orange-glow min-h-[44px]"
                >
                  Book Consultation with {selectedTrainer.name.split(' ')[0]}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
