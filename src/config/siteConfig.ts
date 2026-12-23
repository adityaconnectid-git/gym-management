import { LOCKED_BRAND_CONFIG } from '@/src/config/brand';
import { DEFAULT_HERO_FRAMES } from '@/src/config/heroMedia';

export type LogoVariant = 'vantage-chevron' | 'vantage-monolith' | 'vantage-pulse';
export type NavbarStyleMode = 'clear-glass' | 'deep-glass' | 'solid';

export interface SiteConfig {
  branding: {
    gymName: string;
    fullName: string;
    websiteName: string;
    logoVariant: LogoVariant;
    faviconUrl: string;
    cityLabel: string;
  };
  theme: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
  };
  typography: {
    displayFont: 'Barlow Condensed' | 'Oswald' | 'Archivo' | 'DM Sans';
    bodyFont: 'DM Sans' | 'Plus Jakarta Sans' | 'Manrope';
    baseFontSizePx: number;
  };
  hero: {
    videoUrl: string;
    backgroundImage: string;
    heading: string;
    description: string;
    offerBanner: string;
    scrimOpacity: number;
    autoPlay: boolean;
  };
  navigation: {
    style: NavbarStyleMode;
    ctaLabel: string;
  };
  footer: {
    tagline: string;
    legalText: string;
  };
  dashboard: {
    layout: 'drawer-right' | 'drawer-wide';
    showSidebarMetrics: boolean;
  };
  widgets: {
    showBmiCalculator: boolean;
    showTestimonials: boolean;
    showGallery: boolean;
    showFaq: boolean;
    showPaymentModule: boolean;
  };
  animations: {
    enabled: boolean;
    speedMultiplier: number; // 0.6 fast, 1 normal, 1.3 cinematic
    scrollScrubDamping: number; // 0.08 - 0.25
  };
  loader: {
    enabled: boolean;
    label: string;
  };
  seo: {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
  };
  contact: {
    address: string;
    phone: string;
    email: string;
  };
  social: {
    instagram: string;
    youtube: string;
    twitter: string;
    linkedin: string;
  };
  updatedAt: string;
}

export const SITE_CONFIG_STORAGE_KEY = 'vantage_developer_site_config_v1';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  branding: {
    gymName: LOCKED_BRAND_CONFIG.wordmark,
    fullName: LOCKED_BRAND_CONFIG.fullName,
    websiteName: LOCKED_BRAND_CONFIG.fullName,
    logoVariant: 'vantage-chevron',
    faviconUrl: '',
    cityLabel: LOCKED_BRAND_CONFIG.cityLabel,
  },
  theme: {
    primaryColor: '#EA580C',
    secondaryColor: '#111113',
    accentColor: '#F97316',
    backgroundColor: '#09090B',
  },
  typography: {
    displayFont: 'Barlow Condensed',
    bodyFont: 'DM Sans',
    baseFontSizePx: 16,
  },
  hero: {
    videoUrl: '',
    backgroundImage: DEFAULT_HERO_FRAMES[0],
    heading: 'Built for strength. Engineered for longevity.',
    description:
      'Four floors of calibrated barbell racks, conditioning turf, basalt cold plunges, and data-backed coaching designed for members who treat training as a discipline.',
    offerBanner: '',
    scrimOpacity: 0.62,
    autoPlay: true,
  },
  navigation: {
    style: 'clear-glass',
    ctaLabel: 'Book a Tour',
  },
  footer: {
    tagline:
      'Calibrated strength, conditioning, and contrast recovery in Chicago’s West Loop.',
    legalText: `${LOCKED_BRAND_CONFIG.legalEntity}. All rights reserved.`,
  },
  dashboard: {
    layout: 'drawer-right',
    showSidebarMetrics: true,
  },
  widgets: {
    showBmiCalculator: true,
    showTestimonials: true,
    showGallery: true,
    showFaq: true,
    showPaymentModule: true,
  },
  animations: {
    enabled: true,
    speedMultiplier: 0.85,
    scrollScrubDamping: 0.15,
  },
  loader: {
    enabled: false,
    label: 'Loading Club Experience',
  },
  seo: {
    title: 'Vantage Athletic Club – Luxury Performance Gym',
    description:
      'Train with calibrated strength floors, conditioning turf, basalt cold plunges, and role-based club management at Vantage Athletic Club.',
    ogTitle: 'Vantage Athletic Club – Luxury Performance Gym',
    ogDescription:
      'Luxury performance gym featuring calibrated strength floors, conditioning arenas, thermal recovery, and private coaching.',
  },
  contact: {
    address: LOCKED_BRAND_CONFIG.address,
    phone: LOCKED_BRAND_CONFIG.phone,
    email: LOCKED_BRAND_CONFIG.email,
  },
  social: {
    instagram: '',
    youtube: '',
    twitter: '',
    linkedin: '',
  },
  updatedAt: '2026-12-23T00:00:00.000Z',
};

export function mergeSiteConfig(partial?: Partial<SiteConfig> | null): SiteConfig {
  if (!partial) return DEFAULT_SITE_CONFIG;
  return {
    branding: { ...DEFAULT_SITE_CONFIG.branding, ...(partial.branding ?? {}) },
    theme: { ...DEFAULT_SITE_CONFIG.theme, ...(partial.theme ?? {}) },
    typography: { ...DEFAULT_SITE_CONFIG.typography, ...(partial.typography ?? {}) },
    hero: { ...DEFAULT_SITE_CONFIG.hero, ...(partial.hero ?? {}) },
    navigation: { ...DEFAULT_SITE_CONFIG.navigation, ...(partial.navigation ?? {}) },
    footer: { ...DEFAULT_SITE_CONFIG.footer, ...(partial.footer ?? {}) },
    dashboard: { ...DEFAULT_SITE_CONFIG.dashboard, ...(partial.dashboard ?? {}) },
    widgets: { ...DEFAULT_SITE_CONFIG.widgets, ...(partial.widgets ?? {}) },
    animations: { ...DEFAULT_SITE_CONFIG.animations, ...(partial.animations ?? {}) },
    loader: { ...DEFAULT_SITE_CONFIG.loader, ...(partial.loader ?? {}) },
    seo: { ...DEFAULT_SITE_CONFIG.seo, ...(partial.seo ?? {}) },
    contact: { ...DEFAULT_SITE_CONFIG.contact, ...(partial.contact ?? {}) },
    social: { ...DEFAULT_SITE_CONFIG.social, ...(partial.social ?? {}) },
    updatedAt: typeof partial.updatedAt === 'string' ? partial.updatedAt : DEFAULT_SITE_CONFIG.updatedAt,
  };
}

export function loadLocalSiteConfig(): SiteConfig {
  if (typeof window === 'undefined') return DEFAULT_SITE_CONFIG;
  try {
    const raw = window.localStorage.getItem(SITE_CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CONFIG;
    return mergeSiteConfig(JSON.parse(raw) as Partial<SiteConfig>);
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export function saveLocalSiteConfig(config: SiteConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SITE_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}
