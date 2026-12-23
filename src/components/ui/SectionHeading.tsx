interface SectionHeadingProps {
  kicker: string;
  title: string;
  description?: string;
  tone?: 'dark' | 'light';
  align?: 'left' | 'center';
}

export function SectionHeading({
  kicker,
  title,
  description,
  tone = 'dark',
  align = 'left',
}: SectionHeadingProps) {
  const isLight = tone === 'light';
  const alignClass = align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';

  return (
    <div className={`flex flex-col gap-3 max-w-2xl ${alignClass}`}>
      <p
        className={`text-xs font-medium tracking-[0.14em] ${
          isLight ? 'text-[#EA580C]' : 'text-[#F97316]'
        }`}
      >
        {kicker}
      </p>
      <h2
        className={`text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.02] tracking-[-0.015em] ${
          isLight ? 'text-[#09090B]' : 'text-white'
        }`}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`text-base leading-relaxed max-w-[62ch] ${
            isLight ? 'text-[#52525B]' : 'text-[#A1A1AA]'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
