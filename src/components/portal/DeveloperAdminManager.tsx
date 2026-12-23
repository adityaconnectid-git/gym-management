import { useEffect, useState } from 'react';
import { ShieldCheck, Trash2, UserX } from 'lucide-react';
import {
  BOOTSTRAP_DEVELOPER_EMAIL,
  createAdminInvite,
  deleteAdminInvite,
  fetchActiveAdminUsers,
  fetchAdminInvites,
  updateUserRole,
  type AdminInviteRecord,
  type UserProfileRecord,
} from '@/src/services/firestoreService';

interface DeveloperAdminManagerProps {
  developerUid: string;
  onStatus: (msg: string) => void;
}

const inputCls =
  'w-full px-3 py-2 rounded-xl text-xs bg-black/45 border border-white/15 text-white placeholder:text-[#71717A] focus:border-[#F97316] outline-none transition-colors';

export function DeveloperAdminManager({ developerUid, onStatus }: DeveloperAdminManagerProps) {
  const [activeAdmins, setActiveAdmins] = useState<UserProfileRecord[]>([]);
  const [invites, setInvites] = useState<AdminInviteRecord[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteLabel, setInviteLabel] = useState('');
  const [busy, setBusy] = useState(false);

  const loadAdmins = async () => {
    try {
      const [admins, inv] = await Promise.all([
        fetchActiveAdminUsers(),
        fetchAdminInvites(),
      ]);
      setActiveAdmins(admins);
      setInvites(inv);
    } catch {
      onStatus('Unable to load Admin list.');
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const handleAddInvite = async () => {
    const cleanEmail = inviteEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^/\s@]+@[^/\s@]+\.[^/\s@]+$/.test(cleanEmail)) {
      onStatus('Enter a valid email address to assign as Admin.');
      return;
    }
    if (cleanEmail === BOOTSTRAP_DEVELOPER_EMAIL) {
      onStatus('That email is already the primary Developer account.');
      return;
    }
    setBusy(true);
    try {
      await createAdminInvite(developerUid, cleanEmail, inviteLabel);
      setInviteEmail('');
      setInviteLabel('');
      onStatus(
        `${cleanEmail} is now assigned as Admin. When they sign in with Google, only the Admin dashboard will open automatically.`
      );
      await loadAdmins();
    } catch {
      onStatus('Could not save Admin assignment.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteInvite = async (emailId: string) => {
    setBusy(true);
    try {
      await deleteAdminInvite(emailId);
      onStatus(`Removed Admin assignment for ${emailId}.`);
      await loadAdmins();
    } catch {
      onStatus('Could not remove Admin assignment.');
    } finally {
      setBusy(false);
    }
  };

  const handleRevokeAdmin = async (admin: UserProfileRecord) => {
    setBusy(true);
    try {
      await updateUserRole(admin.uid, 'member');
      onStatus(
        `Revoked Admin access for ${admin.displayName}. Also remove their email above so they cannot re-claim Admin on next login.`
      );
      await loadAdmins();
    } catch {
      onStatus('Could not revoke Admin access.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Add Admin by Email */}
      <div className="p-4 rounded-2xl bg-white/[0.04] border border-[#F97316]/35 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-white inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
            <span>Add / Assign Admin</span>
          </h3>
          <span className="text-[10px] text-[#F97316] uppercase tracking-wider">Developer Only</span>
        </div>
        <p className="text-xs text-[#A1A1AA] leading-relaxed">
          Enter the Google email of any person you want to make an Admin. When they sign in, their
          account opens directly as <strong className="text-white">Admin only</strong> (never as a
          member). Clients and trainers remain visible exclusively to Admins.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            aria-label="Admin email address"
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="admin@email.com"
            className={inputCls}
          />
          <input
            aria-label="Admin label or name"
            type="text"
            value={inviteLabel}
            onChange={(e) => setInviteLabel(e.target.value)}
            placeholder="Admin name / label (optional)"
            className={inputCls}
          />
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={handleAddInvite}
          className="px-4 py-2 text-xs font-semibold btn-orange-glow disabled:opacity-60"
        >
          Assign as Admin
        </button>

        {invites.length > 0 && (
          <div className="pt-3 border-t border-white/10 space-y-2">
            <p className="text-[11px] font-medium text-[#D4D4D8]">
              Assigned Admin Emails ({invites.length})
            </p>
            {invites.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-black/35 border border-white/10 text-xs"
              >
                <div className="min-w-0">
                  <span className="text-white font-medium">{inv.displayLabel}</span>
                  <span className="text-[#A1A1AA] ml-2 break-all">{inv.email}</span>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  aria-label={`Remove admin assignment for ${inv.email}`}
                  onClick={() => handleDeleteInvite(inv.id)}
                  className="text-[#A1A1AA] hover:text-red-300 transition-colors shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Admin Accounts ONLY (No clients or trainers shown to Developer) */}
      <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
        <h3 className="text-sm font-semibold text-white">
          Active Admin Accounts ({activeAdmins.length})
        </h3>
        {activeAdmins.length === 0 ? (
          <p className="text-xs text-[#A1A1AA]">
            No Admins have signed in yet. Once an assigned Admin email signs in with Google, they
            appear here.
          </p>
        ) : (
          <div className="space-y-2">
            {activeAdmins.map((admin) => (
              <div
                key={admin.uid}
                className="p-3 rounded-xl bg-black/35 border border-white/10 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-semibold text-white">{admin.displayName}</p>
                  <p className="text-[10px] text-[#A1A1AA] font-mono">
                    ID: {admin.uid.slice(0, 12)}… · <span className="text-[#F97316]">ADMIN</span>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleRevokeAdmin(admin)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-red-500/12 border border-red-400/35 text-red-200 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                >
                  <UserX className="w-3 h-3" aria-hidden="true" />
                  <span>Revoke Admin</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
