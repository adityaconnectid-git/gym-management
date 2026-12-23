import { useEffect, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, RotateCcw, Upload, Video, X } from 'lucide-react';
import { LOCKED_BRAND_CONFIG } from '@/src/config/brand';
import {
  DEFAULT_HERO_MEDIA_CONFIG,
  type HeroMediaConfig,
} from '@/src/config/heroMedia';
import { BrandLogo } from '@/src/components/ui/BrandLogo';

interface AdminMediaDrawerProps {
  open: boolean;
  onClose: () => void;
  heroMedia: HeroMediaConfig;
  onUpdateHeroMedia: (next: HeroMediaConfig) => void;
}

/**
 * Phase 1 Admin Media Preview Drawer.
 * Demonstrates the permanent architectural boundary:
 *  - Gym Name & Gym Logo are STRICTLY READ-ONLY (locked in source code).
 *  - Hero Background Video is fully editable and updates the fullscreen Hero live.
 */
export function AdminMediaDrawer({
  open,
  onClose,
  heroMedia,
  onUpdateHeroMedia,
}: AdminMediaDrawerProps) {
  const [urlDraft, setUrlDraft] = useState(heroMedia.videoUrl);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setUrlDraft(heroMedia.videoUrl);
  }, [heroMedia.videoUrl, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const applyVideoUrl = () => {
    const trimmed = urlDraft.trim();
    if (trimmed && !/^https?:\/\/|^blob:|^data:video\//i.test(trimmed)) {
      setFeedback('Enter a valid https:// MP4/WebM video URL or upload a local video file.');
      return;
    }
    onUpdateHeroMedia({
      ...heroMedia,
      videoUrl: trimmed,
      sourceLabel: trimmed ? 'Custom Video URL' : DEFAULT_HERO_MEDIA_CONFIG.sourceLabel,
      updatedAt: new Date().toISOString(),
    });
    setFeedback(
      trimmed
        ? 'Hero video updated. Looping muted playback is now active.'
        : 'Restored built-in AI motion reel.'
    );
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setFeedback('Please select a valid video file (MP4 or WebM).');
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setUrlDraft(objectUrl);
    onUpdateHeroMedia({
      ...heroMedia,
      videoUrl: objectUrl,
      sourceLabel: `Local Preview · ${file.name}`,
      updatedAt: new Date().toISOString(),
    });
    setFeedback(`Loaded "${file.name}" for live hero preview.`);
  };

  const handleReset = () => {
    setUrlDraft('');
    onUpdateHeroMedia({
      ...DEFAULT_HERO_MEDIA_CONFIG,
      updatedAt: new Date().toISOString(),
    });
    setFeedback('Reset hero media to default AI motion reel.');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Admin media settings"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#09090B]/90 backdrop-blur-2xl text-white border-l border-white/12 shadow-[-24px_0_64px_rgba(0,0,0,0.55)] flex flex-col"
          >
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#F97316]">Admin Configuration</p>
                <h2
                  className="text-2xl font-bold tracking-tight text-white"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Brand &amp; Hero Media
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close admin media settings"
                className="w-9 h-9 rounded-lg inline-flex items-center justify-center border border-white/15 text-[#A1A1AA] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Permanently Locked Brand Section (No Edit Inputs) */}
              <div className="space-y-4 pb-7 border-b border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white">Gym Name &amp; Logo</h3>
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA]">
                    <Lock className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
                    <span>Developer Locked</span>
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-4">
                  <div>
                    <p className="text-[11px] text-[#71717A] mb-1.5">Locked Brand Logo</p>
                    <BrandLogo tone="light" size="md" />
                  </div>
                  <div className="pt-3 border-t border-white/8 flex items-center justify-between text-xs">
                    <span className="text-[#71717A]">Locked Gym Name</span>
                    <span className="font-medium text-white">{LOCKED_BRAND_CONFIG.fullName}</span>
                  </div>
                </div>

                <p className="text-xs text-[#71717A] leading-relaxed">
                  Gym Name and Logo are permanently frozen in code and cannot be altered through
                  the Admin Dashboard.
                </p>
              </div>

              {/* Editable Hero Background Video Section */}
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white inline-flex items-center gap-2">
                    <Video className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
                    <span>Hero Background Video</span>
                  </h3>
                  <span className="text-xs text-[#F97316]">Editable</span>
                </div>

                <div className="text-xs text-[#A1A1AA]">
                  Active source:{' '}
                  <span className="text-white font-medium">{heroMedia.sourceLabel}</span>
                </div>

                <div className="space-y-2">
                  <label htmlFor="hero-video-url" className="block text-xs font-medium text-[#D4D4D8]">
                    MP4 / WebM Video URL
                  </label>
                  <input
                    id="hero-video-url"
                    type="url"
                    value={urlDraft}
                    onChange={(e) => setUrlDraft(e.target.value)}
                    placeholder="https://cdn.example.com/gym-hero.mp4"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-black/45 border border-white/15 text-white placeholder:text-[#71717A] focus:border-[#F97316] outline-none"
                  />
                  <button
                    type="button"
                    onClick={applyVideoUrl}
                    className="w-full py-2.5 px-4 text-xs font-semibold btn-orange-glow min-h-[40px]"
                  >
                    Apply Hero Video
                  </button>
                </div>

                <div className="pt-2">
                  <label
                    htmlFor="hero-video-file"
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-dashed border-white/25 hover:border-[#F97316] text-xs font-medium text-[#D4D4D8] hover:text-white cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
                    <span>Upload Video File (Live Preview)</span>
                  </label>
                  <input
                    id="hero-video-file"
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                <div className="space-y-2.5 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="hero-scrim-range" className="font-medium text-[#D4D4D8]">
                      Contrast Scrim Opacity
                    </label>
                    <span className="tabular-nums text-white">
                      {Math.round(heroMedia.scrimOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    id="hero-scrim-range"
                    type="range"
                    min={0.35}
                    max={0.85}
                    step={0.01}
                    value={heroMedia.scrimOpacity}
                    onChange={(e) =>
                      onUpdateHeroMedia({
                        ...heroMedia,
                        scrimOpacity: Number(e.target.value),
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    className="vantage-slider w-full bg-white/20 h-[2px]"
                  />
                </div>

                <div className="flex items-center justify-between gap-4 pt-2 border-t border-white/10 text-xs">
                  <span className="text-[#D4D4D8]">Autoplay on Load (Muted Loop)</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={heroMedia.autoPlay}
                    onClick={() =>
                      onUpdateHeroMedia({
                        ...heroMedia,
                        autoPlay: !heroMedia.autoPlay,
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    className={`px-3 py-1.5 font-semibold transition-colors ${
                      heroMedia.autoPlay
                        ? 'bg-[#EA580C] text-white'
                        : 'bg-[#18181B] text-[#A1A1AA] border border-white/15'
                    }`}
                  >
                    {heroMedia.autoPlay ? 'Enabled' : 'Paused'}
                  </button>
                </div>

                {feedback && (
                  <p className="text-xs text-[#F97316] leading-relaxed" role="status">
                    {feedback}
                  </p>
                )}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset to Default Reel</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 text-xs font-semibold bg-white text-[#09090B] hover:bg-[#EA580C] hover:text-white transition-colors"
              >
                Done
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
