import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { GALLERY_ITEMS } from '@/src/data/clubData';
import { SectionHeading } from '@/src/components/ui/SectionHeading';

import { Reveal } from '@/src/components/ui/Reveal';

const FILTERS = ['All', 'Strength', 'Conditioning', 'Recovery'] as const;
type FilterCategory = (typeof FILTERS)[number];

export function GallerySection() {
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visibleItems =
    activeFilter === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeFilter);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % visibleItems.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIdx, visibleItems.length]);

  const activeLightboxItem = lightboxIdx !== null ? visibleItems[lightboxIdx] : null;

  return (
    <section
      id="gallery"
      className="relative bg-[#09090B]/70 backdrop-blur-md text-white py-20 md:py-28 border-t border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <Reveal
          variant="blur"
          className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12"
        >
          <SectionHeading
            kicker="Inside the Club"
            title="Spaces sculpted from concrete, steel, and cedar."
            description="Browse our flagship training floors and contrast recovery suites. Select any photograph for full-resolution view."
            tone="dark"
          />

          {/* Interactive Glass Category Filter Control */}
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white/[0.06] backdrop-blur-md border border-white/[0.14] shadow-[0_8px_24px_rgba(0,0,0,0.28)] self-start md:self-auto"
            role="tablist"
            aria-label="Filter gallery by zone"
          >
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveFilter(filter);
                    setLightboxIdx(null);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap min-h-[36px] ${
                    isActive
                      ? 'btn-orange-glow rounded-lg'
                      : 'text-[#D4D4D8] hover:text-white'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </Reveal>

        <motion.div layout className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {visibleItems.map((item, idx) => (
              <motion.figure
                layout
                key={item.id}
                initial={{ opacity: 0, scale: 0.95, filter: 'blur(4px)' }}
                whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.95 }}
                viewport={{ once: false, amount: 'some' }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={`group relative rounded-2xl overflow-hidden bg-white/[0.05] backdrop-blur-xl border border-white/[0.12] hover:border-[#F97316]/60 shadow-[0_20px_52px_-16px_rgba(0,0,0,0.65)] transition-all duration-300 hover:-translate-y-1 ${
                  activeFilter === 'All' && item.span === 'wide' ? 'md:col-span-2' : 'md:col-span-1'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="relative block w-full h-[290px] md:h-[360px] text-left overflow-hidden focus-visible:outline-offset-[-2px]"
                  aria-label={`Open full view of ${item.title}`}
                >
                  <img
                    src={item.image}
                    alt={`${item.title} — ${item.caption}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                  <span
                    className="absolute top-4 right-4 w-9 h-9 rounded-xl inline-flex items-center justify-center bg-black/45 backdrop-blur-md border border-white/20 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-hidden="true"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </span>

                  <figcaption className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                    <p className="text-xs text-[#F97316] font-medium mb-1">
                      {item.category} · {item.spaceMeta}
                    </p>
                    <h3
                      className="text-2xl font-bold text-white leading-tight"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {item.title}
                    </h3>
                  </figcaption>
                </button>
              </motion.figure>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeLightboxItem && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-black/94 backdrop-blur-md flex flex-col items-center justify-center p-4 md:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxItem.title}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#F97316] font-medium">
                    {activeLightboxItem.category} · {activeLightboxItem.spaceMeta}
                  </p>
                  <h3
                    className="text-2xl font-bold text-white"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {activeLightboxItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Close lightbox"
                  className="w-10 h-10 inline-flex items-center justify-center border border-white/20 text-white hover:border-[#F97316] hover:text-[#F97316] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative bg-[#111113] overflow-hidden border border-white/10">
                <img
                  src={activeLightboxItem.image}
                  alt={activeLightboxItem.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[68vh] object-contain mx-auto"
                />

                {visibleItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx(
                          (lightboxIdx - 1 + visibleItems.length) % visibleItems.length
                        )
                      }
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 inline-flex items-center justify-center bg-black/65 border border-white/20 text-white hover:border-[#F97316] hover:text-[#F97316] transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx((lightboxIdx + 1) % visibleItems.length)}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 inline-flex items-center justify-center bg-black/65 border border-white/20 text-white hover:border-[#F97316] hover:text-[#F97316] transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 text-sm text-[#A1A1AA]">
                <p>{activeLightboxItem.caption}</p>
                <span className="tabular-nums shrink-0 text-xs">
                  {lightboxIdx + 1} / {visibleItems.length}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
