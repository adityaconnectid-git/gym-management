import { useEffect, useState, type ChangeEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { User } from 'firebase/auth';
import {
  Activity,
  CloudUpload,
  DatabaseBackup,
  Download,
  Globe,
  LayoutDashboard,
  LayoutGrid,
  Loader2,
  Mail,
  Navigation,
  Palette,
  PanelBottom,
  Plug,
  RotateCcw,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Type,
  Upload,
  Video,
  X,
} from 'lucide-react';
import {
  DEFAULT_SITE_CONFIG,
  mergeSiteConfig,
  type LogoVariant,
  type NavbarStyleMode,
  type SiteConfig,
} from '@/src/config/siteConfig';
import { useSiteConfig } from '@/src/context/SiteConfigContext';
import {
  BOOTSTRAP_DEVELOPER_EMAIL,
  saveDeveloperBrand,
  saveDeveloperSiteConfig,
} from '@/src/services/firestoreService';
import {
  FUTURE_INTEGRATIONS,
  PAYMENT_GATEWAY_ENABLED,
  PAYMENT_UNAVAILABLE_MESSAGE,
} from '@/src/services/futureIntegrations';
import { BrandLogo } from '@/src/components/ui/BrandLogo';

interface DeveloperPanelProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  userRole: string;
}

type DevSectionId =
  | 'branding'
  | 'theme'
  | 'typography'
  | 'hero'
  | 'navigation'
  | 'footer'
  | 'dashboard'
  | 'widgets'
  | 'animations'
  | 'loader'
  | 'seo'
  | 'contact'
  | 'social'
  | 'system'
  | 'backup'
  | 'integrations';

const DEV_SECTIONS: ReadonlyArray<{
  id: DevSectionId;
  label: string;
  icon: typeof Sparkles;
}> = [
  { id: 'branding', label: 'Branding', icon: Sparkles },
  { id: 'theme', label: 'Theme', icon: Palette },
  { id: 'typography', label: 'Typography', icon: Type },
  { id: 'hero', label: 'Hero', icon: Video },
  { id: 'navigation', label: 'Navigation', icon: Navigation },
  { id: 'footer', label: 'Footer', icon: PanelBottom },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'widgets', label: 'Widgets', icon: LayoutGrid },
  { id: 'animations', label: 'Animations', icon: Activity },
  { id: 'loader', label: 'Loader', icon: Loader2 },
  { id: 'seo', label: 'SEO', icon: Globe },
  { id: 'contact', label: 'Contact', icon: Mail },
  { id: 'social', label: 'Social Links', icon: Share2 },
  { id: 'system', label: 'System Settings', icon: Settings },
  { id: 'backup', label: 'Backup & Restore', icon: DatabaseBackup },
  { id: 'integrations', label: 'Future Integrations', icon: Plug },
];

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl text-sm bg-black/45 border border-white/15 text-white placeholder:text-[#71717A] focus:border-[#F97316] outline-none transition-colors';

const selectCls =
  'w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#09090B] border border-white/15 text-white focus:border-[#F97316] outline-none transition-colors';

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: string }) {
  return (
    <label htmlFor={htmlFor} className="block text-xs font-medium text-[#D4D4D8] mb-1.5">
      {children}
    </label>
  );
}

