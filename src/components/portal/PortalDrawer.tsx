import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { signInWithPopup, signOut, onAuthStateChanged, type User } from 'firebase/auth';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  Bell,
  CalendarCheck,
  Code2,
  CreditCard,
  Download,
  Dumbbell,
  Lock,
  LogOut,
  Mail,
  Pencil,
  RefreshCw,
  Shield,
  Sliders,
  Trash2,
  User as UserIcon,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { auth, googleProvider, testFirestoreConnection } from '@/src/lib/firebase';
import {
  BOOTSTRAP_DEVELOPER_EMAIL,
  createDiet,
  createNotification,
  createProgressLog,
  createWorkout,
  deleteDiet,
  deleteWorkout,
  ensureTrainerInvites,
  ensureUserProfile,
  fetchGymClients,
  fetchGymTrainers,
  fetchInquiries,
  fetchMemberCode,
  fetchNotifications,
  fetchScopedAttendance,
  fetchScopedDiets,
  fetchScopedInvoices,
  fetchScopedProgress,
  fetchScopedWorkouts,
  recordAttendance,
  saveAdminHeroContent,
  saveDeveloperBrand,
  updateDiet,
  updateWorkout,
  type AttendanceLogRecord,
  type DietRecord,
  type GymClientRecord,
  type GymTrainerRecord,
  type InvoiceRecord,
  type NotificationRecord,
  type ProgressLogRecord,
  type PublicInquiryRecord,
  type UserProfileRecord,
  type WorkoutRecord,
} from '@/src/services/firestoreService';
import { LOCKED_BRAND_CONFIG } from '@/src/config/brand';
import type { HeroMediaConfig } from '@/src/config/heroMedia';
import { useSiteConfig } from '@/src/context/SiteConfigContext';
import { PAYMENT_UNAVAILABLE_MESSAGE } from '@/src/services/futureIntegrations';
import {
  checkEmailSmtpStatus,
  sendEmailToInboxOrGmail,
} from '@/src/utils/emailDelivery';
import { getMembershipExpiryInfo } from '@/src/utils/emailDrafts';
import { downloadInvoicePdf } from '@/src/utils/invoicePdf';
import { MemberProgressChart } from '@/src/components/portal/MemberProgressChart';
import { AdminGymManager } from '@/src/components/portal/AdminGymManager';
import { DeveloperAdminManager } from '@/src/components/portal/DeveloperAdminManager';

interface PortalDrawerProps {
  open: boolean;
  onClose: () => void;
  heroMedia: HeroMediaConfig;
  heroHeading: string;
  heroDescription: string;
  offerBanner: string;
  onUpdateHeroMedia: (next: HeroMediaConfig) => void;
  onUpdateHeroCopy: (copy: { heading: string; description: string; offerBanner: string }) => void;
  onOpenDeveloperPanel?: (user: User, role: string) => void;
}

type PortalTab = 'member' | 'trainer' | 'admin' | 'developer';

