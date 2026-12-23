/**
 * EDITABLE HERO MEDIA CONFIGURATION
 * ---------------------------------------------------------------------------
 * Unlike LOCKED_BRAND_CONFIG, the hero background video is designed to be
 * updated from the Admin Dashboard. Changes are persisted locally in Phase 1
 * and ready to swap cleanly to a cloud storage / database endpoint in Phase 2.
 */

export interface HeroMediaConfig {
  /** Optional direct MP4/WebM URL set by Admin Dashboard. Empty uses built-in AI motion reel. */
  videoUrl: string;
  /** Optional label for the active media source (for Admin reference). */
  sourceLabel: string;
  /** Dark scrim opacity over the hero video/reel (0.35 - 0.85) for WCAG AA legibility. */
  scrimOpacity: number;
  /** Playback mode flags — defaults ensure autoplay, infinite loop, and muted audio. */
  autoPlay: boolean;
  loop: boolean;
  muted: boolean;
  /** Updated ISO timestamp when modified via the Admin Dashboard. */
  updatedAt: string;
}

export const HERO_MEDIA_STORAGE_KEY = 'vantage_admin_hero_media_v1';

export const DEFAULT_HERO_FRAMES: readonly string[] = [
  '/src/assets/images/hero_gym_architecture_1798019250111.jpg',
  '/src/assets/images/hero_gym_athlete_1798019249840.jpg',
];

export const DEFAULT_HERO_MEDIA_CONFIG: HeroMediaConfig = {
  videoUrl: '',
  sourceLabel: 'Built-in AI Motion Reel (2 Keyframes)',
  scrimOpacity: 0.62,
  autoPlay: true,
  loop: true,
  muted: true,
  updatedAt: '2026-12-23T00:00:00.000Z',
};

export function loadHeroMediaConfig(): HeroMediaConfig {
  if (typeof window === 'undefined') {
    return DEFAULT_HERO_MEDIA_CONFIG;
  }
  try {
    const raw = window.localStorage.getItem(HERO_MEDIA_STORAGE_KEY);
    if (!raw) return DEFAULT_HERO_MEDIA_CONFIG;
    const parsed = JSON.parse(raw) as Partial<HeroMediaConfig>;
    return {
      videoUrl: typeof parsed.videoUrl === 'string' ? parsed.videoUrl : '',
      sourceLabel:
        typeof parsed.sourceLabel === 'string' && parsed.sourceLabel.trim()
          ? parsed.sourceLabel
          : DEFAULT_HERO_MEDIA_CONFIG.sourceLabel,
      scrimOpacity:
        typeof parsed.scrimOpacity === 'number'
          ? Math.min(0.85, Math.max(0.35, parsed.scrimOpacity))
          : DEFAULT_HERO_MEDIA_CONFIG.scrimOpacity,
      autoPlay: parsed.autoPlay !== false,
      loop: parsed.loop !== false,
      muted: parsed.muted !== false,
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : DEFAULT_HERO_MEDIA_CONFIG.updatedAt,
    };
  } catch {
    return DEFAULT_HERO_MEDIA_CONFIG;
  }
}

export function saveHeroMediaConfig(config: HeroMediaConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HERO_MEDIA_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors in restricted preview sessions
  }
}
