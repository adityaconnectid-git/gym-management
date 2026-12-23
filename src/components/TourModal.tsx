import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useSiteConfig } from '@/src/context/SiteConfigContext';
import { submitPublicInquiry } from '@/src/services/firestoreService';

interface TourModalProps {
  open: boolean;
  context: string;
  onClose: () => void;
}

export function TourModal({ open, context, onClose }: TourModalProps) {
  const { config } = useSiteConfig();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [windowPref, setWindowPref] = useState('Morning (06:00 – 10:00)');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSubmitted(false);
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await submitPublicInquiry({
        name,
        email,
        phone: '',
        interest: context || 'Book a Private Tour',
        message: `Preferred Visit Window: ${windowPref}`,
      });
    } catch {
      // Keep UX smooth even if offline
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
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
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Book a club visit"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#09090B]/90 backdrop-blur-2xl text-white border border-white/15 shadow-[0_28px_80px_rgba(0,0,0,0.68)] p-6 md:p-8"
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
              <div>
                <p className="text-xs font-medium text-[#F97316]">{config.branding.gymName}</p>
                <h2
                  className="text-3xl font-bold text-white leading-tight mt-0.5"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {context || 'Book a Private Tour'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close booking dialog"
                className="w-9 h-9 rounded-lg inline-flex items-center justify-center border border-white/15 text-[#A1A1AA] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div className="py-8 space-y-4">
                <span className="w-10 h-10 rounded-xl inline-flex items-center justify-center bg-[#EA580C] text-white shadow-[0_8px_24px_rgba(234,88,12,0.45)]">
                  <Check className="w-5 h-5" />
                </span>
                <p className="text-base font-semibold text-white">You’re on the list, {name}.</p>
                <p className="text-sm text-[#A1A1AA] leading-relaxed">
                  Our concierge desk will send confirmation details to{' '}
                  <span className="text-white">{email}</span> for a{' '}
                  <span className="text-white">{windowPref}</span> visit.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 w-full py-3 text-sm font-semibold btn-glass"
                >
                  Return to Club Site
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="pt-6 space-y-4">
                <div>
                  <label htmlFor="modal-name" className="block text-xs font-medium text-[#D4D4D8] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="modal-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-black/45 border border-white/15 text-white placeholder:text-[#71717A] focus:border-[#F97316] outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="modal-email" className="block text-xs font-medium text-[#D4D4D8] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="modal-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-black/45 border border-white/15 text-white placeholder:text-[#71717A] focus:border-[#F97316] outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="modal-window" className="block text-xs font-medium text-[#D4D4D8] mb-1.5">
                    Preferred Visit Window
                  </label>
                  <select
                    id="modal-window"
                    value={windowPref}
                    onChange={(e) => setWindowPref(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#09090B]/90 border border-white/15 text-white focus:border-[#F97316] outline-none"
                  >
                    <option value="Morning (06:00 – 10:00)">Morning (06:00 – 10:00)</option>
                    <option value="Midday (11:00 – 15:00)">Midday (11:00 – 15:00)</option>
                    <option value="Evening (16:00 – 20:00)">Evening (16:00 – 20:00)</option>
                    <option value="Weekend (08:00 – 14:00)">Weekend (08:00 – 14:00)</option>
                  </select>
                </div>

                {error && (
                  <p className="text-xs text-[#F97316]" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 w-full py-3.5 px-5 text-sm font-semibold btn-orange-glow min-h-[46px] disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Confirm Request'}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