export default function PortalDrawer({
  open,
  onClose,
  heroMedia,
  heroHeading,
  heroDescription,
  offerBanner,
  onUpdateHeroMedia,
  onUpdateHeroCopy,
  onOpenDeveloperPanel,
}: PortalDrawerProps) {
  const { config, patchConfig } = useSiteConfig();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [memberCode, setMemberCode] = useState('VTG-DEMO01');
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<PortalTab>('member');
  const [hasAutoRoutedTab, setHasAutoRoutedTab] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Scoped Firestore data
  const [workouts, setWorkouts] = useState<WorkoutRecord[]>([]);
  const [diets, setDiets] = useState<DietRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceLogRecord[]>([]);
  const [progressLogs, setProgressLogs] = useState<ProgressLogRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [gymClients, setGymClients] = useState<GymClientRecord[]>([]);
  const [gymTrainers, setGymTrainers] = useState<GymTrainerRecord[]>([]);
  const [inquiries, setInquiries] = useState<PublicInquiryRecord[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>('');

  // Admin drafts (NEVER Gym Name / Logo / Theme / Fonts / Admin Assignment!)
  const [videoDraft, setVideoDraft] = useState(heroMedia.videoUrl);
  const [headingDraft, setHeadingDraft] = useState(heroHeading);
  const [descDraft, setDescDraft] = useState(heroDescription);
  const [offerDraft, setOfferDraft] = useState(offerBanner);
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifTarget, setNotifTarget] = useState('all');
  const [notifSendGmail, setNotifSendGmail] = useState(true);
  const [smtpStatus, setSmtpStatus] = useState<{ configured: boolean; from?: string }>({
    configured: false,
  });

  // Developer drafts (exclusive access)
  const [devGymName, setDevGymName] = useState(LOCKED_BRAND_CONFIG.wordmark);
  const [devFullName, setDevFullName] = useState(LOCKED_BRAND_CONFIG.fullName);
  const [devLogoVariant, setDevLogoVariant] = useState<
    'vantage-chevron' | 'vantage-monolith' | 'vantage-pulse'
  >('vantage-chevron');

  // Trainer drafts
  const [targetMemberUid, setTargetMemberUid] = useState('');
  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);
  const [workoutTitle, setWorkoutTitle] = useState('Upper / Lower Strength Block');
  const [workoutFocus, setWorkoutFocus] = useState('Hypertrophy & Barbell Force');
  const [workoutNotes, setWorkoutNotes] = useState('');
  const [editingDietId, setEditingDietId] = useState<string | null>(null);
  const [dietTitle, setDietTitle] = useState('Lean Performance Plan');
  const [dietCalories, setDietCalories] = useState(2450);
  const [dietProtein, setDietProtein] = useState(180);
  const [dietCarbs, setDietCarbs] = useState(240);
  const [dietFats, setDietFats] = useState(72);
  const [dietNotes, setDietNotes] = useState('High-protein balanced macros');
  const [progWeight, setProgWeight] = useState(76);
  const [progSquat, setProgSquat] = useState(110);
  const [progBench, setProgBench] = useState(82);
  const [progDeadlift, setProgDeadlift] = useState(140);
  const [progNotes, setProgNotes] = useState('');

  useEffect(() => {
    setVideoDraft(heroMedia.videoUrl);
    setHeadingDraft(heroHeading);
    setDescDraft(heroDescription);
    setOfferDraft(offerBanner);
  }, [heroMedia.videoUrl, heroHeading, heroDescription, offerBanner, open]);

  useEffect(() => {
    if (!open) return;
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          const p = await ensureUserProfile(nextUser);
          setProfile(p);
          setTargetMemberUid(nextUser.uid);
          const code = await fetchMemberCode(nextUser.uid);
          setMemberCode(code);
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : 'Unable to load profile.');
        }
      } else {
        setProfile(null);
        setHasAutoRoutedTab(false);
        setGymClients([]);
        setGymTrainers([]);
      }
    });
    return unsub;
  }, [open]);

  const isBootstrapDev = Boolean(
    user?.emailVerified && user.email?.toLowerCase() === BOOTSTRAP_DEVELOPER_EMAIL
  );
  const role = isBootstrapDev ? 'developer' : (profile?.role ?? 'member');
  const isDeveloper = role === 'developer';
  const isAdmin = role === 'admin';
  const isTrainer = role === 'trainer';
  const isMember = role === 'member';

  // Strictly lock each role to its single dedicated workspace view
  useEffect(() => {
    if (!open || !profile) return;
    if (isDeveloper) setActiveTab('developer');
    else if (isAdmin) setActiveTab('admin');
    else if (isTrainer) setActiveTab('trainer');
    else setActiveTab('member');
    if (!hasAutoRoutedTab) setHasAutoRoutedTab(true);
  }, [open, profile, hasAutoRoutedTab, isDeveloper, isAdmin, isTrainer]);

  const loadPortalData = async () => {
    if (!user || !authReady) return;
    // Developer account ONLY manages the website & Admin assignments (never gym client/trainer records)
    if (isDeveloper) {
      setWorkouts([]);
      setDiets([]);
      setAttendance([]);
      setProgressLogs([]);
      setNotifications([]);
      setInvoices([]);
      setGymClients([]);
      setGymTrainers([]);
      return;
    }

    try {
      const [clients, trainers, inqList] = await Promise.all([
        fetchGymClients({ uid: user.uid, email: user.email || '', role }),
        isAdmin || isTrainer
          ? fetchGymTrainers(isAdmin, user.uid, user.email || '')
          : Promise.resolve([] as GymTrainerRecord[]),
        isAdmin ? fetchInquiries() : Promise.resolve([] as PublicInquiryRecord[]),
      ]);

      const emailLower = (user.email || '').toLowerCase();
      const matchedClient = clients.find(
        (c) => c.linkedUid === user.uid || (emailLower && c.email.toLowerCase() === emailLower)
      );
      const extraMemberIds = matchedClient ? [matchedClient.id] : [];

      const [w, d, a, pr, n, inv] = await Promise.all([
        fetchScopedWorkouts(user.uid, isTrainer || isAdmin, extraMemberIds),
        fetchScopedDiets(user.uid, isTrainer || isAdmin, extraMemberIds),
        fetchScopedAttendance(user.uid, isTrainer || isAdmin, extraMemberIds),
        fetchScopedProgress(user.uid, isTrainer || isAdmin, extraMemberIds),
        fetchNotifications(user.uid, extraMemberIds),
        isMember || isAdmin
          ? fetchScopedInvoices(user.uid, isAdmin)
          : Promise.resolve([] as InvoiceRecord[]),
      ]);
      setWorkouts(w);
      setDiets(d);
      setAttendance(a);
      setProgressLogs(pr);
      setNotifications(n);
      setInvoices(inv);
      setGymClients(clients);
      setGymTrainers(trainers);
      setInquiries(inqList);
      if (isAdmin && trainers.length > 0) {
        ensureTrainerInvites(user.uid, trainers);
      }
      if (clients.length > 0 && !selectedClientId) {
        setSelectedClientId(clients[0].id);
        setTargetMemberUid(clients[0].linkedUid || clients[0].id);
      }
    } catch {
      // Handled gracefully without exposing raw Firestore JSON
    }
  };

  useEffect(() => {
    if (open && user && profile) {
      loadPortalData();
      if (isAdmin) {
        checkEmailSmtpStatus().then(setSmtpStatus);
      }
    }
  }, [open, user, profile, role]);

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

  const myClientRecord = useMemo(() => {
    if (!user) return null;
    const emailLower = (user.email || '').toLowerCase();
    return (
      gymClients.find(
        (c) => c.linkedUid === user.uid || (emailLower && c.email.toLowerCase() === emailLower)
      ) || null
    );
  }, [gymClients, user]);

  const myExpiryInfo = useMemo(() => {
    const expiry = myClientRecord?.expiryDate || profile?.membershipExpiresAt || '';
    return expiry ? getMembershipExpiryInfo(expiry) : null;
  }, [myClientRecord, profile?.membershipExpiresAt]);

  const selectedTrainerClient = useMemo(
    () => gymClients.find((c) => c.id === selectedClientId) || gymClients[0] || null,
    [gymClients, selectedClientId]
  );

  const selectedClientTargetKey =
    selectedTrainerClient?.linkedUid || selectedTrainerClient?.id || targetMemberUid || user?.uid || '';

  const selectedClientKeys = useMemo(() => {
    const keys = new Set<string>();
    if (selectedTrainerClient?.linkedUid) keys.add(selectedTrainerClient.linkedUid);
    if (selectedTrainerClient?.id) keys.add(selectedTrainerClient.id);
    if (selectedClientTargetKey) keys.add(selectedClientTargetKey);
    return keys;
  }, [selectedTrainerClient, selectedClientTargetKey]);

  const selectedClientWorkouts = useMemo(
    () => workouts.filter((w) => selectedClientKeys.has(w.memberUid)),
    [workouts, selectedClientKeys]
  );
  const selectedClientDiets = useMemo(
    () => diets.filter((d) => selectedClientKeys.has(d.memberUid)),
    [diets, selectedClientKeys]
  );
  const selectedClientProgress = useMemo(
    () => progressLogs.filter((p) => selectedClientKeys.has(p.memberUid)),
    [progressLogs, selectedClientKeys]
  );

  // Client tab strictly shows ONLY this signed-in client's own records
  const myWorkouts = useMemo(
    () =>
      user
        ? workouts.filter(
            (w) => w.memberUid === user.uid || (myClientRecord && w.memberUid === myClientRecord.id)
          )
        : [],
    [workouts, user, myClientRecord]
  );
  const myDiets = useMemo(
    () =>
      user
        ? diets.filter(
            (d) => d.memberUid === user.uid || (myClientRecord && d.memberUid === myClientRecord.id)
          )
        : [],
    [diets, user, myClientRecord]
  );
  const myAttendance = useMemo(
    () =>
      user
        ? attendance.filter(
            (a) => a.memberUid === user.uid || (myClientRecord && a.memberUid === myClientRecord.id)
          )
        : [],
    [attendance, user, myClientRecord]
  );
  const myProgress = useMemo(
    () =>
      user
        ? progressLogs.filter(
            (p) => p.memberUid === user.uid || (myClientRecord && p.memberUid === myClientRecord.id)
          )
        : [],
    [progressLogs, user, myClientRecord]
  );

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or blocked.');
    }
  };

  const todayKey = new Date().toISOString().slice(0, 10);

  const handleCheckIn = async (customTarget?: string) => {
    if (!user) return;
    setStatusMsg('');
    try {
      await recordAttendance(user.uid, customTarget || user.uid, todayKey, 'Strength Floor');
      setStatusMsg('Attendance check-in recorded.');
      await loadPortalData();
    } catch {
      setStatusMsg('Could not record attendance. Check permissions.');
    }
  };

  const handleSaveWorkout = async () => {
    if (!user || !isTrainer || !workoutTitle.trim()) return;
    try {
      if (editingWorkoutId) {
        await updateWorkout(editingWorkoutId, {
          title: workoutTitle,
          focus: workoutFocus,
          notes: workoutNotes || 'Updated via Trainer Portal',
          status: 'active',
        });
        setEditingWorkoutId(null);
        setStatusMsg('Workout plan updated.');
      } else {
        await createWorkout(user.uid, {
          memberUid: targetMemberUid || selectedClientTargetKey || user.uid,
          title: workoutTitle,
          focus: workoutFocus,
          notes: workoutNotes || 'Assigned via Trainer Portal',
          status: 'active',
        });
        setStatusMsg('Workout plan saved for client.');
      }
      setWorkoutNotes('');
      await loadPortalData();
    } catch {
      setStatusMsg('Unable to save workout plan.');
    }
  };

  const handleDeleteWorkout = async (workoutId: string) => {
    if (!user || !isTrainer) return;
    try {
      await deleteWorkout(workoutId);
      if (editingWorkoutId === workoutId) setEditingWorkoutId(null);
      setStatusMsg('Workout plan removed.');
      await loadPortalData();
    } catch {
      setStatusMsg('Unable to delete workout plan.');
    }
  };

  const handleSaveDiet = async () => {
    if (!user || !isTrainer || !dietTitle.trim()) return;
    try {
      if (editingDietId) {
        await updateDiet(editingDietId, {
          title: dietTitle,
          dailyCalories: Number(dietCalories),
          proteinG: Number(dietProtein),
          carbsG: Number(dietCarbs),
          fatsG: Number(dietFats),
          notes: dietNotes || 'High-protein balanced macros',
        });
        setEditingDietId(null);
        setStatusMsg('Diet plan updated.');
      } else {
        await createDiet(user.uid, {
          memberUid: targetMemberUid || selectedClientTargetKey || user.uid,
          title: dietTitle,
          dailyCalories: Number(dietCalories),
          proteinG: Number(dietProtein),
          carbsG: Number(dietCarbs),
          fatsG: Number(dietFats),
          notes: dietNotes || 'High-protein balanced macros',
        });
        setStatusMsg('Diet plan saved for client.');
      }
      await loadPortalData();
    } catch {
      setStatusMsg('Unable to save diet plan.');
    }
  };

  const handleDeleteDiet = async (dietId: string) => {
    if (!user || !isTrainer) return;
    try {
      await deleteDiet(dietId);
      if (editingDietId === dietId) setEditingDietId(null);
      setStatusMsg('Diet plan removed.');
      await loadPortalData();
    } catch {
      setStatusMsg('Unable to delete diet plan.');
    }
  };

  const handleSaveProgress = async () => {
    if (!user || !selectedTrainerClient) {
      setStatusMsg('Please select a client first.');
      return;
    }
    try {
      await createProgressLog(user.uid, {
        memberUid: selectedClientTargetKey,
        dateKey: todayKey,
        weightKg: Number(progWeight),
        squatKg: Number(progSquat),
        benchKg: Number(progBench),
        deadliftKg: Number(progDeadlift) || Math.round(Number(progSquat) * 1.25),
        notes: progNotes.trim(),
      });
      setProgNotes('');
      setStatusMsg(`Progress check-in logged for ${selectedTrainerClient.name}.`);
      await loadPortalData();
    } catch {
      setStatusMsg('Unable to save progress log.');
    }
  };

  const handleSaveAdminContent = async () => {
    onUpdateHeroMedia({
      ...heroMedia,
      videoUrl: videoDraft.trim(),
      sourceLabel: videoDraft.trim() ? 'Admin Custom Video URL' : 'Built-in AI Motion Reel',
      updatedAt: new Date().toISOString(),
    });
    onUpdateHeroCopy({
      heading: headingDraft.trim(),
      description: descDraft.trim(),
      offerBanner: offerDraft.trim(),
    });
    if (user && isAdmin) {
      try {
        await saveAdminHeroContent(user.uid, {
          videoUrl: videoDraft,
          sourceLabel: videoDraft.trim() ? 'Admin Custom Video URL' : 'Built-in AI Motion Reel',
          heading: headingDraft,
          description: descDraft,
          scrimOpacity: heroMedia.scrimOpacity,
          autoPlay: heroMedia.autoPlay,
          offerBanner: offerDraft,
        });
        setStatusMsg('Hero content & offer banner saved to Firestore.');
      } catch {
        setStatusMsg('Updated locally (Firestore write denied for current role).');
      }
    } else {
      setStatusMsg('Updated preview locally.');
    }
  };

  const handleSendNotification = async () => {
    if (!user || !isAdmin || !notifTitle.trim() || !notifBody.trim()) return;
    try {
      let recipientUids: string[] = ['all'];
      let targetEmails: string[] = [];

      if (notifTarget === 'all') {
        recipientUids = ['all'];
        targetEmails = Array.from(
          new Set([
            ...gymClients.map((c) => c.email).filter(Boolean),
            ...gymTrainers.map((t) => t.email).filter(Boolean),
          ])
        );
      } else if (notifTarget === 'all-clients') {
        recipientUids = gymClients.map((c) => c.linkedUid || c.id);
        targetEmails = gymClients.map((c) => c.email).filter(Boolean);
      } else if (notifTarget === 'all-trainers') {
        recipientUids = gymTrainers.map((t) => t.linkedUid || t.id);
        targetEmails = gymTrainers.map((t) => t.email).filter(Boolean);
      } else if (notifTarget.startsWith('client:')) {
        const id = notifTarget.slice('client:'.length);
        const client = gymClients.find((c) => c.id === id);
        if (client) {
          recipientUids = [client.linkedUid || client.id];
          if (client.email) targetEmails = [client.email];
        }
      } else if (notifTarget.startsWith('trainer:')) {
        const id = notifTarget.slice('trainer:'.length);
        const trainer = gymTrainers.find((t) => t.id === id);
        if (trainer) {
          recipientUids = [trainer.linkedUid || trainer.id];
          if (trainer.email) targetEmails = [trainer.email];
        }
      }

      if (recipientUids.length === 0) {
        recipientUids = ['all'];
      }

      await Promise.all(
        recipientUids.map((rUid) =>
          createNotification(user.uid, {
            recipientUid: rUid,
            title: notifTitle,
            body: notifBody,
            category: 'announcement',
          })
        )
      );

      let emailStatusNote = '';
      if (notifSendGmail && targetEmails.length > 0) {
        const res = await sendEmailToInboxOrGmail({
          to: targetEmails,
          subject: notifTitle.trim(),
          body: notifBody.trim(),
          fromName: config.branding.fullName,
          openGmailFallback: true,
        });
        emailStatusNote = res.deliveredDirectly
          ? ` Email delivered directly to Gmail inbox (${targetEmails.join(', ')}).`
          : ` Gmail Compose opened for ${targetEmails.join(', ')} (add SMTP_USER & SMTP_PASS in .env for silent auto-send).`;
      }

      setNotifTitle('');
      setNotifBody('');
      setStatusMsg(`Notification saved.${emailStatusNote}`);
      await loadPortalData();
    } catch {
      setStatusMsg('Unable to send notification.');
    }
  };

  const handleSaveDevBrand = async () => {
    if (!user || !isDeveloper) return;
    try {
      await saveDeveloperBrand(user.uid, {
        gymName: devGymName,
        fullName: devFullName,
        logoVariant: devLogoVariant,
        cityLabel: config.branding.cityLabel,
      });
      patchConfig((prev) => ({
        ...prev,
        branding: {
          ...prev.branding,
          gymName: devGymName.trim() || prev.branding.gymName,
          fullName: devFullName.trim() || prev.branding.fullName,
          logoVariant: devLogoVariant,
        },
      }));
      setStatusMsg('Developer brand configuration persisted.');
    } catch {
      setStatusMsg('Developer permission required to edit brand configuration.');
    }
  };

  const activeRoleMeta: Record<PortalTab, { label: string; desc: string; icon: typeof UserIcon }> = {
    member: {
      label: 'Client Account',
      desc: 'Personal membership, expiry status, trainer & plans',
      icon: UserIcon,
    },
    trainer: {
      label: 'Trainer Account',
      desc: 'Assigned clients only — inspect details, workouts & progress',
      icon: Dumbbell,
    },
    admin: {
      label: 'Admin Account',
      desc: 'Exclusive access to all gym clients, trainers & expiry reminders',
      icon: Shield,
    },
    developer: {
      label: 'Developer Account',
      desc: 'Full website editing & Admin assignment only',
      icon: Code2,
    },
  };

  const sampleInvoice: InvoiceRecord = invoices[0] ?? {
    id: 'sample',
    memberUid: user?.uid || 'guest',
    invoiceNumber: 'INV-2026-1042',
    planName: `${(myClientRecord?.membershipTier || profile?.membershipTier || 'Performance').toUpperCase()} Membership`,
    billingCycle: 'monthly',
    amount: 7999,
    currency: 'INR',
    status: 'paid',
    provider: 'manual',
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/78 backdrop-blur-sm flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Club Portal"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${
              config.dashboard.layout === 'drawer-wide' || activeTab === 'admin'
                ? 'max-w-3xl'
                : 'max-w-2xl'
            } h-full bg-[#09090B]/95 backdrop-blur-2xl text-white border-l border-white/12 flex flex-col`}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#F97316]">
                  {config.branding.gymName} · Role Portal
                </p>
                <h2
                  className="text-2xl font-bold tracking-tight text-white"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {user ? `${profile?.displayName || user.displayName} · ${role}` : 'Club Portal Sign In'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {user && (
                  <button
                    type="button"
                    onClick={() => signOut(auth)}
                    aria-label="Sign out"
                    className="h-9 px-3 rounded-lg inline-flex items-center gap-1.5 border border-white/15 text-xs text-[#D4D4D8] hover:text-white"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close portal"
                  className="w-9 h-9 rounded-lg inline-flex items-center justify-center border border-white/15 text-[#A1A1AA] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!user ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-5">
                <span className="w-12 h-12 rounded-2xl inline-flex items-center justify-center bg-[#EA580C]/20 border border-[#F97316]/40 text-[#F97316]">
                  <Shield className="w-6 h-6" />
                </span>
                <div className="space-y-2 max-w-sm">
                  <h3
                    className="text-3xl font-bold text-white"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Secure Member &amp; Staff Login
                  </h3>
                  <p className="text-sm text-[#A1A1AA] leading-relaxed">
                    Sign in with Google to access your private Client dashboard, assigned Trainer
                    clients, Admin gym manager, or Developer console.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="px-7 py-3.5 text-sm font-semibold btn-orange-glow min-h-[46px]"
                >
                  Continue with Google
                </button>
                {authError && <p className="text-xs text-[#F97316]">{authError}</p>}
              </div>
            ) : (
              <>
                {/* Dedicated Single-Role Account Header (No Cross-Role Tabs) */}
                <div className="px-6 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-white/[0.02]">
                  {(() => {
                    const meta = activeRoleMeta[activeTab];
                    const Icon = meta.icon;
                    return (
                      <>
                        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F97316]">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                          <span>{meta.label}</span>
                        </div>
                        <span className="text-[11px] text-[#A1A1AA]">{meta.desc}</span>
                      </>
                    );
                  })()}
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {statusMsg && (
                    <p
                      role="status"
                      className="text-xs font-medium text-[#F97316] bg-[#EA580C]/10 border border-[#F97316]/30 rounded-lg px-3.5 py-2.5"
                    >
                      {statusMsg}
                    </p>
                  )}

                  {/* CLIENT / MEMBER PORTAL (Strictly Personal Isolated Data) */}
                  {activeTab === 'member' && isMember && (
                    <div className="space-y-6">
                      {/* Expiry Alert Banner if expiring soon or expired */}
                      {myExpiryInfo && myExpiryInfo.status !== 'active' && (
                        <div
                          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
                            myExpiryInfo.status === 'expired'
                              ? 'bg-red-500/12 border-red-400/40 text-red-200'
                              : 'bg-[#EA580C]/15 border-[#F97316]/45 text-[#FED7AA]'
                          }`}
                        >
                          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>
                            Your membership is <strong>{myExpiryInfo.label}</strong> (expiry:{' '}
                            {myClientRecord?.expiryDate || profile?.membershipExpiresAt}). Contact
                            the front desk to renew uninterrupted access.
                          </span>
                        </div>
                      )}

                      {/* Membership + QR Card */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                        <div className="sm:col-span-7 p-5 rounded-2xl bg-white/[0.05] border border-white/12 flex flex-col justify-between gap-4">
                          <div>
                            <p className="text-xs text-[#F97316] font-medium">
                              My Personal Membership
                            </p>
                            <h3
                              className="text-3xl font-bold capitalize mt-1"
                              style={{ fontFamily: 'var(--font-display)' }}
                            >
                              {myClientRecord?.membershipTier || profile?.membershipTier || 'Performance'} Tier
                            </h3>
                            <p className="text-xs text-[#A1A1AA] mt-1 tabular-nums">
                              ID: {memberCode} · Email: {user.email}
                            </p>
                            {myClientRecord?.expiryDate && (
                              <p className="text-xs text-[#E4E4E7] mt-1.5 tabular-nums">
                                Expiry Date: <strong>{myClientRecord.expiryDate}</strong>
                                {myExpiryInfo ? ` (${myExpiryInfo.label})` : ''}
                              </p>
                            )}
                            {myClientRecord?.assignedTrainerName && (
                              <p className="text-xs text-[#A1A1AA] mt-1">
                                Assigned Trainer:{' '}
                                <span className="text-white font-medium">
                                  {myClientRecord.assignedTrainerName}
                                </span>
                                {myClientRecord.assignedTrainerEmail
                                  ? ` (${myClientRecord.assignedTrainerEmail})`
                                  : ''}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleCheckIn(user.uid)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold btn-orange-glow"
                            >
                              <CalendarCheck className="w-3.5 h-3.5" />
                              <span>Quick Check-In</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                downloadInvoicePdf(
                                  sampleInvoice,
                                  profile?.displayName || user.displayName || 'Club Member'
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold btn-glass"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Invoice PDF</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                loadPortalData();
                                setStatusMsg('Synced latest updates from your trainer.');
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold btn-glass"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>Refresh</span>
                            </button>
                          </div>
                        </div>

                        <div className="sm:col-span-5 p-4 rounded-2xl bg-white text-[#09090B] flex flex-col items-center justify-center gap-2">
                          <QRCodeSVG value={`VANTAGE:${memberCode}:${user.uid}`} size={108} />
                          <p className="text-[11px] font-semibold tracking-wider tabular-nums">
                            {memberCode}
                          </p>
                          <p className="text-[10px] text-[#71717A]">24/7 Club Entry Pass</p>
                        </div>
                      </div>

                      {/* Personal Progress Chart & Detailed Progress History */}
                      <div className="space-y-2.5">
                        <h3 className="text-sm font-semibold text-white">
                          My Strength &amp; Weight Progress
                        </h3>
                        <MemberProgressChart logs={myProgress} />
                        {myProgress.length > 0 && (
                          <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2">
                            <p className="text-xs font-semibold text-[#F97316]">
                              Progress History ({myProgress.length})
                            </p>
                            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                              {[...myProgress].reverse().map((p) => (
                                <div
                                  key={p.id}
                                  className="text-xs border-t border-white/8 pt-2 flex flex-wrap items-center justify-between gap-2"
                                >
                                  <div>
                                    <p className="font-semibold text-white tabular-nums">
                                      {p.dateKey} · {p.weightKg} kg
                                    </p>
                                    {p.notes && (
                                      <p className="text-[#D4D4D8] mt-0.5">{p.notes}</p>
                                    )}
                                  </div>
                                  <span className="text-[11px] text-[#A1A1AA] tabular-nums">
                                    Squat {p.squatKg ?? 0} kg · Bench {p.benchKg ?? 0} kg · Deadlift{' '}
                                    {p.deadliftKg ?? 0} kg
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Personal Workouts & Diets */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2">
                          <p className="text-xs font-semibold text-[#F97316] inline-flex items-center gap-1.5">
                            <Dumbbell className="w-3.5 h-3.5" /> My Workout Plan
                          </p>
                          {myWorkouts.length === 0 ? (
                            <p className="text-xs text-[#A1A1AA]">No workout assigned yet.</p>
                          ) : (
                            myWorkouts.map((w) => (
                              <div key={w.id} className="text-xs border-t border-white/8 pt-2 space-y-0.5">
                                <p className="font-semibold text-white">{w.title}</p>
                                <p className="text-[#F97316]">{w.focus}</p>
                                {w.notes && (
                                  <p className="text-[#D4D4D8] whitespace-pre-line leading-relaxed">
                                    {w.notes}
                                  </p>
                                )}
                              </div>
                            ))
                          )}
                        </div>

                        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2">
                          <p className="text-xs font-semibold text-[#F97316] inline-flex items-center gap-1.5">
                            <Utensils className="w-3.5 h-3.5" /> My Diet Plan
                          </p>
                          {myDiets.length === 0 ? (
                            <p className="text-xs text-[#A1A1AA]">No nutrition plan assigned yet.</p>
                          ) : (
                            myDiets.map((d) => (
                              <div key={d.id} className="text-xs border-t border-white/8 pt-2 space-y-0.5">
                                <p className="font-semibold text-white">{d.title}</p>
                                <p className="text-[#F97316] tabular-nums">
                                  {d.dailyCalories} kcal · P {d.proteinG}g · C {d.carbsG}g · F {d.fatsG}g
                                </p>
                                {d.notes && (
                                  <p className="text-[#D4D4D8] whitespace-pre-line leading-relaxed">
                                    {d.notes}
                                  </p>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Personal Attendance & Notifications */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2">
                          <p className="text-xs font-semibold text-white inline-flex items-center gap-1.5">
                            <CalendarCheck className="w-3.5 h-3.5 text-[#F97316]" /> My Attendance (
                            {myAttendance.length})
                          </p>
                          {myAttendance.length === 0 ? (
                            <p className="text-xs text-[#A1A1AA]">No check-ins recorded yet.</p>
                          ) : (
                            myAttendance.slice(0, 5).map((a) => (
                              <div key={a.id} className="flex justify-between text-xs text-[#A1A1AA]">
                                <span>{a.sessionType}</span>
                                <span className="tabular-nums text-white">{a.dateKey}</span>
                              </div>
                            ))
                          )}
                        </div>

                        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2">
                          <p className="text-xs font-semibold text-white inline-flex items-center gap-1.5">
                            <Bell className="w-3.5 h-3.5 text-[#F97316]" /> Notifications
                          </p>
                          {notifications.length === 0 ? (
                            <p className="text-xs text-[#A1A1AA]">All caught up.</p>
                          ) : (
                            notifications.slice(0, 3).map((n) => (
                              <div key={n.id} className="text-xs border-t border-white/8 pt-2">
                                <p className="font-medium text-white">{n.title}</p>
                                <p className="text-[#A1A1AA] line-clamp-3">{n.body}</p>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {config.widgets.showPaymentModule && (
                        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/12 space-y-2.5">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-xs font-semibold text-white inline-flex items-center gap-1.5">
                              <CreditCard className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
                              <span>Payments</span>
                            </p>
                            <span className="text-[11px] text-[#A1A1AA]">Temporarily Offline</span>
                          </div>
                          <p className="text-xs text-[#E4E4E7] font-medium">
                            {PAYMENT_UNAVAILABLE_MESSAGE}
                          </p>
                          <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A1A1AA]">
                            <span>You can still download past membership invoices.</span>
                            <button
                              type="button"
                              onClick={() =>
                                downloadInvoicePdf(
                                  sampleInvoice,
                                  profile?.displayName || user.displayName || 'Club Member'
                                )
                              }
                              className="inline-flex items-center gap-1.5 text-[#F97316] hover:text-white transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Download Invoice PDF</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TRAINER PORTAL (Trainer Identity + Client List with Assigned Clients First + Plans & Progress) */}
                  {activeTab === 'trainer' && isTrainer && (
                    <div className="space-y-5">
                      <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-medium text-[#F97316]">Signed In Trainer</p>
                          <h3 className="text-base font-bold text-white">
                            {profile?.displayName || user.displayName || 'Club Trainer'}
                          </h3>
                          <p className="text-xs text-[#A1A1AA]">{user.email}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            loadPortalData();
                            setStatusMsg('Client list refreshed.');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold btn-glass"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Refresh</span>
                        </button>
                      </div>

                      <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
                        <p className="text-xs font-semibold text-white inline-flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
                          <span>Clients ({gymClients.length}) — Click a name to manage plans</span>
                        </p>
                        {gymClients.length === 0 ? (
                          <p className="text-xs text-[#A1A1AA]">
                            No clients added yet. Ask an Admin to add or assign clients.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {gymClients.map((c) => {
                              const active = selectedTrainerClient?.id === c.id;
                              const isAssignedToMe =
                                c.assignedTrainerId === user.uid ||
                                (user.email &&
                                  (c.assignedTrainerEmail || '').toLowerCase() ===
                                    user.email.toLowerCase());
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedClientId(c.id);
                                    setTargetMemberUid(c.linkedUid || c.id);
                                  }}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                    active
                                      ? 'bg-[#EA580C] text-white'
                                      : isAssignedToMe
                                        ? 'bg-[#EA580C]/15 border border-[#F97316]/45 text-white hover:bg-[#EA580C]/25'
                                        : 'bg-white/[0.05] border border-white/12 text-[#D4D4D8] hover:text-white'
                                  }`}
                                >
                                  <span>{c.name}</span>
                                  {isAssignedToMe && (
                                    <span
                                      className={`text-[10px] px-1.5 py-0.5 rounded ${
                                        active
                                          ? 'bg-black/25 text-white'
                                          : 'bg-[#F97316]/25 text-[#F97316]'
                                      }`}
                                    >
                                      Assigned
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {selectedTrainerClient && (
                        <div className="p-4 rounded-2xl bg-white/[0.04] border border-[#F97316]/30 space-y-3">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="text-[11px] text-[#F97316] font-medium">
                                Selected Client Details
                              </p>
                              <h3 className="text-lg font-bold text-white">
                                {selectedTrainerClient.name}
                              </h3>
                              <p className="text-xs text-[#A1A1AA]">
                                {selectedTrainerClient.email}
                                {selectedTrainerClient.phone
                                  ? ` · ${selectedTrainerClient.phone}`
                                  : ''}
                              </p>
                            </div>
                            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/15 text-white tabular-nums">
                              {getMembershipExpiryInfo(selectedTrainerClient.expiryDate).label}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/8 text-[11px]">
                            <div>
                              <span className="text-[#A1A1AA] block">Plan</span>
                              <span className="text-white font-medium capitalize">
                                {selectedTrainerClient.membershipTier}
                              </span>
                            </div>
                            <div>
                              <span className="text-[#A1A1AA] block">Expiry Date</span>
                              <span className="text-white font-medium tabular-nums">
                                {selectedTrainerClient.expiryDate}
                              </span>
                            </div>
                            <div>
                              <span className="text-[#A1A1AA] block">Progress</span>
                              <span className="text-white font-medium tabular-nums">
                                {selectedClientWorkouts.length}W · {selectedClientDiets.length}D ·{' '}
                                {selectedClientProgress.length}P
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCheckIn(selectedClientTargetKey)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold btn-glass"
                          >
                            <CalendarCheck className="w-3.5 h-3.5 text-[#F97316]" />
                            <span>Mark Client Attendance Today</span>
                          </button>
                        </div>
                      )}

                      {/* Selected Client's Current Workout & Diet Plans */}
                      {selectedTrainerClient && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2.5">
                            <p className="text-xs font-semibold text-[#F97316] inline-flex items-center gap-1.5">
                              <Dumbbell className="w-3.5 h-3.5" /> Client Workout Plans (
                              {selectedClientWorkouts.length})
                            </p>
                            {selectedClientWorkouts.length === 0 ? (
                              <p className="text-xs text-[#A1A1AA]">
                                No workout plan assigned to {selectedTrainerClient.name} yet.
                              </p>
                            ) : (
                              selectedClientWorkouts.map((w) => (
                                <div
                                  key={w.id}
                                  className="text-xs border-t border-white/8 pt-2 space-y-1"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <p className="font-semibold text-white">{w.title}</p>
                                      <p className="text-[#F97316]">{w.focus}</p>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        aria-label={`Edit workout ${w.title}`}
                                        onClick={() => {
                                          setEditingWorkoutId(w.id);
                                          setWorkoutTitle(w.title);
                                          setWorkoutFocus(w.focus);
                                          setWorkoutNotes(w.notes || '');
                                        }}
                                        className="p-1 rounded border border-white/15 text-[#A1A1AA] hover:text-white"
                                      >
                                        <Pencil className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        aria-label={`Delete workout ${w.title}`}
                                        onClick={() => handleDeleteWorkout(w.id)}
                                        className="p-1 rounded border border-white/15 text-[#A1A1AA] hover:text-red-300"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                  {w.notes && (
                                    <p className="text-[#D4D4D8] whitespace-pre-line">{w.notes}</p>
                                  )}
                                </div>
                              ))
                            )}
                          </div>

                          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2.5">
                            <p className="text-xs font-semibold text-[#F97316] inline-flex items-center gap-1.5">
                              <Utensils className="w-3.5 h-3.5" /> Client Diet Plans (
                              {selectedClientDiets.length})
                            </p>
                            {selectedClientDiets.length === 0 ? (
                              <p className="text-xs text-[#A1A1AA]">
                                No diet plan assigned to {selectedTrainerClient.name} yet.
                              </p>
                            ) : (
                              selectedClientDiets.map((d) => (
                                <div
                                  key={d.id}
                                  className="text-xs border-t border-white/8 pt-2 space-y-1"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <p className="font-semibold text-white">{d.title}</p>
                                      <p className="text-[#F97316] tabular-nums">
                                        {d.dailyCalories} kcal · P {d.proteinG}g · C {d.carbsG}g · F{' '}
                                        {d.fatsG}g
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        aria-label={`Edit diet ${d.title}`}
                                        onClick={() => {
                                          setEditingDietId(d.id);
                                          setDietTitle(d.title);
                                          setDietCalories(d.dailyCalories);
                                          setDietProtein(d.proteinG);
                                          setDietCarbs(d.carbsG);
                                          setDietFats(d.fatsG);
                                          setDietNotes(d.notes || '');
                                        }}
                                        className="p-1 rounded border border-white/15 text-[#A1A1AA] hover:text-white"
                                      >
                                        <Pencil className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        aria-label={`Delete diet ${d.title}`}
                                        onClick={() => handleDeleteDiet(d.id)}
                                        className="p-1 rounded border border-white/15 text-[#A1A1AA] hover:text-red-300"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                  {d.notes && (
                                    <p className="text-[#D4D4D8] whitespace-pre-line">{d.notes}</p>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}

                      <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-white">
                            {editingWorkoutId ? 'Edit Workout Plan' : 'Assign Workout Plan'}
                          </h3>
                          {editingWorkoutId && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingWorkoutId(null);
                                setWorkoutNotes('');
                              }}
                              className="text-[11px] text-[#A1A1AA] hover:text-white"
                            >
                              Cancel Edit
                            </button>
                          )}
                        </div>
                        <div>
                          <label htmlFor="workout-title" className="block text-[10px] text-[#A1A1AA] mb-1">
                            Workout Title
                          </label>
                          <input
                            id="workout-title"
                            type="text"
                            value={workoutTitle}
                            onChange={(e) => setWorkoutTitle(e.target.value)}
                            placeholder="Workout Title (e.g. Push / Pull / Legs)"
                            className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="workout-focus" className="block text-[10px] text-[#A1A1AA] mb-1">
                            Primary Focus
                          </label>
                          <input
                            id="workout-focus"
                            type="text"
                            value={workoutFocus}
                            onChange={(e) => setWorkoutFocus(e.target.value)}
                            placeholder="Focus (e.g. Hypertrophy & Barbell Force)"
                            className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="workout-notes" className="block text-[10px] text-[#A1A1AA] mb-1">
                            Exercises, Sets, Reps &amp; Schedule
                          </label>
                          <textarea
                            id="workout-notes"
                            rows={3}
                            value={workoutNotes}
                            onChange={(e) => setWorkoutNotes(e.target.value)}
                            placeholder="Exercises, sets, reps & schedule (e.g. Mon: Bench 4x8, Squats 4x6...)"
                            className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none resize-y"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleSaveWorkout}
                          className="px-4 py-2 text-xs font-semibold btn-orange-glow"
                        >
                          {editingWorkoutId ? 'Update Workout Plan' : 'Save Workout Plan'}
                        </button>
                      </div>

                      <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-white">
                            {editingDietId ? 'Edit Diet Plan' : 'Assign Diet Plan'}
                          </h3>
                          {editingDietId && (
                            <button
                              type="button"
                              onClick={() => setEditingDietId(null)}
                              className="text-[11px] text-[#A1A1AA] hover:text-white"
                            >
                              Cancel Edit
                            </button>
                          )}
                        </div>
                        <div>
                          <label htmlFor="diet-title" className="block text-[10px] text-[#A1A1AA] mb-1">
                            Diet Plan Name
                          </label>
                          <input
                            id="diet-title"
                            type="text"
                            value={dietTitle}
                            onChange={(e) => setDietTitle(e.target.value)}
                            placeholder="Diet Plan Title"
                            className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none"
                          />
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          <div>
                            <label htmlFor="diet-calories" className="block text-[10px] text-[#A1A1AA] mb-1">
                              Calories (kcal)
                            </label>
                            <input
                              id="diet-calories"
                              type="number"
                              value={dietCalories}
                              onChange={(e) => setDietCalories(Number(e.target.value))}
                              className="w-full px-3 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white tabular-nums outline-none"
                            />
                          </div>
                          <div>
                            <label htmlFor="diet-protein" className="block text-[10px] text-[#A1A1AA] mb-1">
                              Protein (g)
                            </label>
                            <input
                              id="diet-protein"
                              type="number"
                              value={dietProtein}
                              onChange={(e) => setDietProtein(Number(e.target.value))}
                              className="w-full px-3 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white tabular-nums outline-none"
                            />
                          </div>
                          <div>
                            <label htmlFor="diet-carbs" className="block text-[10px] text-[#A1A1AA] mb-1">
                              Carbs (g)
                            </label>
                            <input
                              id="diet-carbs"
                              type="number"
                              value={dietCarbs}
                              onChange={(e) => setDietCarbs(Number(e.target.value))}
                              className="w-full px-3 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white tabular-nums outline-none"
                            />
                          </div>
                          <div>
                            <label htmlFor="diet-fats" className="block text-[10px] text-[#A1A1AA] mb-1">
                              Fats (g)
                            </label>
                            <input
                              id="diet-fats"
                              type="number"
                              value={dietFats}
                              onChange={(e) => setDietFats(Number(e.target.value))}
                              className="w-full px-3 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white tabular-nums outline-none"
                            />
                          </div>
                        </div>
                        <div>
                          <label htmlFor="diet-notes" className="block text-[10px] text-[#A1A1AA] mb-1">
                            Meal Breakdown &amp; Notes
                          </label>
                          <textarea
                            id="diet-notes"
                            rows={3}
                            value={dietNotes}
                            onChange={(e) => setDietNotes(e.target.value)}
                            placeholder="Meal breakdown (e.g. Breakfast: Oats & 4 egg whites, Lunch: 200g chicken + rice...)"
                            className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none resize-y"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleSaveDiet}
                          className="px-4 py-2 text-xs font-semibold btn-orange-glow"
                        >
                          {editingDietId ? 'Update Diet Plan' : 'Save Diet Plan'}
                        </button>
                      </div>

                      <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
                        <h3 className="text-sm font-semibold text-white">
                          Client Progress Log{selectedTrainerClient ? ` · ${selectedTrainerClient.name}` : ''}
                        </h3>
                        {selectedTrainerClient && (
                          <>
                            <MemberProgressChart logs={selectedClientProgress} />
                            {selectedClientProgress.length > 0 && (
                              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                                {[...selectedClientProgress].reverse().map((p) => (
                                  <div
                                    key={p.id}
                                    className="text-[11px] border-t border-white/8 pt-1.5 flex flex-wrap items-center justify-between gap-2"
                                  >
                                    <span className="text-white font-medium tabular-nums">
                                      {p.dateKey} · {p.weightKg} kg
                                      {p.notes ? ` — ${p.notes}` : ''}
                                    </span>
                                    <span className="text-[#A1A1AA] tabular-nums">
                                      S {p.squatKg ?? 0} · B {p.benchKg ?? 0} · D {p.deadliftKg ?? 0} kg
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </>
                        )}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          <div>
                            <label htmlFor="prog-weight" className="block text-[10px] text-[#A1A1AA] mb-1">
                              Weight (kg)
                            </label>
                            <input
                              id="prog-weight"
                              type="number"
                              value={progWeight}
                              onChange={(e) => setProgWeight(Number(e.target.value))}
                              className="w-full px-3 py-2 rounded-xl text-xs bg-black/45 border border-white/15 text-white tabular-nums outline-none"
                            />
                          </div>
                          <div>
                            <label htmlFor="prog-squat" className="block text-[10px] text-[#A1A1AA] mb-1">
                              Squat (kg)
                            </label>
                            <input
                              id="prog-squat"
                              type="number"
                              value={progSquat}
                              onChange={(e) => setProgSquat(Number(e.target.value))}
                              className="w-full px-3 py-2 rounded-xl text-xs bg-black/45 border border-white/15 text-white tabular-nums outline-none"
                            />
                          </div>
                          <div>
                            <label htmlFor="prog-bench" className="block text-[10px] text-[#A1A1AA] mb-1">
                              Bench (kg)
                            </label>
                            <input
                              id="prog-bench"
                              type="number"
                              value={progBench}
                              onChange={(e) => setProgBench(Number(e.target.value))}
                              className="w-full px-3 py-2 rounded-xl text-xs bg-black/45 border border-white/15 text-white tabular-nums outline-none"
                            />
                          </div>
                          <div>
                            <label htmlFor="prog-deadlift" className="block text-[10px] text-[#A1A1AA] mb-1">
                              Deadlift (kg)
                            </label>
                            <input
                              id="prog-deadlift"
                              type="number"
                              value={progDeadlift}
                              onChange={(e) => setProgDeadlift(Number(e.target.value))}
                              className="w-full px-3 py-2 rounded-xl text-xs bg-black/45 border border-white/15 text-white tabular-nums outline-none"
                            />
                          </div>
                        </div>
                        <input
                          aria-label="Progress check-in notes"
                          type="text"
                          value={progNotes}
                          onChange={(e) => setProgNotes(e.target.value)}
                          placeholder="Check-in notes (optional, e.g. Felt strong on top set)"
                          className="w-full px-3 py-2 rounded-xl text-xs bg-black/45 border border-white/15 text-white outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleSaveProgress}
                          disabled={!selectedTrainerClient}
                          className="px-4 py-2 text-xs font-semibold btn-orange-glow disabled:opacity-50"
                        >
                          Record Progress Check-In
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ADMIN PORTAL (Full Gym Clients/Trainers/Expiry/Email; NO Branding/Theme/Admin Assignment!) */}
                  {activeTab === 'admin' && isAdmin && (
                    <div className="space-y-6">
                      <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between text-xs gap-2">
                        <span className="text-[#A1A1AA]">
                          Branding, Theme, Fonts &amp; Admin Assignment ({config.branding.gymName})
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#F97316] shrink-0">
                          <Lock className="w-3 h-3" aria-hidden="true" /> Developer Only
                        </span>
                      </div>

                      <AdminGymManager
                        adminUid={user.uid}
                        clients={gymClients}
                        trainers={gymTrainers}
                        inquiries={inquiries}
                        onRefresh={loadPortalData}
                        onStatus={setStatusMsg}
                      />

                      <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
                        <h3 className="text-sm font-semibold text-white">Hero Video, Copy &amp; Offer</h3>
                        <input
                          aria-label="Hero MP4 or WebM URL"
                          type="url"
                          value={videoDraft}
                          onChange={(e) => setVideoDraft(e.target.value)}
                          placeholder="Hero MP4/WebM URL"
                          className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none"
                        />
                        <input
                          aria-label="Hero Heading"
                          type="text"
                          value={headingDraft}
                          onChange={(e) => setHeadingDraft(e.target.value)}
                          placeholder="Hero Heading"
                          className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none"
                        />
                        <textarea
                          aria-label="Hero Description"
                          rows={2}
                          value={descDraft}
                          onChange={(e) => setDescDraft(e.target.value)}
                          placeholder="Hero Description"
                          className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none resize-none"
                        />
                        <input
                          aria-label="Active Offer Banner"
                          type="text"
                          value={offerDraft}
                          onChange={(e) => setOfferDraft(e.target.value)}
                          placeholder="Active Offer (e.g. Zero Enrollment Fee This Week)"
                          className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleSaveAdminContent}
                          className="px-4 py-2 text-xs font-semibold btn-orange-glow"
                        >
                          Publish Hero &amp; Offer
                        </button>
                      </div>

                      <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-white inline-flex items-center gap-1.5">
                            <Mail className="w-4 h-4 text-[#F97316]" aria-hidden="true" /> Send
                            Notification (In-App + Gmail)
                          </h3>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full border ${
                              smtpStatus.configured
                                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                                : 'bg-amber-500/15 border-amber-400/35 text-amber-200'
                            }`}
                          >
                            {smtpStatus.configured
                              ? `Direct Gmail SMTP (${smtpStatus.from})`
                              : 'Gmail Compose Fallback (SMTP_USER/PASS not in .env)'}
                          </span>
                        </div>
                        <select
                          aria-label="Notification Recipient"
                          value={notifTarget}
                          onChange={(e) => setNotifTarget(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl text-sm bg-[#09090B] border border-white/15 text-white outline-none"
                        >
                          <option value="all">All Clients &amp; Trainers</option>
                          <option value="all-clients">All Clients ({gymClients.length})</option>
                          <option value="all-trainers">All Trainers ({gymTrainers.length})</option>
                          {gymClients.length > 0 && (
                            <optgroup label="Specific Client">
                              {gymClients.map((c) => (
                                <option key={`c-${c.id}`} value={`client:${c.id}`}>
                                  Client: {c.name} ({c.email})
                                </option>
                              ))}
                            </optgroup>
                          )}
                          {gymTrainers.length > 0 && (
                            <optgroup label="Specific Trainer">
                              {gymTrainers.map((t) => (
                                <option key={`t-${t.id}`} value={`trainer:${t.id}`}>
                                  Trainer: {t.name} ({t.email})
                                </option>
                              ))}
                            </optgroup>
                          )}
                        </select>
                        <input
                          aria-label="Announcement Title"
                          type="text"
                          value={notifTitle}
                          onChange={(e) => setNotifTitle(e.target.value)}
                          placeholder="Notification Subject / Title"
                          className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none"
                        />
                        <textarea
                          aria-label="Announcement Body"
                          rows={2}
                          value={notifBody}
                          onChange={(e) => setNotifBody(e.target.value)}
                          placeholder="Message to send in-app and via Gmail..."
                          className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none resize-none"
                        />
                        <label className="flex items-center gap-2 text-xs text-[#D4D4D8] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notifSendGmail}
                            onChange={(e) => setNotifSendGmail(e.target.checked)}
                            className="accent-[#F97316]"
                          />
                          <span>Also open Gmail pre-filled with recipient email(s)</span>
                        </label>
                        <button
                          type="button"
                          onClick={handleSendNotification}
                          className="px-4 py-2 text-xs font-semibold btn-orange-glow"
                        >
                          {notifSendGmail ? 'Send Notification & Open Gmail' : 'Send Notification'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* DEVELOPER PORTAL (Exclusive Full Control Panel, Admin Assignment & Branding) */}
                  {activeTab === 'developer' && isDeveloper && (
                    <div className="space-y-5">
                      {onOpenDeveloperPanel && (
                        <div className="p-4 rounded-2xl bg-[#EA580C]/10 border border-[#F97316]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h3 className="text-sm font-semibold text-white">
                              Full Developer Control Panel
                            </h3>
                            <p className="text-xs text-[#D4D4D8] mt-0.5">
                              Configure all 16 live site sections: Branding, Theme, Fonts, Hero,
                              Navigation, Footer, Widgets, Animations, SEO, Backup &amp; Integrations.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenDeveloperPanel(user, role)}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold btn-orange-glow whitespace-nowrap shrink-0"
                          >
                            <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Open Control Panel</span>
                          </button>
                        </div>
                      )}

                      <DeveloperAdminManager developerUid={user.uid} onStatus={setStatusMsg} />

                      <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/12 space-y-3">
                        <h3 className="text-sm font-semibold text-white">Quick Brand Update</h3>
                        <input
                          aria-label="Gym Wordmark"
                          type="text"
                          value={devGymName}
                          onChange={(e) => setDevGymName(e.target.value)}
                          placeholder="Gym Wordmark"
                          className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none"
                        />
                        <input
                          aria-label="Full Legal Name"
                          type="text"
                          value={devFullName}
                          onChange={(e) => setDevFullName(e.target.value)}
                          placeholder="Full Legal Name"
                          className="w-full px-3.5 py-2 rounded-xl text-sm bg-black/45 border border-white/15 text-white outline-none"
                        />
                        <select
                          aria-label="Logo Mark Variant"
                          value={devLogoVariant}
                          onChange={(e) =>
                            setDevLogoVariant(
                              e.target.value as 'vantage-chevron' | 'vantage-monolith' | 'vantage-pulse'
                            )
                          }
                          className="w-full px-3.5 py-2 rounded-xl text-sm bg-[#09090B] border border-white/15 text-white outline-none"
                        >
                          <option value="vantage-chevron">Chevron Mark (Active)</option>
                          <option value="vantage-monolith">Monolith Mark</option>
                          <option value="vantage-pulse">Pulse Mark</option>
                        </select>
                        <button
                          type="button"
                          onClick={handleSaveDevBrand}
                          className="px-4 py-2 text-xs font-semibold btn-orange-glow"
                        >
                          Save Brand Configuration
                        </button>
                      </div>

                      <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2 text-xs">
                        <h3 className="font-semibold text-white">Environment Readiness</h3>
                        <div className="flex justify-between text-[#A1A1AA]">
                          <span>Firebase Auth &amp; Firestore</span>
                          <span className="text-[#F97316]">Connected</span>
                        </div>
                        <div className="flex justify-between text-[#A1A1AA]">
                          <span>Payment Gateway (Razorpay)</span>
                          <span>Disabled (no env keys needed)</span>
                        </div>
                        <div className="flex justify-between text-[#A1A1AA]">
                          <span>AI Endpoints</span>
                          <span>Ready for future activation</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
