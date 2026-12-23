import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Inbox,
  Mail,
  Send,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  createGymClient,
  createGymTrainer,
  createNotification,
  deleteGymClient,
  deleteGymTrainer,
  deleteInquiry,
  updateGymClient,
  updateInquiryStatus,
  type GymClientRecord,
  type GymTrainerRecord,
  type PublicInquiryRecord,
} from '@/src/services/firestoreService';
import {
  buildMembershipEmailDraft,
  getMembershipExpiryInfo,
  type EmailDraftResult,
} from '@/src/utils/emailDrafts';
import { sendEmailToInboxOrGmail } from '@/src/utils/emailDelivery';
import { useSiteConfig } from '@/src/context/SiteConfigContext';

interface AdminGymManagerProps {
  adminUid: string;
  clients: GymClientRecord[];
  trainers: GymTrainerRecord[];
  inquiries: PublicInquiryRecord[];
  onRefresh: () => Promise<void>;
  onStatus: (msg: string) => void;
}

type AdminSubTab = 'clients' | 'expiring' | 'trainers' | 'inquiries';

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const inputCls =
  'w-full px-3 py-2 rounded-xl text-xs bg-black/45 border border-white/15 text-white placeholder:text-[#71717A] focus:border-[#F97316] outline-none transition-colors';

