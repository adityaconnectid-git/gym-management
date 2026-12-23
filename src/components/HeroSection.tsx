import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { DEFAULT_HERO_FRAMES, type HeroMediaConfig } from '@/src/config/heroMedia';
import { useSiteConfig } from '@/src/context/SiteConfigContext';

interface HeroSectionProps {
  heroMedia: HeroMediaConfig;
  onOpenTour: (context?: string) => void;
  heroHeading?: string;
  heroDescription?: string;
  offerBanner?: string;
}

/**
 * High-performance fixed-background hero experience with Apple-style scroll scrubbing.
 * - Caches maxScroll via ResizeObserver to eliminate forced reflows during scroll.
 * - Tighter lerp damping (0.115) for instant, fluid responsiveness in both directions.
 * - Scales canvas particles down on mobile viewports for smooth 60fps.
 */
export function HeroSection({
  heroMedia,
  onOpenTour,
  heroHeading,
  heroDescription,
  offerBanner,
}: HeroSectionProps) {
  const { config } = useSiteConfig();
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frame0Ref = useRef<HTMLImageElement | null>(null);
  const frame1Ref = useRef<HTMLImageElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const devIsNewer =
    Date.parse(config.updatedAt || '') > Date.parse(heroMedia.updatedAt || '');
  const effectiveVideoUrl = (
    devIsNewer
      ? config.hero.videoUrl || heroMedia.videoUrl
      : heroMedia.videoUrl || config.hero.videoUrl
  ).trim();
  const primaryFrame = config.hero.backgroundImage.trim() || DEFAULT_HERO_FRAMES[0];
  const hasCustomVideo = Boolean(effectiveVideoUrl) && !videoError;
  const effectiveScrim = devIsNewer ? config.hero.scrimOpacity : heroMedia.scrimOpacity;
  const scrubDamping = Math.min(0.28, Math.max(0.08, config.animations.scrollScrubDamping || 0.15));

  useEffect(() => {
    setVideoError(false);
  }, [effectiveVideoUrl]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    let rafId = 0;
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let targetProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    let smoothProgress = targetProgress;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const recalcBounds = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const ro = new ResizeObserver(recalcBounds);
    ro.observe(document.documentElement);

    const onScroll = () => {
      const currentY = window.scrollY;
      scrollVelocity = currentY - lastScrollY;
      lastScrollY = currentY;
      targetProgress = Math.min(1, Math.max(0, currentY / maxScroll));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', recalcBounds, { passive: true });

    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;
    const particles: Array<{
      x: number;
      y: number;
      r: number;
      vx: number;
      vy: number;
      alpha: number;
      warm: boolean;
    }> = [];

    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    if (canvas && ctx && !prefersReduced) {
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas, { passive: true });
      const count = isMobile ? 10 : 20;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          r: 0.7 + Math.random() * 1.4,
          vx: (Math.random() - 0.5) * 0.18,
          vy: -0.14 - Math.random() * 0.18,
          alpha: 0.08 + Math.random() * 0.18,
          warm: i % 3 === 0,
        });
      }
    }

    let lastRenderedCopyExit = -1;
    let lastRenderedProgress = -1;

    const tick = () => {
      const damping = prefersReduced ? 1 : scrubDamping;
      const delta = targetProgress - smoothProgress;
      smoothProgress = Math.abs(delta) < 0.00015 ? targetProgress : smoothProgress + delta * damping;
      scrollVelocity *= 0.88;

      const progressChanged = Math.abs(smoothProgress - lastRenderedProgress) > 0.0001;
      if (progressChanged) {
        lastRenderedProgress = smoothProgress;
        const vid = videoRef.current;
        if (hasCustomVideo && vid && Number.isFinite(vid.duration) && vid.duration > 0) {
          if (!vid.paused) vid.pause();
          const desiredTime = smoothProgress * Math.max(0.01, vid.duration - 0.04);
          if (Math.abs(vid.currentTime - desiredTime) > 0.016 && !vid.seeking) {
            try {
              vid.currentTime = desiredTime;
            } catch {
              // Defer seek until metadata is fully ready
            }
          }
        } else {
          const f0 = frame0Ref.current;
          const f1 = frame1Ref.current;

          const fadeRaw = Math.min(1, Math.max(0, (smoothProgress - 0.08) / 0.42));
          const fadeEased = fadeRaw * fadeRaw * (3 - 2 * fadeRaw);
          const returnRaw = Math.min(1, Math.max(0, (smoothProgress - 0.68) / 0.32));
          const returnEased = returnRaw * returnRaw * (3 - 2 * returnRaw);

          const f0Opacity = Math.max(0.15, 1 - fadeEased * 0.92 + returnEased * 0.45);
          const f1Opacity = Math.max(0, fadeEased - returnEased * 0.32);

          if (f0) {
            const scale0 = 1.02 + smoothProgress * 0.13;
            const panY0 = -smoothProgress * 34;
            const panX0 = -Math.sin(smoothProgress * Math.PI) * 14;
            f0.style.opacity = f0Opacity.toFixed(3);
            f0.style.transform = `translate3d(${panX0.toFixed(1)}px, ${panY0.toFixed(1)}px, 0) scale(${scale0.toFixed(3)})`;
          }

          if (f1) {
            const scale1 = 1.11 - smoothProgress * 0.07 + returnEased * 0.05;
            const panY1 = (0.5 - smoothProgress) * 38;
            const panX1 = Math.sin(smoothProgress * Math.PI) * 14;
            f1.style.opacity = f1Opacity.toFixed(3);
            f1.style.transform = `translate3d(${panX1.toFixed(1)}px, ${panY1.toFixed(1)}px, 0) scale(${scale1.toFixed(3)})`;
          }
        }
      }

      const copyEl = heroCopyRef.current;
      if (copyEl && !prefersReduced) {
        const heroExit = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.72)));
        if (Math.abs(heroExit - lastRenderedCopyExit) > 0.002) {
          lastRenderedCopyExit = heroExit;
          copyEl.style.transform = `translate3d(0, ${(-heroExit * 42).toFixed(1)}px, 0)`;
          copyEl.style.opacity = Math.max(0, 1 - heroExit * 1.18).toFixed(3);
        }
      }

      if (canvas && ctx && !prefersReduced) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);
        const velShift = Math.max(-2.4, Math.min(2.4, scrollVelocity * 0.045));
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy - velShift;
          if (p.y < -10) {
            p.y = h + 10;
            p.x = Math.random() * w;
          } else if (p.y > h + 10) {
            p.y = -10;
            p.x = Math.random() * w;
          }
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.warm
            ? `rgba(249, 115, 22, ${p.alpha})`
            : `rgba(255, 255, 255, ${p.alpha * 0.72})`;
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', recalcBounds);
      if (canvas && ctx && !prefersReduced) {
        window.removeEventListener('resize', resizeCanvas);
      }
    };
  }, [hasCustomVideo, scrubDamping]);

  return (
    <>
      {/* FIXED FULLSCREEN BACKGROUND VIDEO / SCROLL-SCRUBBED MOTION REEL */}
      <div
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#09090B]"
        aria-hidden="true"
      >
        {hasCustomVideo ? (
          <video
            ref={videoRef}
            key={effectiveVideoUrl}
            src={effectiveVideoUrl}
            poster={primaryFrame}
            muted
            playsInline
            preload="metadata"
            onError={() => setVideoError(true)}
            className="w-full h-full object-cover will-change-transform"
          />
        ) : (
          <>
            <img
              ref={frame0Ref}
              src={primaryFrame}
              alt=""
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
              style={{ opacity: 1, transform: 'scale(1.02)' }}
            />
            <img
              ref={frame1Ref}
              src={DEFAULT_HERO_FRAMES[1]}
              alt=""
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
              style={{ opacity: 0, transform: 'scale(1.11)' }}
            />
          </>
        )}

        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full opacity-75"
        />

        <div
          className="hero-light-primary absolute -inset-[20%]"
          style={{
            background:
              'radial-gradient(ellipse 46% 38% at 24% 38%, rgba(249, 115, 22, 0.22), transparent 72%)',
          }}
        />
        <div
          className="hero-light-secondary absolute -inset-[20%]"
          style={{
            background:
              'radial-gradient(ellipse 42% 44% at 78% 62%, rgba(234, 88, 12, 0.16), rgba(255, 255, 255, 0.04) 45%, transparent 74%)',
          }}
        />

        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background: `linear-gradient(180deg, rgba(9,9,11,${Math.max(
              0.38,
              effectiveScrim - 0.1
            )}) 0%, rgba(9,9,11,${effectiveScrim * 0.68}) 46%, rgba(9,9,11,${Math.min(
              0.92,
              effectiveScrim + 0.26
            )}) 100%)`,
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(9,9,11,0.82) 0%, rgba(9,9,11,0.44) 50%, rgba(9,9,11,0.14) 100%)',
          }}
        />
      </div>

      {/* FOREGROUND HERO COPY (scrolls cleanly over the fixed video) */}
      <section
        id="hero"
        className="relative z-10 w-full min-h-[100svh] flex flex-col justify-end"
      >
        <div
          ref={heroCopyRef}
          className="max-w-[1280px] w-full mx-auto px-5 md:px-8 pt-28 pb-16 md:pb-24 will-change-transform"
        >
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="text-xs md:text-sm font-medium tracking-[0.16em] text-[#F97316] mb-4"
            >
              {offerBanner?.trim() || config.hero.offerBanner.trim()
                ? `${config.branding.cityLabel} · ${(offerBanner || config.hero.offerBanner).trim()}`
                : `${config.branding.cityLabel} · Private Performance Club`}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 34 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.56, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
              className="text-[clamp(2.9rem,6.8vw,5.6rem)] font-extrabold leading-[0.94] tracking-[-0.02em] text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {heroHeading?.trim() || config.hero.heading}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 text-base md:text-lg text-[#E4E4E7] max-w-[54ch] leading-relaxed"
            >
              {heroDescription?.trim() || config.hero.description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.48, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-wrap items-center gap-4 md:gap-5"
            >
              <button
                type="button"
                onClick={() => onOpenTour('Complimentary Trial Pass')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm md:text-base font-semibold btn-orange-glow whitespace-nowrap min-h-[48px]"
              >
                <span>Claim Trial Pass</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <a
                href="#memberships"
                className="inline-flex items-center justify-center px-6 py-3.5 text-sm md:text-base font-medium btn-glass whitespace-nowrap min-h-[48px]"
              >
                Explore Memberships
              </a>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
