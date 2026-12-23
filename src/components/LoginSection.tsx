import { ArrowUpRight, Code2, Dumbbell, LogIn, Shield, User as UserIcon } from 'lucide-react';
import { Reveal } from '@/src/components/ui/Reveal';
import { SectionHeading } from '@/src/components/ui/SectionHeading';

interface LoginSectionProps {
  onOpenPortal: () => void;
  onGoogleSignIn: () => void;
  signedInName?: string | null;
  signedInRole?: string | null;
  authError?: string;
  signingIn?: boolean;
}

const ROLE_SUMMARIES = [
  {
    icon: UserIcon,
    title: 'Client',
    desc: 'Private membership status, expiry countdown, workout, diet, attendance & progress.',
  },
  {
    icon: Dumbbell,
    title: 'Trainer',
    desc: 'View assigned clients, inspect details, and update workout, diet & progress plans.',
  },
  {
    icon: Shield,
    title: 'Admin',
    desc: 'Full gym overview, add/remove clients & trainers, expiry alerts & renewal emails.',
  },
  {
    icon: Code2,
    title: 'Developer',
    desc: 'Full site control panel and exclusive permission to assign or revoke Admin roles.',
  },
] as const;

export function LoginSection({
  onOpenPortal,
  onGoogleSignIn,
  signedInName,
  signedInRole,
  authError,
  signingIn = false,
}: LoginSectionProps) {
  return (
    <section
      id="login"
      className="relative z-10 bg-[#09090B]/74 backdrop-blur-lg text-white py-20 md:py-28 border-t border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <Reveal variant="left" className="lg:col-span-6 space-y-6">
            <SectionHeading
              kicker="Member & Staff Login"
              title="One portal. Every role isolated."
              description="Everyone can explore the club homepage. Sign in securely with Google to open your private dashboard tailored automatically to your role."
              tone="dark"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {ROLE_SUMMARIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5"
                  >
                    <p className="text-sm font-semibold text-white inline-flex items-center gap-2">
                      <Icon className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
                      <span>{item.title}</span>
                    </p>
                    <p className="text-xs text-[#A1A1AA] leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </Reveal>

          <Reveal variant="right" delay={0.08} className="lg:col-span-6">
            <div className="rounded-2xl bg-white/[0.06] backdrop-blur-2xl border border-white/[0.14] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)] p-7 md:p-10 space-y-6">
              {signedInName ? (
                <>
                  <div className="space-y-2">
                    <p className="text-xs font-medium tracking-[0.12em] text-[#F97316] uppercase">
                      Signed In · {signedInRole || 'Member'}
                    </p>
                    <h3
                      className="text-3xl font-bold text-white"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Welcome back, {signedInName}
                    </h3>
                    <p className="text-sm text-[#D4D4D8] leading-relaxed">
                      Your private workspace is ready. Open your portal to manage your records or
                      view assigned dashboards.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenPortal}
                    className="w-full inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold btn-orange-glow min-h-[48px]"
                  >
                    <span>Open My Dashboard</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <span className="w-11 h-11 rounded-xl inline-flex items-center justify-center bg-[#EA580C]/20 border border-[#F97316]/40 text-[#F97316] mb-1">
                      <LogIn className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <h3
                      className="text-3xl font-bold text-white"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Sign In to Your Account
                    </h3>
                    <p className="text-sm text-[#D4D4D8] leading-relaxed">
                      Clients see only their personal data. Trainers see assigned clients. Admins
                      manage clients, trainers, expiry dates &amp; renewal emails. Only the
                      Developer can assign Admins or modify global settings.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={onGoogleSignIn}
                      disabled={signingIn}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold btn-orange-glow min-h-[48px] disabled:opacity-60"
                    >
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                      <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenPortal}
                      className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-medium btn-glass min-h-[48px] whitespace-nowrap"
                    >
                      Open Portal
                    </button>
                  </div>

                  {authError && (
                    <p className="text-xs text-[#F97316]" role="alert">
                      {authError}
                    </p>
                  )}
                </>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