export function AdminGymManager({
  adminUid,
  clients,
  trainers,
  inquiries,
  onRefresh,
  onStatus,
}: AdminGymManagerProps) {
  const { config } = useSiteConfig();
  const [subTab, setSubTab] = useState<AdminSubTab>('clients');
  const [busy, setBusy] = useState(false);

  // Add client form
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cTier, setCTier] = useState<'essential' | 'performance' | 'founders'>('performance');
  const [cStart, setCStart] = useState(addDaysIso(0));
  const [cExpiry, setCExpiry] = useState(addDaysIso(30));
  const [cTrainerId, setCTrainerId] = useState('');

  // Add trainer form
  const [tName, setTName] = useState('');
  const [tEmail, setTEmail] = useState('');
  const [tPhone, setTPhone] = useState('');
  const [tSpecialty, setTSpecialty] = useState('Strength & Conditioning');

  // Professional renewal email modal state
  const [emailModal, setEmailModal] = useState<{
    client: GymClientRecord;
    subject: string;
    body: string;
    draft: EmailDraftResult;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const enrichedClients = useMemo(
    () =>
      clients
        .map((client) => ({
          client,
          expiry: getMembershipExpiryInfo(client.expiryDate),
        }))
        .sort((a, b) => a.expiry.daysRemaining - b.expiry.daysRemaining),
    [clients]
  );

  const stats = useMemo(() => {
    let expired = 0;
    let expiringSoon = 0;
    let active = 0;
    for (const item of enrichedClients) {
      if (item.expiry.status === 'expired') expired++;
      else if (item.expiry.status === 'expiring-soon') expiringSoon++;
      else active++;
    }
    return {
      totalClients: clients.length,
      expired,
      expiringSoon,
      active,
      totalTrainers: trainers.length,
    };
  }, [enrichedClients, clients.length, trainers.length]);

  const urgentClients = useMemo(
    () =>
      enrichedClients.filter(
        (item) => item.expiry.status === 'expired' || item.expiry.status === 'expiring-soon'
      ),
    [enrichedClients]
  );

  const handleAddClient = async () => {
    if (!cName.trim() || !cEmail.trim() || !cExpiry) {
      onStatus('Please enter client name, email, and expiry date.');
      return;
    }
    setBusy(true);
    try {
      const assignedTrainer = trainers.find((t) => t.id === cTrainerId);
      await createGymClient(adminUid, {
        name: cName,
        email: cEmail,
        phone: cPhone,
        membershipTier: cTier,
        startDate: cStart || addDaysIso(0),
        expiryDate: cExpiry,
        assignedTrainerId: assignedTrainer?.linkedUid || assignedTrainer?.id || '',
        assignedTrainerName: assignedTrainer?.name || '',
        assignedTrainerEmail: assignedTrainer?.email || '',
        notes: '',
      });
      setCName('');
      setCEmail('');
      setCPhone('');
      setCTrainerId('');
      setCExpiry(addDaysIso(30));
      onStatus('Client added successfully.');
      await onRefresh();
    } catch {
      onStatus('Could not add client. Check permissions and email format.');
    } finally {
      setBusy(false);
    }
  };

  const handleAssignTrainer = async (client: GymClientRecord, trainerId: string) => {
    const trainer = trainers.find((t) => t.id === trainerId);
    try {
      await updateGymClient(client.id, {
        assignedTrainerId: trainer?.linkedUid || trainer?.id || '',
        assignedTrainerName: trainer?.name || '',
        assignedTrainerEmail: trainer?.email || '',
      });
      onStatus(
        trainer
          ? `Assigned ${trainer.name} to ${client.name}.`
          : `Unassigned trainer from ${client.name}.`
      );
      await onRefresh();
    } catch {
      onStatus('Unable to update trainer assignment.');
    }
  };

  const handleRemoveClient = async (client: GymClientRecord) => {
    setBusy(true);
    try {
      await deleteGymClient(client.id);
      onStatus(`Removed client ${client.name}.`);
      await onRefresh();
    } catch {
      onStatus('Unable to remove client.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddTrainer = async () => {
    if (!tName.trim() || !tEmail.trim() || !tSpecialty.trim()) {
      onStatus('Please enter trainer name, email, and specialty.');
      return;
    }
    setBusy(true);
    try {
      await createGymTrainer(adminUid, {
        name: tName,
        email: tEmail,
        phone: tPhone,
        specialty: tSpecialty,
        status: 'active',
      });
      setTName('');
      setTEmail('');
      setTPhone('');
      onStatus('Trainer added successfully.');
      await onRefresh();
    } catch {
      onStatus('Could not add trainer.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveTrainer = async (trainer: GymTrainerRecord) => {
    setBusy(true);
    try {
      await deleteGymTrainer(trainer.id, trainer.email);
      onStatus(`Removed trainer ${trainer.name}.`);
      await onRefresh();
    } catch {
      onStatus('Unable to remove trainer.');
    } finally {
      setBusy(false);
    }
  };

  const handleInquiryStatusChange = async (
    inq: PublicInquiryRecord,
    nextStatus: 'new' | 'contacted' | 'closed'
  ) => {
    try {
      await updateInquiryStatus(inq.id, nextStatus);
      onStatus(`Updated ${inq.name}'s inquiry status to ${nextStatus}.`);
      await onRefresh();
    } catch {
      onStatus('Unable to update inquiry status.');
    }
  };

  const handleDeleteInquiry = async (inq: PublicInquiryRecord) => {
    setBusy(true);
    try {
      await deleteInquiry(inq.id);
      onStatus(`Removed inquiry from ${inq.name}.`);
      await onRefresh();
    } catch {
      onStatus('Unable to remove inquiry.');
    } finally {
      setBusy(false);
    }
  };

  const handleConvertInquiryToClient = (inq: PublicInquiryRecord) => {
    setCName(inq.name);
    setCEmail(inq.email);
    setCPhone(inq.phone || '');
    setSubTab('clients');
    onStatus(`Pre-filled new client form from ${inq.name}'s landing page submission.`);
  };

  const openGmailCompose = (toEmail: string, subject: string, body: string) => {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      toEmail
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  };

  const openEmailComposer = (client: GymClientRecord) => {
    const draft = buildMembershipEmailDraft(
      client,
      config.branding.fullName,
      config.contact.email,
      config.contact.phone
    );
    setCopied(false);
    setEmailModal({
      client,
      subject: draft.subject,
      body: draft.body,
      draft,
    });
  };

  const handleSendReminder = async (viaGmail = false) => {
    if (!emailModal) return;
    setBusy(true);
    try {
      // Save in-app reminder notification (matched to client UID if linked, else client doc ID)
      await createNotification(adminUid, {
        recipientUid: emailModal.client.linkedUid || emailModal.client.id,
        title: emailModal.subject.slice(0, 120),
        body: emailModal.body.slice(0, 500),
        category: 'billing',
      });
      await updateGymClient(emailModal.client.id, {
        lastReminderAt: new Date().toISOString(),
      });

      if (viaGmail) {
        const result = await sendEmailToInboxOrGmail({
          to: [emailModal.client.email],
          subject: emailModal.subject,
          body: emailModal.body,
          fromName: config.branding.fullName,
          openGmailFallback: true,
        });
        onStatus(
          result.deliveredDirectly
            ? `Email sent directly to ${emailModal.client.email}'s Gmail inbox & reminder logged.`
            : `Gmail Compose opened for ${emailModal.client.email} (set SMTP_USER & SMTP_PASS in .env for automatic background delivery) & reminder logged.`
        );
      } else {
        const mailtoLink = `mailto:${encodeURIComponent(
          emailModal.client.email
        )}?subject=${encodeURIComponent(emailModal.subject)}&body=${encodeURIComponent(
          emailModal.body
        )}`;
        const a = document.createElement('a');
        a.href = mailtoLink;
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        a.remove();
        onStatus(
          `Email app opened for ${emailModal.client.email} and reminder logged.`
        );
      }
      setEmailModal(null);
      await onRefresh();
    } catch {
      onStatus('Could not log renewal reminder.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyDraft = async () => {
    if (!emailModal) return;
    try {
      await navigator.clipboard.writeText(
        `To: ${emailModal.client.email}\nSubject: ${emailModal.subject}\n\n${emailModal.body}`
      );
      setCopied(true);
    } catch {
      onStatus('Copy blocked by browser clipboard settings.');
    }
  };

  const listToRender = subTab === 'expiring' ? urgentClients : enrichedClients;

  return (
    <div className="space-y-5">
      {/* Gym KPI Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
          <p className="text-[11px] text-[#A1A1AA]">Clients</p>
          <p className="text-2xl font-bold text-white tabular-nums mt-0.5">{stats.totalClients}</p>
        </div>
        <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
          <p className="text-[11px] text-[#A1A1AA]">Active</p>
          <p className="text-2xl font-bold text-emerald-400 tabular-nums mt-0.5">{stats.active}</p>
        </div>
        <div className="p-3 rounded-xl bg-[#EA580C]/12 border border-[#F97316]/35">
          <p className="text-[11px] text-[#F97316]">Expiring ≤7d</p>
          <p className="text-2xl font-bold text-[#F97316] tabular-nums mt-0.5">
            {stats.expiringSoon}
          </p>
        </div>
        <div className="p-3 rounded-xl bg-red-500/12 border border-red-400/35">
          <p className="text-[11px] text-red-300">Expired</p>
          <p className="text-2xl font-bold text-red-300 tabular-nums mt-0.5">{stats.expired}</p>
        </div>
        <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 col-span-2 sm:col-span-1">
          <p className="text-[11px] text-[#A1A1AA]">Trainers</p>
          <p className="text-2xl font-bold text-white tabular-nums mt-0.5">{stats.totalTrainers}</p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'clients', label: `All Clients (${stats.totalClients})` },
            {
              id: 'expiring',
              label: `Expiring / Expired (${stats.expiringSoon + stats.expired})`,
            },
            { id: 'trainers', label: `Trainers (${stats.totalTrainers})` },
            {
              id: 'inquiries',
              label: `Landing Leads (${inquiries.length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === tab.id
                ? 'bg-[#EA580C] text-white'
                : 'bg-white/[0.05] text-[#D4D4D8] border border-white/10 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CLIENTS & EXPIRING TABS */}
      {(subTab === 'clients' || subTab === 'expiring') && (
        <div className="space-y-4">
          {subTab === 'clients' && (
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
              <p className="text-xs font-semibold text-white inline-flex items-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
                <span>Add New Client</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  aria-label="Client full name"
                  type="text"
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  placeholder="Client full name *"
                  className={inputCls}
                />
                <input
                  aria-label="Client email address"
                  type="email"
                  value={cEmail}
                  onChange={(e) => setCEmail(e.target.value)}
                  placeholder="Client email *"
                  className={inputCls}
                />
                <input
                  aria-label="Client phone number"
                  type="tel"
                  value={cPhone}
                  onChange={(e) => setCPhone(e.target.value)}
                  placeholder="Phone number"
                  className={inputCls}
                />
                <select
                  aria-label="Client membership tier"
                  value={cTier}
                  onChange={(e) =>
                    setCTier(e.target.value as 'essential' | 'performance' | 'founders')
                  }
                  className="w-full px-3 py-2 rounded-xl text-xs bg-[#09090B] border border-white/15 text-white outline-none"
                >
                  <option value="essential">Essential Plan</option>
                  <option value="performance">Performance Plan</option>
                  <option value="founders">Founders Plan</option>
                </select>
                <div>
                  <label htmlFor="new-client-start" className="block text-[10px] text-[#A1A1AA] mb-1">
                    Start Date
                  </label>
                  <input
                    id="new-client-start"
                    type="date"
                    value={cStart}
                    onChange={(e) => setCStart(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="new-client-expiry" className="block text-[10px] text-[#A1A1AA] mb-1">
                    Expiry Date *
                  </label>
                  <input
                    id="new-client-expiry"
                    type="date"
                    value={cExpiry}
                    onChange={(e) => setCExpiry(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <select
                  aria-label="Assign trainer to new client"
                  value={cTrainerId}
                  onChange={(e) => setCTrainerId(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl text-xs bg-[#09090B] border border-white/15 text-white outline-none"
                >
                  <option value="">No trainer assigned yet</option>
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id}>
                      Trainer: {t.name} ({t.specialty})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleAddClient}
                  className="px-4 py-2 text-xs font-semibold btn-orange-glow whitespace-nowrap disabled:opacity-60"
                >
                  Add Client
                </button>
              </div>
            </div>
          )}

          {/* Client Directory List */}
          <div className="space-y-2.5">
            {listToRender.length === 0 ? (
              <div className="p-5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-[#A1A1AA] text-center">
                {subTab === 'expiring'
                  ? 'No clients are currently expired or expiring within 7 days.'
                  : 'No clients added yet. Add your first client above.'}
              </div>
            ) : (
              listToRender.map(({ client, expiry }) => {
                const badgeClass =
                  expiry.status === 'expired'
                    ? 'bg-red-500/15 text-red-300 border-red-400/35'
                    : expiry.status === 'expiring-soon'
                      ? 'bg-[#EA580C]/20 text-[#F97316] border-[#F97316]/40'
                      : 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30';

                const matchedTrainerId =
                  trainers.find(
                    (t) =>
                      t.linkedUid === client.assignedTrainerId ||
                      t.id === client.assignedTrainerId ||
                      (client.assignedTrainerEmail && t.email === client.assignedTrainerEmail)
                  )?.id || '';

                return (
                  <div
                    key={client.id}
                    className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-white">{client.name}</p>
                        <p className="text-[11px] text-[#A1A1AA]">
                          {client.email}
                          {client.phone ? ` · ${client.phone}` : ''}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold tabular-nums ${badgeClass}`}
                      >
                        {expiry.status !== 'active' && (
                          <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{expiry.label}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#D4D4D8]">
                      <span className="capitalize tabular-nums">
                        {client.membershipTier} · Expires {client.expiryDate}
                      </span>
                      {client.lastReminderAt && (
                        <span className="text-[#A1A1AA]">
                          Reminded {new Date(client.lastReminderAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/8">
                      <select
                        aria-label={`Assign trainer to ${client.name}`}
                        value={matchedTrainerId}
                        onChange={(e) => handleAssignTrainer(client, e.target.value)}
                        className="flex-1 min-w-[150px] px-2.5 py-1.5 rounded-lg text-[11px] bg-[#09090B] border border-white/15 text-white outline-none"
                      >
                        <option value="">Unassigned Trainer</option>
                        {trainers.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => openEmailComposer(client)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[#EA580C]/20 border border-[#F97316]/40 text-[#F97316] hover:bg-[#EA580C] hover:text-white transition-colors"
                      >
                        <Mail className="w-3 h-3" aria-hidden="true" />
                        <span>Email Reminder</span>
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleRemoveClient(client)}
                        aria-label={`Remove client ${client.name}`}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-white/15 text-[#A1A1AA] hover:text-red-300 hover:border-red-400/40 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TRAINERS TAB */}
      {subTab === 'trainers' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
            <p className="text-xs font-semibold text-white inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
              <span>Add New Trainer</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                aria-label="Trainer full name"
                type="text"
                value={tName}
                onChange={(e) => setTName(e.target.value)}
                placeholder="Trainer full name *"
                className={inputCls}
              />
              <input
                aria-label="Trainer email address"
                type="email"
                value={tEmail}
                onChange={(e) => setTEmail(e.target.value)}
                placeholder="Trainer email *"
                className={inputCls}
              />
              <input
                aria-label="Trainer phone number"
                type="tel"
                value={tPhone}
                onChange={(e) => setTPhone(e.target.value)}
                placeholder="Phone number"
                className={inputCls}
              />
              <input
                aria-label="Trainer specialty"
                type="text"
                value={tSpecialty}
                onChange={(e) => setTSpecialty(e.target.value)}
                placeholder="Specialty (e.g. Strength)"
                className={inputCls}
              />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleAddTrainer}
              className="px-4 py-2 text-xs font-semibold btn-orange-glow disabled:opacity-60"
            >
              Add Trainer
            </button>
          </div>

          <div className="space-y-2.5">
            {trainers.length === 0 ? (
              <div className="p-5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-[#A1A1AA] text-center">
                No trainers added yet.
              </div>
            ) : (
              trainers.map((trainer) => {
                const count = clients.filter(
                  (c) =>
                    c.assignedTrainerEmail === trainer.email ||
                    c.assignedTrainerId === trainer.id ||
                    (trainer.linkedUid && c.assignedTrainerId === trainer.linkedUid)
                ).length;

                return (
                  <div
                    key={trainer.id}
                    className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">{trainer.name}</p>
                      <p className="text-[11px] text-[#A1A1AA]">
                        {trainer.specialty} · {trainer.email}
                      </p>
                      <p className="text-[11px] text-[#F97316] mt-0.5 tabular-nums">
                        {count} assigned {count === 1 ? 'client' : 'clients'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRemoveTrainer(trainer)}
                      aria-label={`Remove trainer ${trainer.name}`}
                      className="inline-flex items-center justify-center p-2 rounded-lg border border-white/15 text-[#A1A1AA] hover:text-red-300 hover:border-red-400/40 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* LANDING PAGE LEADS & INQUIRIES TAB */}
      {subTab === 'inquiries' && (
        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-white inline-flex items-center gap-1.5">
                <Inbox className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
                <span>Landing Page Submissions &amp; Tour Requests</span>
              </p>
              <p className="text-[11px] text-[#A1A1AA] mt-0.5">
                All contact forms, tour bookings, and membership requests submitted on the main
                landing page appear here.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#F97316] tabular-nums">
              {inquiries.filter((i) => i.status === 'new').length} new
            </span>
          </div>

          {inquiries.length === 0 ? (
            <div className="p-5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-[#A1A1AA] text-center">
              No landing page submissions yet.
            </div>
          ) : (
            inquiries.map((inq) => {
              const statusBadge =
                inq.status === 'new'
                  ? 'bg-[#EA580C]/20 text-[#F97316] border-[#F97316]/40'
                  : inq.status === 'contacted'
                    ? 'bg-sky-500/15 text-sky-300 border-sky-400/35'
                    : 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30';

              return (
                <div
                  key={inq.id}
                  className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-white">{inq.name}</p>
                      <p className="text-[11px] text-[#A1A1AA]">
                        {inq.email}
                        {inq.phone ? ` · ${inq.phone}` : ''}
                      </p>
                      <p className="text-[11px] text-[#F97316] mt-0.5 font-medium">
                        {inq.interest}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold capitalize ${statusBadge}`}
                    >
                      {inq.status}
                    </span>
                  </div>

                  {inq.message && (
                    <p className="text-xs text-[#D4D4D8] bg-black/35 border border-white/8 rounded-lg px-3 py-2 leading-relaxed">
                      {inq.message}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/8">
                    <select
                      aria-label={`Status for ${inq.name}`}
                      value={inq.status}
                      onChange={(e) =>
                        handleInquiryStatusChange(
                          inq,
                          e.target.value as 'new' | 'contacted' | 'closed'
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg text-[11px] bg-[#09090B] border border-white/15 text-white outline-none"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="closed">Closed</option>
                    </select>

                    <button
                      type="button"
                      onClick={() =>
                        openGmailCompose(
                          inq.email,
                          `Regarding your ${config.branding.fullName} inquiry (${inq.interest})`,
                          `Hi ${inq.name},\n\nThank you for reaching out to ${config.branding.fullName} regarding ${inq.interest}.\n\nBest regards,\n${config.branding.fullName}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[#EA580C]/20 border border-[#F97316]/40 text-[#F97316] hover:bg-[#EA580C] hover:text-white transition-colors"
                    >
                      <Mail className="w-3 h-3" aria-hidden="true" />
                      <span>Reply in Gmail</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleConvertInquiryToClient(inq)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-white/[0.06] border border-white/15 text-white hover:border-[#F97316]/50 transition-colors"
                    >
                      <UserCheck className="w-3 h-3 text-[#F97316]" aria-hidden="true" />
                      <span>Add as Client</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeleteInquiry(inq)}
                      aria-label={`Delete inquiry from ${inq.name}`}
                      className="ml-auto inline-flex items-center justify-center p-1.5 rounded-lg border border-white/15 text-[#A1A1AA] hover:text-red-300 hover:border-red-400/40 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Professional Renewal Email Composer */}
      {emailModal && (
        <div
          className="fixed inset-0 z-[70] bg-black/82 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Draft renewal email"
          onClick={() => setEmailModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#111113] border border-[#F97316]/40 shadow-[0_24px_70px_rgba(0,0,0,0.75)] p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium text-[#F97316]">
                  Professional Renewal Reminder Draft
                </p>
                <h3 className="text-lg font-bold text-white mt-0.5">
                  To: {emailModal.client.name} ({emailModal.client.email})
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close email composer"
                onClick={() => setEmailModal(null)}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center border border-white/15 text-[#A1A1AA] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="email-subject" className="block text-[11px] text-[#D4D4D8] mb-1">
                  Subject
                </label>
                <input
                  id="email-subject"
                  type="text"
                  value={emailModal.subject}
                  onChange={(e) =>
                    setEmailModal((prev) =>
                      prev ? { ...prev, subject: e.target.value } : null
                    )
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="email-body" className="block text-[11px] text-[#D4D4D8] mb-1">
                  Email Message
                </label>
                <textarea
                  id="email-body"
                  rows={10}
                  value={emailModal.body}
                  onChange={(e) =>
                    setEmailModal((prev) => (prev ? { ...prev, body: e.target.value } : null))
                  }
                  className={`${inputCls} resize-y leading-relaxed`}
                />
              </div>
            </div>

            <p className="text-[11px] text-[#A1A1AA]">
              Clicking send logs the reminder and opens your email app pre-filled with this
              professional draft. Automated background email delivery can be connected server-side
              later.
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleCopyDraft}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold btn-glass"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Draft'}</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleSendReminder(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold btn-glass disabled:opacity-60"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Email App</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleSendReminder(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold btn-orange-glow disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Send via Gmail</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
