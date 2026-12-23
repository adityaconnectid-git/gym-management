import { useSiteConfig } from '@/src/context/SiteConfigContext';

interface BrandLogoProps {
  tone?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Renders the Gym Logo Mark and Wordmark.
 * Read-only for Admins; editable exclusively via the verified Developer Control Panel.
 */
export function BrandLogo({ tone = 'light', size = 'md' }: BrandLogoProps) {
  const { config } = useSiteConfig();

  const iconSizes = {
    sm: 'w-5 h-5',
    md: 'w-6 h-6',
    lg: 'w-7 h-7',
  };

  const textSizes = {
    sm: 'text-lg tracking-[0.16em]',
    md: 'text-xl tracking-[0.18em]',
    lg: 'text-2xl tracking-[0.2em]',
  };

  const strokeColor = tone === 'light' ? '#FFFFFF' : '#09090B';
  const variant = config.branding.logoVariant;
  const wordmark = config.branding.gymName;

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSizes[size]} shrink-0`}
        aria-hidden="true"
      >
        {variant === 'vantage-monolith' ? (
          <>
            <rect x="6" y="6" width="8" height="20" stroke={strokeColor} strokeWidth="3" />
            <path d="M18 6H26L21 26H17L18 6Z" fill="var(--color-blaze-bright, #F97316)" />
          </>
        ) : variant === 'vantage-pulse' ? (
          <>
            <path
              d="M3 16H9L13 7L18.5 25L22.5 16H29"
              stroke={strokeColor}
              strokeWidth="3"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            <circle cx="13" cy="7" r="2.2" fill="var(--color-blaze-bright, #F97316)" />
          </>
        ) : (
          <>
            <path
              d="M4 6L16 26L28 6"
              stroke={strokeColor}
              strokeWidth="3.2"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            <path
              d="M11 6L16 14.5L21 6"
              stroke="var(--color-blaze-bright, #F97316)"
              strokeWidth="3"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </>
        )}
      </svg>
      <span
        className={`font-[var(--font-display)] font-bold leading-none ${textSizes[size]} ${
          tone === 'light' ? 'text-white' : 'text-[#09090B]'
        }`}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {wordmark}
      </span>
    </span>
  );
}
