import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { FAQ_ITEMS } from '@/src/data/clubData';
import { SectionHeading } from '@/src/components/ui/SectionHeading';
import { Reveal } from '@/src/components/ui/Reveal';

export function FaqSection() {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  return (
    <section
      id="faq"
      className="relative bg-[#09090B]/70 backdrop-blur-md text-white py-20 md:py-28 border-t border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <Reveal variant="left" className="lg:col-span-5">
            <SectionHeading
              kicker="FAQ"
              title="Common questions before your first visit."
              description="Clear answers on tours, hours, guest passes, thermal suite access, and membership terms."
              tone="dark"
            />
            <p className="mt-8 text-sm text-[#A1A1AA]">
              Still have a specific question?{' '}
              <a
                href="#contact"
                className="text-white hover:text-[#F97316] border-b border-white/30 hover:border-[#F97316] transition-colors"
              >
                Message our concierge desk
              </a>
              .
            </p>
          </Reveal>

          <Reveal variant="right" delay={0.08} className="lg:col-span-7 space-y-3">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl px-6 backdrop-blur-xl border transition-all duration-250 ${
                    isOpen
                      ? 'bg-white/[0.08] border-[#F97316]/55 shadow-[0_14px_38px_-14px_rgba(234,88,12,0.25)]'
                      : 'bg-white/[0.04] border-white/[0.10] hover:border-white/25'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    className="w-full py-5 flex items-center justify-between gap-6 text-left group"
                  >
                    <span
                      className={`text-lg md:text-xl font-semibold transition-colors ${
                        isOpen ? 'text-[#F97316]' : 'text-white group-hover:text-[#F97316]'
                      }`}
                      style={{ fontFamily: 'var(--font-sans)' }}
                    >
                      {item.question}
                    </span>
                    <span
                      className={`shrink-0 w-8 h-8 rounded-lg inline-flex items-center justify-center border transition-colors ${
                        isOpen
                          ? 'border-[#F97316] text-[#F97316] bg-[#F97316]/10'
                          : 'border-white/15 text-[#A1A1AA] group-hover:border-[#F97316] group-hover:text-[#F97316]'
                      }`}
                      aria-hidden="true"
                    >
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 pr-10 text-sm md:text-base leading-relaxed text-[#D4D4D8] max-w-[62ch]">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