function ToggleRow({
  id,
  label,
  description,
  checked,
  onToggle,
}: {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
      <div>
        <label htmlFor={id} className="text-xs font-semibold text-white cursor-pointer">
          {label}
        </label>
        {description && <p className="text-[11px] text-[#A1A1AA] mt-0.5">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors shrink-0 ${
          checked
            ? 'bg-[#EA580C] text-white'
            : 'bg-[#18181B] text-[#A1A1AA] border border-white/15 hover:text-white'
        }`}
      >
        {checked ? 'Enabled' : 'Off'}
      </button>
    </div>
  );
}

export default function DeveloperPanel({ open, onClose, user, userRole }: DeveloperPanelProps) {
  const { config, patchConfig, updateConfig, resetConfig } = useSiteConfig();
  const [activeSection, setActiveSection] = useState<DevSectionId>('branding');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const isAuthorized = Boolean(
    user &&
      (userRole === 'developer' ||
        (user.emailVerified && user.email?.toLowerCase() === BOOTSTRAP_DEVELOPER_EMAIL))
  );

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

  const handleSaveCloud = async () => {
    if (!user || !isAuthorized) return;
    setSaving(true);
    setFeedback(null);
    try {
      await Promise.all([
        saveDeveloperSiteConfig(user.uid, config),
        saveDeveloperBrand(user.uid, {
          gymName: config.branding.gymName || DEFAULT_SITE_CONFIG.branding.gymName,
          fullName: config.branding.fullName || DEFAULT_SITE_CONFIG.branding.fullName,
          logoVariant: config.branding.logoVariant,
          cityLabel: config.branding.cityLabel,
        }),
      ]);
      setFeedback({
        kind: 'ok',
        text: 'All Developer settings published live to Firestore.',
      });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to publish settings to Firestore. Verify Developer access.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    try {
      const blob = new Blob([JSON.stringify(config, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vantage-site-config-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setFeedback({ kind: 'ok', text: 'Configuration backup downloaded as JSON.' });
    } catch {
      setFeedback({ kind: 'err', text: 'Failed to export backup JSON.' });
    }
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as Partial<SiteConfig>;
        const merged = mergeSiteConfig(parsed);
        updateConfig(merged);
        setFeedback({
          kind: 'ok',
          text: 'Backup restored locally. Click Save to Cloud to publish.',
        });
      } catch {
        setFeedback({ kind: 'err', text: 'Invalid JSON backup file.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDefaults = () => {
    resetConfig();
    setFeedback({
      kind: 'ok',
      text: 'Restored default configuration locally. Click Save to Cloud to publish.',
    });
  };

  if (!isAuthorized) {
    return null;
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] bg-black/82 backdrop-blur-md flex items-center justify-center p-2 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Developer Control Panel"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl h-[92vh] rounded-2xl bg-[#09090B]/96 backdrop-blur-2xl border border-[#F97316]/35 shadow-[0_32px_90px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl inline-flex items-center justify-center bg-[#EA580C]/20 border border-[#F97316]/40 text-[#F97316]">
                  <ShieldCheck className="w-4.5 h-4.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-[#F97316] tracking-[0.08em]">
                    Super Developer Console · {user?.email}
                  </p>
                  <h2
                    className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-none mt-0.5"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Developer Control Panel
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveCloud}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold btn-orange-glow disabled:opacity-60"
                >
                  <CloudUpload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save to Cloud'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Developer Control Panel"
                  className="w-9 h-9 rounded-xl inline-flex items-center justify-center border border-white/15 text-[#A1A1AA] hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 flex flex-col md:flex-row">
              {/* Sidebar */}
              <nav
                aria-label="Developer settings sections"
                className="md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-white/10 overflow-x-auto md:overflow-y-auto p-3 flex md:flex-col gap-1 bg-white/[0.015]"
              >
                {DEV_SECTIONS.map((sec) => {
                  const Icon = sec.icon;
                  const active = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        setActiveSection(sec.id);
                        setFeedback(null);
                      }}
                      className={`inline-flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
                        active
                          ? 'bg-[#EA580C]/20 text-white border border-[#F97316]/45'
                          : 'text-[#A1A1AA] hover:text-white hover:bg-white/[0.05] border border-transparent'
                      }`}
                    >
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#F97316]' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{sec.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Editor Pane */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
                {feedback && (
                  <p
                    role="status"
                    className={`text-xs font-medium rounded-xl px-4 py-2.5 border ${
                      feedback.kind === 'ok'
                        ? 'text-[#F97316] bg-[#EA580C]/10 border-[#F97316]/35'
                        : 'text-red-300 bg-red-500/10 border-red-400/35'
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}

                {activeSection === 'branding' && (
                  <div className="space-y-5 max-w-2xl">
                    <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-[11px] text-[#71717A] mb-1.5">Live Brand Preview</p>
                        <BrandLogo tone="light" size="lg" />
                      </div>
                      <span className="text-[11px] text-[#F97316]">Developer Exclusive</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <FieldLabel htmlFor="dev-gym-name">Gym Wordmark Name</FieldLabel>
                        <input
                          id="dev-gym-name"
                          type="text"
                          value={config.branding.gymName}
                          onChange={(e) =>
                            patchConfig((p) => ({
                              ...p,
                              branding: { ...p.branding, gymName: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <FieldLabel htmlFor="dev-full-name">Full Club Name</FieldLabel>
                        <input
                          id="dev-full-name"
                          type="text"
                          value={config.branding.fullName}
                          onChange={(e) =>
                            patchConfig((p) => ({
                              ...p,
                              branding: { ...p.branding, fullName: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <FieldLabel htmlFor="dev-website-name">Website Name</FieldLabel>
                        <input
                          id="dev-website-name"
                          type="text"
                          value={config.branding.websiteName}
                          onChange={(e) =>
                            patchConfig((p) => ({
                              ...p,
                              branding: { ...p.branding, websiteName: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <FieldLabel htmlFor="dev-city-label">Location / City Label</FieldLabel>
                        <input
                          id="dev-city-label"
                          type="text"
                          value={config.branding.cityLabel}
                          onChange={(e) =>
                            patchConfig((p) => ({
                              ...p,
                              branding: { ...p.branding, cityLabel: e.target.value },
                            }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <FieldLabel htmlFor="dev-logo-variant">Logo Mark Variant</FieldLabel>
                        <select
                          id="dev-logo-variant"
                          value={config.branding.logoVariant}
                          onChange={(e) =>
                            patchConfig((p) => ({
                              ...p,
                              branding: {
                                ...p.branding,
                                logoVariant: e.target.value as LogoVariant,
                              },
                            }))
                          }
                          className={selectCls}
                        >
                          <option value="vantage-chevron">Chevron Mark</option>
                          <option value="vantage-monolith">Monolith Mark</option>
                          <option value="vantage-pulse">Pulse Mark</option>
                        </select>
                      </div>
                      <div>
                        <FieldLabel htmlFor="dev-favicon-url">Favicon URL</FieldLabel>
                        <input
                          id="dev-favicon-url"
                          type="url"
                          value={config.branding.faviconUrl}
                          onChange={(e) =>
                            patchConfig((p) => ({
                              ...p,
                              branding: { ...p.branding, faviconUrl: e.target.value },
                            }))
                          }
                          placeholder="https://example.com/favicon.png"
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeSection === 'theme' && (
                  <div className="space-y-4 max-w-2xl">
                    <p className="text-xs text-[#A1A1AA]">
                      Changes apply instantaneously across the entire site via live CSS theme variables.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {(
                        [
                          { key: 'primaryColor', label: 'Primary Color' },
                          { key: 'accentColor', label: 'Accent Color' },
                          { key: 'secondaryColor', label: 'Secondary Surface Color' },
                          { key: 'backgroundColor', label: 'Background Color' },
                        ] as const
                      ).map(({ key, label }) => (
                        <div
                          key={key}
                          className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2"
                        >
                          <FieldLabel htmlFor={`theme-${key}`}>{label}</FieldLabel>
                          <div className="flex items-center gap-3">
                            <input
                              id={`theme-${key}`}
                              type="color"
                              value={config.theme[key]}
                              onChange={(e) =>
                                patchConfig((p) => ({
                                  ...p,
                                  theme: { ...p.theme, [key]: e.target.value },
                                }))
                              }
                              className="w-10 h-10 rounded-lg border border-white/20 bg-transparent cursor-pointer"
                            />
                            <input
                              type="text"
                              aria-label={`${label} hex value`}
                              value={config.theme[key]}
                              onChange={(e) =>
                                patchConfig((p) => ({
                                  ...p,
                                  theme: { ...p.theme, [key]: e.target.value },
                                }))
                              }
                              className={`${inputCls} tabular-nums font-mono`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeSection === 'typography' && (
                  <div className="space-y-5 max-w-2xl">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <FieldLabel htmlFor="typo-display">Display Font</FieldLabel>
                        <select
                          id="typo-display"
                          value={config.typography.displayFont}
                          onChange={(e) =>
                            patchConfig((p) => ({
                              ...p,
                              typography: {
                                ...p.typography,
                                displayFont: e.target.value as SiteConfig['typography']['displayFont'],
                              },
                            }))
                          }
                          className={selectCls}
                        >
                          <option value="Barlow Condensed">Barlow Condensed</option>
                          <option value="Oswald">Oswald</option>
                          <option value="Archivo">Archivo</option>
                          <option value="DM Sans">DM Sans</option>
                        </select>
                      </div>
                      <div>
                        <FieldLabel htmlFor="typo-body">Body Font</FieldLabel>
                        <select
                          id="typo-body"
                          value={config.typography.bodyFont}
                          onChange={(e) =>
                            patchConfig((p) => ({
                              ...p,
                              typography: {
                                ...p.typography,
                                bodyFont: e.target.value as SiteConfig['typography']['bodyFont'],
                              },
                            }))
                          }
                          className={selectCls}
                        >
                          <option value="DM Sans">DM Sans</option>
                          <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                          <option value="Manrope">Manrope</option>
                        </select>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                      <div className="flex justify-between text-xs">
                        <label htmlFor="typo-base-size" className="text-[#D4D4D8] font-medium">
                          Base Font Size
                        </label>
                        <span className="text-white tabular-nums">
                          {config.typography.baseFontSizePx}px
                        </span>
                      </div>
                      <input
                        id="typo-base-size"
                        type="range"
                        min={14}
                        max={18}
                        step={1}
                        value={config.typography.baseFontSizePx}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            typography: { ...p.typography, baseFontSizePx: Number(e.target.value) },
                          }))
                        }
                        className="vantage-slider w-full bg-white/20 h-[2px]"
                      />
                    </div>
                  </div>
                )}

                {activeSection === 'hero' && (
                  <div className="space-y-4 max-w-2xl">
                    <div>
                      <FieldLabel htmlFor="dev-hero-video">Hero Background Video URL (MP4/WebM)</FieldLabel>
                      <input
                        id="dev-hero-video"
                        type="url"
                        value={config.hero.videoUrl}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            hero: { ...p.hero, videoUrl: e.target.value },
                          }))
                        }
                        placeholder="https://cdn.example.com/gym-hero.mp4"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="dev-hero-bg">Hero Fallback Background Image URL</FieldLabel>
                      <input
                        id="dev-hero-bg"
                        type="url"
                        value={config.hero.backgroundImage}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            hero: { ...p.hero, backgroundImage: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="dev-hero-heading">Hero Heading</FieldLabel>
                      <input
                        id="dev-hero-heading"
                        type="text"
                        value={config.hero.heading}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            hero: { ...p.hero, heading: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="dev-hero-desc">Hero Description</FieldLabel>
                      <textarea
                        id="dev-hero-desc"
                        rows={3}
                        value={config.hero.description}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            hero: { ...p.hero, description: e.target.value },
                          }))
                        }
                        className={`${inputCls} resize-none`}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="dev-hero-offer">Hero Offer Banner (Optional)</FieldLabel>
                      <input
                        id="dev-hero-offer"
                        type="text"
                        value={config.hero.offerBanner}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            hero: { ...p.hero, offerBanner: e.target.value },
                          }))
                        }
                        placeholder="Founders Cohort Open · Zero Initiation Fee"
                        className={inputCls}
                      />
                    </div>
                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                      <div className="flex justify-between text-xs">
                        <label htmlFor="dev-hero-scrim" className="text-[#D4D4D8] font-medium">
                          Overlay Scrim Opacity
                        </label>
                        <span className="text-white tabular-nums">
                          {Math.round(config.hero.scrimOpacity * 100)}%
                        </span>
                      </div>
                      <input
                        id="dev-hero-scrim"
                        type="range"
                        min={0.35}
                        max={0.85}
                        step={0.01}
                        value={config.hero.scrimOpacity}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            hero: { ...p.hero, scrimOpacity: Number(e.target.value) },
                          }))
                        }
                        className="vantage-slider w-full bg-white/20 h-[2px]"
                      />
                    </div>
                    <ToggleRow
                      id="dev-hero-autoplay"
                      label="Autoplay Hero Media"
                      description="Keeps video playback ready and synchronized with scroll progress."
                      checked={config.hero.autoPlay}
                      onToggle={() =>
                        patchConfig((p) => ({
                          ...p,
                          hero: { ...p.hero, autoPlay: !p.hero.autoPlay },
                        }))
                      }
                    />
                  </div>
                )}

                {activeSection === 'navigation' && (
                  <div className="space-y-4 max-w-2xl">
                    <div>
                      <FieldLabel htmlFor="dev-nav-style">Navbar Glass Style</FieldLabel>
                      <select
                        id="dev-nav-style"
                        value={config.navigation.style}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            navigation: {
                              ...p.navigation,
                              style: e.target.value as NavbarStyleMode,
                            },
                          }))
                        }
                        className={selectCls}
                      >
                        <option value="clear-glass">Clear Water Glass (Default)</option>
                        <option value="deep-glass">Deep Smoked Glass</option>
                        <option value="solid">Solid Obsidian</option>
                      </select>
                    </div>
                    <div>
                      <FieldLabel htmlFor="dev-nav-cta">Primary Action Button Label</FieldLabel>
                      <input
                        id="dev-nav-cta"
                        type="text"
                        value={config.navigation.ctaLabel}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            navigation: { ...p.navigation, ctaLabel: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                )}

                {activeSection === 'footer' && (
                  <div className="space-y-4 max-w-2xl">
                    <div>
                      <FieldLabel htmlFor="dev-footer-tagline">Footer Tagline</FieldLabel>
                      <textarea
                        id="dev-footer-tagline"
                        rows={2}
                        value={config.footer.tagline}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            footer: { ...p.footer, tagline: e.target.value },
                          }))
                        }
                        className={`${inputCls} resize-none`}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="dev-footer-legal">Legal Copyright Line</FieldLabel>
                      <input
                        id="dev-footer-legal"
                        type="text"
                        value={config.footer.legalText}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            footer: { ...p.footer, legalText: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                )}

                {activeSection === 'dashboard' && (
                  <div className="space-y-4 max-w-2xl">
                    <div>
                      <FieldLabel htmlFor="dev-dash-layout">Portal Drawer Width</FieldLabel>
                      <select
                        id="dev-dash-layout"
                        value={config.dashboard.layout}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            dashboard: {
                              ...p.dashboard,
                              layout: e.target.value as SiteConfig['dashboard']['layout'],
                            },
                          }))
                        }
                        className={selectCls}
                      >
                        <option value="drawer-right">Standard Right Drawer</option>
                        <option value="drawer-wide">Wide Workspace Drawer</option>
                      </select>
                    </div>
                    <ToggleRow
                      id="dev-dash-metrics"
                      label="Show Portal Summary Metrics"
                      description="Display quick KPI and check-in summary cards inside Member Portal."
                      checked={config.dashboard.showSidebarMetrics}
                      onToggle={() =>
                        patchConfig((p) => ({
                          ...p,
                          dashboard: {
                            ...p.dashboard,
                            showSidebarMetrics: !p.dashboard.showSidebarMetrics,
                          },
                        }))
                      }
                    />
                  </div>
                )}

                {activeSection === 'widgets' && (
                  <div className="space-y-3 max-w-2xl">
                    <ToggleRow
                      id="w-gallery"
                      label="Gallery Section"
                      checked={config.widgets.showGallery}
                      onToggle={() =>
                        patchConfig((p) => ({
                          ...p,
                          widgets: { ...p.widgets, showGallery: !p.widgets.showGallery },
                        }))
                      }
                    />
                    <ToggleRow
                      id="w-testimonials"
                      label="Testimonials Section"
                      checked={config.widgets.showTestimonials}
                      onToggle={() =>
                        patchConfig((p) => ({
                          ...p,
                          widgets: {
                            ...p.widgets,
                            showTestimonials: !p.widgets.showTestimonials,
                          },
                        }))
                      }
                    />
                    <ToggleRow
                      id="w-bmi"
                      label="BMI Calculator Widget"
                      checked={config.widgets.showBmiCalculator}
                      onToggle={() =>
                        patchConfig((p) => ({
                          ...p,
                          widgets: {
                            ...p.widgets,
                            showBmiCalculator: !p.widgets.showBmiCalculator,
                          },
                        }))
                      }
                    />
                    <ToggleRow
                      id="w-faq"
                      label="FAQ Accordion Section"
                      checked={config.widgets.showFaq}
                      onToggle={() =>
                        patchConfig((p) => ({
                          ...p,
                          widgets: { ...p.widgets, showFaq: !p.widgets.showFaq },
                        }))
                      }
                    />
                    <ToggleRow
                      id="w-payment"
                      label="Payment Module Visibility"
                      description="Shows the Payments panel inside the Member Portal (currently displays unavailable message)."
                      checked={config.widgets.showPaymentModule}
                      onToggle={() =>
                        patchConfig((p) => ({
                          ...p,
                          widgets: {
                            ...p.widgets,
                            showPaymentModule: !p.widgets.showPaymentModule,
                          },
                        }))
                      }
                    />
                  </div>
                )}

                {activeSection === 'animations' && (
                  <div className="space-y-4 max-w-2xl">
                    <ToggleRow
                      id="anim-enabled"
                      label="Scroll Reveal Animations"
                      description="Toggle GPU-accelerated section entrance and reverse animations."
                      checked={config.animations.enabled}
                      onToggle={() =>
                        patchConfig((p) => ({
                          ...p,
                          animations: { ...p.animations, enabled: !p.animations.enabled },
                        }))
                      }
                    />
                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                      <div className="flex justify-between text-xs">
                        <label htmlFor="anim-speed" className="text-[#D4D4D8] font-medium">
                          Reveal Speed Multiplier
                        </label>
                        <span className="text-white tabular-nums">
                          {config.animations.speedMultiplier.toFixed(2)}×
                        </span>
                      </div>
                      <input
                        id="anim-speed"
                        type="range"
                        min={0.5}
                        max={1.4}
                        step={0.05}
                        value={config.animations.speedMultiplier}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            animations: {
                              ...p.animations,
                              speedMultiplier: Number(e.target.value),
                            },
                          }))
                        }
                        className="vantage-slider w-full bg-white/20 h-[2px]"
                      />
                    </div>
                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                      <div className="flex justify-between text-xs">
                        <label htmlFor="anim-damping" className="text-[#D4D4D8] font-medium">
                          Hero Scroll Scrub Responsiveness
                        </label>
                        <span className="text-white tabular-nums">
                          {config.animations.scrollScrubDamping.toFixed(2)}
                        </span>
                      </div>
                      <input
                        id="anim-damping"
                        type="range"
                        min={0.08}
                        max={0.28}
                        step={0.01}
                        value={config.animations.scrollScrubDamping}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            animations: {
                              ...p.animations,
                              scrollScrubDamping: Number(e.target.value),
                            },
                          }))
                        }
                        className="vantage-slider w-full bg-white/20 h-[2px]"
                      />
                    </div>
                  </div>
                )}

                {activeSection === 'loader' && (
                  <div className="space-y-4 max-w-2xl">
                    <ToggleRow
                      id="loader-enabled"
                      label="Enable Initial Splash Loader"
                      description="Off by default for fastest Core Web Vitals and LCP."
                      checked={config.loader.enabled}
                      onToggle={() =>
                        patchConfig((p) => ({
                          ...p,
                          loader: { ...p.loader, enabled: !p.loader.enabled },
                        }))
                      }
                    />
                    <div>
                      <FieldLabel htmlFor="loader-label">Loader Caption</FieldLabel>
                      <input
                        id="loader-label"
                        type="text"
                        value={config.loader.label}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            loader: { ...p.loader, label: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                )}

                {activeSection === 'seo' && (
                  <div className="space-y-4 max-w-2xl">
                    <div>
                      <FieldLabel htmlFor="seo-title">Website Title</FieldLabel>
                      <input
                        id="seo-title"
                        type="text"
                        value={config.seo.title}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            seo: { ...p.seo, title: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="seo-desc">Meta Description</FieldLabel>
                      <textarea
                        id="seo-desc"
                        rows={2}
                        value={config.seo.description}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            seo: { ...p.seo, description: e.target.value },
                          }))
                        }
                        className={`${inputCls} resize-none`}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="seo-og-title">Open Graph Title</FieldLabel>
                      <input
                        id="seo-og-title"
                        type="text"
                        value={config.seo.ogTitle}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            seo: { ...p.seo, ogTitle: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="seo-og-desc">Open Graph Description</FieldLabel>
                      <textarea
                        id="seo-og-desc"
                        rows={2}
                        value={config.seo.ogDescription}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            seo: { ...p.seo, ogDescription: e.target.value },
                          }))
                        }
                        className={`${inputCls} resize-none`}
                      />
                    </div>
                  </div>
                )}

                {activeSection === 'contact' && (
                  <div className="space-y-4 max-w-2xl">
                    <div>
                      <FieldLabel htmlFor="contact-addr">Club Address</FieldLabel>
                      <input
                        id="contact-addr"
                        type="text"
                        value={config.contact.address}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            contact: { ...p.contact, address: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="contact-ph">Concierge Phone</FieldLabel>
                      <input
                        id="contact-ph"
                        type="text"
                        value={config.contact.phone}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            contact: { ...p.contact, phone: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="contact-em">Concierge Email</FieldLabel>
                      <input
                        id="contact-em"
                        type="email"
                        value={config.contact.email}
                        onChange={(e) =>
                          patchConfig((p) => ({
                            ...p,
                            contact: { ...p.contact, email: e.target.value },
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                )}

                {activeSection === 'social' && (
                  <div className="space-y-4 max-w-2xl">
                    {(
                      [
                        { key: 'instagram', label: 'Instagram URL' },
                        { key: 'youtube', label: 'YouTube URL' },
                        { key: 'twitter', label: 'Twitter / X URL' },
                        { key: 'linkedin', label: 'LinkedIn URL' },
                      ] as const
                    ).map(({ key, label }) => (
                      <div key={key}>
                        <FieldLabel htmlFor={`social-${key}`}>{label}</FieldLabel>
                        <input
                          id={`social-${key}`}
                          type="url"
                          value={config.social[key]}
                          onChange={(e) =>
                            patchConfig((p) => ({
                              ...p,
                              social: { ...p.social, [key]: e.target.value },
                            }))
                          }
                          placeholder={`https://${key}.com/...`}
                          className={inputCls}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {activeSection === 'system' && (
                  <div className="space-y-4 max-w-2xl">
                    <p className="text-xs text-[#A1A1AA]">
                      Read-only runtime status. Secrets and environment variables remain strictly
                      server-side and are never entered in the browser UI.
                    </p>
                    <div className="rounded-xl bg-white/[0.03] border border-white/10 divide-y divide-white/8 text-xs">
                      <div className="px-4 py-3 flex items-center justify-between gap-4">
                        <span className="text-[#D4D4D8]">Permanent Developer Email</span>
                        <span className="text-[#F97316] font-mono">{BOOTSTRAP_DEVELOPER_EMAIL}</span>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between gap-4">
                        <span className="text-[#D4D4D8]">Firebase Auth &amp; Firestore</span>
                        <span className="text-white">Connected</span>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between gap-4">
                        <span className="text-[#D4D4D8]">Payment Gateway (Razorpay)</span>
                        <span className="text-[#A1A1AA]">
                          {PAYMENT_GATEWAY_ENABLED ? 'Active' : 'Disabled (no keys required)'}
                        </span>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between gap-4">
                        <span className="text-[#D4D4D8]">Server AI Integration</span>
                        <span className="text-[#A1A1AA]">Server-side ready</span>
                      </div>
                      <div className="px-4 py-3 flex items-center justify-between gap-4">
                        <span className="text-[#D4D4D8]">Last Updated</span>
                        <span className="text-white tabular-nums">
                          {new Date(config.updatedAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeSection === 'backup' && (
                  <div className="space-y-4 max-w-2xl">
                    <p className="text-xs text-[#A1A1AA]">
                      Export your complete 16-section configuration as JSON, restore a saved
                      snapshot, or reset back to factory defaults.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={handleExportJson}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold btn-orange-glow"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Export JSON Backup</span>
                      </button>

                      <label
                        htmlFor="dev-import-json"
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold btn-glass cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
                        <span>Import JSON Backup</span>
                      </label>
                      <input
                        id="dev-import-json"
                        type="file"
                        accept="application/json,.json"
                        onChange={handleImportJson}
                        className="hidden"
                      />

                      <button
                        type="button"
                        onClick={handleResetDefaults}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/[0.05] border border-white/15 text-[#D4D4D8] hover:text-white transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reset to Defaults</span>
                      </button>
                    </div>
                  </div>
                )}

                {activeSection === 'integrations' && (
                  <div className="space-y-3 max-w-2xl">
                    <div className="p-4 rounded-xl bg-white/[0.03] border border-[#F97316]/30 text-xs text-[#E4E4E7]">
                      {PAYMENT_UNAVAILABLE_MESSAGE} Future payment and AI adapters remain cleanly
                      decoupled so they can be activated later without refactoring the app.
                    </div>
                    {FUTURE_INTEGRATIONS.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-start justify-between gap-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-white">{item.name}</p>
                          <p className="text-xs text-[#A1A1AA] mt-0.5">{item.summary}</p>
                        </div>
                        <span className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/12 text-[#D4D4D8] shrink-0">
                          {item.status === 'disabled' ? 'Disabled' : 'Ready'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
