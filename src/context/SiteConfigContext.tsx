import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_SITE_CONFIG,
  loadLocalSiteConfig,
  saveLocalSiteConfig,
  type SiteConfig,
} from '@/src/config/siteConfig';

interface SiteConfigContextValue {
  config: SiteConfig;
  updateConfig: (next: SiteConfig) => void;
  patchConfig: (updater: (prev: SiteConfig) => SiteConfig) => void;
  resetConfig: () => void;
}

const SiteConfigContext = createContext<SiteConfigContextValue | null>(null);

function setMetaContent(selector: string, content: string) {
  if (!content) return;
  const el = document.querySelector(selector);
  if (el) el.setAttribute('content', content);
}

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig>(() => loadLocalSiteConfig());

  // Apply live theme, typography, favicon, and SEO tags instantaneously
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-blaze', config.theme.primaryColor);
    root.style.setProperty('--color-blaze-bright', config.theme.accentColor);
    root.style.setProperty('--color-charcoal', config.theme.secondaryColor);
    root.style.setProperty('--color-obsidian', config.theme.backgroundColor);
    root.style.setProperty('--font-display', `"${config.typography.displayFont}", sans-serif`);
    root.style.setProperty('--font-sans', `"${config.typography.bodyFont}", sans-serif`);
    root.style.fontSize = `${Math.min(18, Math.max(14, config.typography.baseFontSizePx))}px`;
    document.body.style.backgroundColor = config.theme.backgroundColor;

    // Dynamically load Google Fonts if Developer selects alternate display/body fonts
    const families = Array.from(
      new Set([config.typography.displayFont, config.typography.bodyFont])
    )
      .map((f) => `family=${encodeURIComponent(f)}:wght@400;500;600;700`)
      .join('&');
    if (families) {
      let fontLink = document.getElementById('vantage-dynamic-fonts') as HTMLLinkElement | null;
      if (!fontLink) {
        fontLink = document.createElement('link');
        fontLink.id = 'vantage-dynamic-fonts';
        fontLink.rel = 'stylesheet';
        document.head.appendChild(fontLink);
      }
      const nextHref = `https://fonts.googleapis.com/css2?${families}&display=swap`;
      if (fontLink.href !== nextHref) {
        fontLink.href = nextHref;
      }
    }

    // Sync document SEO & Open Graph tags live
    if (config.seo.title) document.title = config.seo.title;
    setMetaContent('meta[name="description"]', config.seo.description);
    setMetaContent('meta[property="og:title"]', config.seo.ogTitle || config.seo.title);
    setMetaContent(
      'meta[property="og:description"]',
      config.seo.ogDescription || config.seo.description
    );

    // Sync dynamic favicon if configured by Developer
    if (config.branding.faviconUrl.trim()) {
      let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = config.branding.faviconUrl.trim();
    }
  }, [config]);

  const updateConfig = useCallback((next: SiteConfig) => {
    const stamped = { ...next, updatedAt: new Date().toISOString() };
    setConfig(stamped);
    saveLocalSiteConfig(stamped);
  }, []);

  const patchConfig = useCallback((updater: (prev: SiteConfig) => SiteConfig) => {
    setConfig((prev) => {
      const next = { ...updater(prev), updatedAt: new Date().toISOString() };
      saveLocalSiteConfig(next);
      return next;
    });
  }, []);

  const resetConfig = useCallback(() => {
    const fresh = { ...DEFAULT_SITE_CONFIG, updatedAt: new Date().toISOString() };
    setConfig(fresh);
    saveLocalSiteConfig(fresh);
  }, []);

  const value = useMemo(
    () => ({ config, updateConfig, patchConfig, resetConfig }),
    [config, updateConfig, patchConfig, resetConfig]
  );

  return <SiteConfigContext.Provider value={value}>{children}</SiteConfigContext.Provider>;
}

export function useSiteConfig(): SiteConfigContextValue {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    throw new Error('useSiteConfig must be used inside SiteConfigProvider');
  }
  return ctx;
}
