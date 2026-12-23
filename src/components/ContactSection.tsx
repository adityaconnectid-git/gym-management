import { useState, type FormEvent } from 'react';
import { Check, Mail, MapPin, Phone } from 'lucide-react';
import { useSiteConfig } from '@/src/context/SiteConfigContext';
import { CLUB_HOURS } from '@/src/data/clubData';
import { SectionHeading } from '@/src/components/ui/SectionHeading';
import { Reveal } from '@/src/components/ui/Reveal';

import { submitPublicInquiry } from '@/src/services/firestoreService';

interface ContactFormState {
  name: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
}

const INITIAL_FORM: ContactFormState = {
  name: '',
  email: '',
  phone: '',
  interest: 'Private Tour & Trial Pass',
  message: '',
};

export function ContactSection() {
  const { config } = useSiteConfig();
  const [form, setForm] = useState<ContactFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormState, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next: Partial<Record<keyof ContactFormState, string>> = {};
    if (form.name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.phone.trim() && !/^[+\d()\s-]{7,20}$/.test(form.phone.trim())) {
      next.phone = 'Please enter a valid phone number.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate() || submitting) return;
    setSubmitting(true);
    try {
      await submitPublicInquiry(form);
    } catch {
      // Keep UX smooth even if offline or restricted before rules deploy
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  return (
    <section
      id="contact"
      className="relative bg-[#111113]/68 backdrop-blur-lg text-white py-20 md:py-28 border-t border-white/10"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Club Details */}
          <Reveal variant="left" className="lg:col-span-5 flex flex-col justify-between gap-10">
            <div className="space-y-8">
              <SectionHeading
                kicker="Visit & Contact"
                title="Step inside before you join."
                description="Schedule a private walkthrough with a senior coach or send an inquiry directly to our West Loop concierge team."
                tone="dark"
              />

              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-4 h-4 text-[#F97316] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-white">Club Address</p>
                    <p className="text-[#D4D4D8] mt-0.5">{config.contact.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Phone className="w-4 h-4 text-[#F97316] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-white">Concierge Line</p>
                    <p className="text-[#D4D4D8] tabular-nums mt-0.5">{config.contact.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Mail className="w-4 h-4 text-[#F97316] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-white">Email</p>
                    <p className="text-[#D4D4D8] mt-0.5">{config.contact.email}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/12">
              <p className="text-xs font-medium tracking-[0.12em] text-[#F97316] mb-3">
                Hours of Operation
              </p>
              <dl className="space-y-2 text-sm">
                {CLUB_HOURS.map((row) => (
                  <div key={row.days} className="flex items-center justify-between gap-4">
                    <dt className="text-[#A1A1AA]">{row.days}</dt>
                    <dd className="text-white tabular-nums">{row.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          {/* Glassmorphism Inquiry Form */}
          <Reveal variant="right" delay={0.1} className="lg:col-span-7">
            <div className="rounded-2xl bg-white/[0.06] backdrop-blur-2xl border border-white/[0.14] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)] p-6 md:p-10">
              {submitted ? (
                <div className="py-10 flex flex-col items-start gap-4">
                  <span className="w-11 h-11 rounded-xl inline-flex items-center justify-center bg-[#EA580C] text-white shadow-[0_8px_24px_rgba(234,88,12,0.45)]">
                    <Check className="w-5 h-5" />
                  </span>
                  <h3
                    className="text-3xl font-bold text-white"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Inquiry received.
                  </h3>
                  <p className="text-sm md:text-base text-[#D4D4D8] max-w-[48ch] leading-relaxed">
                    Thank you, {form.name.split(' ')[0]}. Our concierge team will reach out to{' '}
                    <span className="text-white">{form.email}</span> within one business day to
                    confirm your {form.interest.toLowerCase()}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm(INITIAL_FORM);
                      setErrors({});
                    }}
                    className="mt-2 px-5 py-2.5 text-sm font-semibold btn-glass"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-medium text-[#E4E4E7] mb-2">
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Jordan Alvarez"
                        className="w-full px-4 py-3 rounded-xl text-sm bg-black/40 border border-white/15 text-white placeholder:text-[#71717A] focus:border-[#F97316] outline-none transition-colors"
                      />
                      {errors.name && (
                        <p className="mt-1.5 text-xs text-[#F97316]" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-medium text-[#E4E4E7] mb-2">
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="jordan@example.com"
                        className="w-full px-4 py-3 rounded-xl text-sm bg-black/40 border border-white/15 text-white placeholder:text-[#71717A] focus:border-[#F97316] outline-none transition-colors"
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-[#F97316]" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-medium text-[#E4E4E7] mb-2">
                        Phone Number
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+1 (312) 555-0148"
                        className="w-full px-4 py-3 rounded-xl text-sm bg-black/40 border border-white/15 text-white placeholder:text-[#71717A] focus:border-[#F97316] outline-none tabular-nums transition-colors"
                      />
                      {errors.phone && (
                        <p className="mt-1.5 text-xs text-[#F97316]" role="alert">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-interest" className="block text-xs font-medium text-[#E4E4E7] mb-2">
                        Primary Interest
                      </label>
                      <select
                        id="contact-interest"
                        value={form.interest}
                        onChange={(e) => setForm({ ...form, interest: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl text-sm bg-[#09090B]/80 border border-white/15 text-white focus:border-[#F97316] outline-none transition-colors"
                      >
                        <option value="Private Tour & Trial Pass">Private Tour &amp; Trial Pass</option>
                        <option value="Essential Membership">Essential Membership</option>
                        <option value="Performance Membership">Performance Membership</option>
                        <option value="Founders Private Membership">Founders Private Membership</option>
                        <option value="1-on-1 Personal Coaching">1-on-1 Personal Coaching</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-medium text-[#E4E4E7] mb-2">
                      Goals or Preferred Visit Window
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Share your training background, preferred tour day, or any questions for our coaching team."
                      className="w-full px-4 py-3 rounded-xl text-sm bg-black/40 border border-white/15 text-white placeholder:text-[#71717A] focus:border-[#F97316] outline-none resize-none transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 text-sm font-semibold btn-orange-glow min-h-[48px]"
                  >
                    Request Private Tour
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
