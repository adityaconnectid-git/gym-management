import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '@/src/components/ui/SectionHeading';
import { Reveal } from '@/src/components/ui/Reveal';

import { TiltCard } from '@/src/components/ui/TiltCard';

interface BmiCalculatorSectionProps {
  onRequestAssessment: (context: string) => void;
}

type UnitSystem = 'metric' | 'imperial';

interface BmiCategory {
  label: string;
  range: string;
  guidance: string;
  track: string;
}

function getBmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) {
    return {
      label: 'Underweight',
      range: 'Below 18.5',
      guidance:
        'Focus on progressive resistance training paired with a structured caloric surplus and adequate protein intake.',
      track: 'Lean Hypertrophy & Nutrition Onboarding',
    };
  }
  if (bmi < 25) {
    return {
      label: 'Healthy Range',
      range: '18.5 – 24.9',
      guidance:
        'Maintain your baseline while building relative strength, aerobic threshold, and end-range joint mobility.',
      track: 'Strength & Hybrid Conditioning Track',
    };
  }
  if (bmi < 30) {
    return {
      label: 'Overweight',
      range: '25.0 – 29.9',
      guidance:
        'Combine compound strength training three to four times weekly with Zone 2 conditioning and sustainable macro targets.',
      track: 'Body Recomposition & Metabolic Block',
    };
  }
  return {
    label: 'Elevated Range',
    range: '30.0 & Above',
    guidance:
      'Prioritize joint-friendly low-impact conditioning, guided barbell fundamentals, and a coach-supervised nutrition plan.',
    track: '1-on-1 Foundation & Recovery Assessment',
  };
}

export function BmiCalculatorSection({ onRequestAssessment }: BmiCalculatorSectionProps) {
  const [unit, setUnit] = useState<UnitSystem>('metric');

  // Metric defaults
  const [heightCm, setHeightCm] = useState(178);
  const [weightKg, setWeightKg] = useState(76);

  // Imperial height defaults (weight always in kg for India)
  const [heightFt, setHeightFt] = useState(5);
  const [heightIn, setHeightIn] = useState(8);

  const calculation = useMemo(() => {
    let meters = 1.78;
    const kg = Math.max(35, Math.min(220, weightKg));

    if (unit === 'metric') {
      meters = Math.max(1.2, Math.min(2.3, heightCm / 100));
    } else {
      const totalInches = Math.max(48, Math.min(90, heightFt * 12 + heightIn));
      meters = totalInches * 0.0254;
    }

    const bmi = kg / (meters * meters);
    const roundedBmi = Number.isFinite(bmi) ? Math.round(bmi * 10) / 10 : 0;

    const minHealthyKg = 18.5 * meters * meters;
    const maxHealthyKg = 24.9 * meters * meters;

    const minHealthy = `${minHealthyKg.toFixed(1)} kg`;
    const maxHealthy = `${maxHealthyKg.toFixed(1)} kg`;

    // Position marker along 15 - 38 BMI spectrum
    const clampedPct = Math.min(100, Math.max(0, ((roundedBmi - 15) / (38 - 15)) * 100));

    return {
      bmi: roundedBmi,
      category: getBmiCategory(roundedBmi),
      healthyRange: `${minHealthy} – ${maxHealthy}`,
      markerPct: clampedPct,
    };
  }, [unit, heightCm, weightKg, heightFt, heightIn]);

  return (
    <section
      id="bmi"
      className="relative bg-white/92 backdrop-blur-xl text-[#09090B] py-20 md:py-28 border-t border-white/40"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Heading + Controls */}
          <Reveal variant="left" className="lg:col-span-6 space-y-8">
            <SectionHeading
              kicker="Body Composition Tool"
              title="Calculate your BMI baseline."
              description="Use this quick screening metric to map your starting zone before scheduling a full diagnostic body composition scan with our coaching staff."
              tone="light"
            />

            {/* Unit Segmented Control */}
            <div
              className="inline-flex items-center p-1 rounded-xl bg-black/[0.04] border border-black/10"
              role="group"
              aria-label="Measurement unit system"
            >
              <button
                type="button"
                onClick={() => setUnit('metric')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap min-h-[36px] ${
                  unit === 'metric'
                    ? 'bg-[#09090B] text-white shadow-sm'
                    : 'text-[#52525B] hover:text-[#09090B]'
                }`}
              >
                Metric (cm / kg)
              </button>
              <button
                type="button"
                onClick={() => setUnit('imperial')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap min-h-[36px] ${
                  unit === 'imperial'
                    ? 'bg-[#09090B] text-white shadow-sm'
                    : 'text-[#52525B] hover:text-[#09090B]'
                }`}
              >
                Feet / Inches (ft / kg)
              </button>
            </div>

            {unit === 'metric' ? (
              <div className="space-y-7 pt-2">
                <div>
                  <div className="flex items-baseline justify-between mb-3">
                    <label
                      htmlFor="bmi-height-cm"
                      className="text-sm font-semibold text-[#09090B]"
                    >
                      Height
                    </label>
                    <span className="text-xl font-bold text-[#09090B] tabular-nums">
                      {heightCm} <span className="text-xs font-normal text-[#71717A]">cm</span>
                    </span>
                  </div>
                  <input
                    id="bmi-height-cm"
                    type="range"
                    min={130}
                    max={220}
                    step={1}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                    className="vantage-slider w-full bg-[#E4E4E7] h-[2px]"
                  />
                  <div className="flex justify-between text-xs text-[#71717A] mt-2 tabular-nums">
                    <span>130 cm</span>
                    <span>220 cm</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-3">
                    <label
                      htmlFor="bmi-weight-kg"
                      className="text-sm font-semibold text-[#09090B]"
                    >
                      Weight
                    </label>
                    <span className="text-xl font-bold text-[#09090B] tabular-nums">
                      {weightKg} <span className="text-xs font-normal text-[#71717A]">kg</span>
                    </span>
                  </div>
                  <input
                    id="bmi-weight-kg"
                    type="range"
                    min={38}
                    max={180}
                    step={1}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="vantage-slider w-full bg-[#E4E4E7] h-[2px]"
                  />
                  <div className="flex justify-between text-xs text-[#71717A] mt-2 tabular-nums">
                    <span>38 kg</span>
                    <span>180 kg</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6 pt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="bmi-height-ft"
                      className="block text-sm font-semibold text-[#09090B] mb-2"
                    >
                      Height (feet)
                    </label>
                    <input
                      id="bmi-height-ft"
                      type="number"
                      min={4}
                      max={7}
                      value={heightFt}
                      onChange={(e) => setHeightFt(Number(e.target.value) || 4)}
                      className="w-full px-4 py-3 text-base font-medium border border-black/15 bg-white text-[#09090B] tabular-nums focus:border-[#EA580C] outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="bmi-height-in"
                      className="block text-sm font-semibold text-[#09090B] mb-2"
                    >
                      Height (inches)
                    </label>
                    <input
                      id="bmi-height-in"
                      type="number"
                      min={0}
                      max={11}
                      value={heightIn}
                      onChange={(e) => setHeightIn(Math.min(11, Math.max(0, Number(e.target.value) || 0)))}
                      className="w-full px-4 py-3 text-base font-medium border border-black/15 bg-white text-[#09090B] tabular-nums focus:border-[#EA580C] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-3">
                    <label
                      htmlFor="bmi-weight-kg-imp"
                      className="text-sm font-semibold text-[#09090B]"
                    >
                      Weight
                    </label>
                    <span className="text-xl font-bold text-[#09090B] tabular-nums">
                      {weightKg} <span className="text-xs font-normal text-[#71717A]">kg</span>
                    </span>
                  </div>
                  <input
                    id="bmi-weight-kg-imp"
                    type="range"
                    min={38}
                    max={180}
                    step={1}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value))}
                    className="vantage-slider w-full bg-[#E4E4E7] h-[2px]"
                  />
                  <div className="flex justify-between text-xs text-[#71717A] mt-2 tabular-nums">
                    <span>38 kg</span>
                    <span>180 kg</span>
                  </div>
                </div>
              </div>
            )}

            <p className="text-xs text-[#71717A] leading-relaxed">
              BMI estimates body mass relative to height and does not distinguish lean muscle from
              body fat. Book an in-club scan for accurate segmental composition analysis.
            </p>
          </Reveal>

          {/* Right Column: Glassmorphism Live Readout Card */}
          <Reveal variant="right" delay={0.1} className="lg:col-span-6">
            <TiltCard glowTone="dark" maxTilt={2.5} className="rounded-2xl">
              <div className="rounded-2xl bg-[#09090B]/92 backdrop-blur-2xl text-white p-7 md:p-10 border border-white/[0.14] shadow-[0_28px_72px_-16px_rgba(9,9,11,0.52)]">
                <div className="flex items-baseline justify-between gap-4 pb-6 border-b border-white/10">
                  <div>
                    <p className="text-xs font-medium text-[#A1A1AA] mb-1">Your BMI Score</p>
                    <span
                      className="text-6xl md:text-7xl font-bold tracking-tight text-white tabular-nums leading-none"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {calculation.bmi.toFixed(1)}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#F97316]">
                      {calculation.category.label}
                    </p>
                    <p className="text-xs text-[#A1A1AA] tabular-nums mt-0.5">
                      {calculation.category.range}
                    </p>
                  </div>
                </div>

                {/* Accessible Spectrum Bar with explicit text labels */}
                <div className="my-8">
                  <div className="relative h-2 w-full rounded-full bg-[#27272A] flex overflow-hidden">
                    <div className="w-[15.2%] h-full bg-[#52525B]" />
                    <div className="w-[27.8%] h-full bg-white" />
                    <div className="w-[21.7%] h-full bg-[#F97316]/80" />
                    <div className="flex-1 h-full bg-[#EA580C]" />
                  </div>

                  {/* Live indicator needle */}
                  <div className="relative h-4 -mt-3">
                    <div
                      className="absolute top-0 -translate-x-1/2 w-1.5 h-4 rounded-full bg-[#F97316] ring-2 ring-[#09090B] transition-all duration-150"
                      style={{ left: `${calculation.markerPct}%` }}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="grid grid-cols-4 gap-1 mt-2 text-[11px] text-[#A1A1AA] tabular-nums">
                    <span>Under · &lt;18.5</span>
                    <span className="text-white">Healthy · 18.5–24.9</span>
                    <span>Over · 25–29.9</span>
                    <span className="text-right">30+</span>
                  </div>
                </div>

                <div className="space-y-4 pb-7 border-b border-white/10">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <span className="text-[#A1A1AA]">Target Healthy Weight</span>
                    <span className="font-semibold text-white tabular-nums">
                      {calculation.healthyRange}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                    <span className="text-[#A1A1AA]">Suggested Starting Track</span>
                    <span className="font-semibold text-[#F97316]">
                      {calculation.category.track}
                    </span>
                  </div>
                  <p className="text-sm text-[#D4D4D8] leading-relaxed pt-1">
                    {calculation.category.guidance}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onRequestAssessment(
                      `Diagnostic Scan (BMI ${calculation.bmi.toFixed(1)} · ${calculation.category.label})`
                    )
                  }
                  className="mt-7 w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 text-sm font-semibold btn-orange-glow min-h-[46px]"
                >
                  <span>Book Full Body Composition Scan</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
