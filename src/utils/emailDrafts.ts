import type { GymClientRecord } from '@/src/services/firestoreService';

export type ExpiryStatus = 'expired' | 'expiring-soon' | 'active';

export interface ExpiryInfo {
  status: ExpiryStatus;
  daysRemaining: number;
  label: string;
}

export function getMembershipExpiryInfo(expiryDate: string): ExpiryInfo {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parts = expiryDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return { status: 'active', daysRemaining: 0, label: 'No expiry date' };
  }

  const expiry = new Date(parts[0], parts[1] - 1, parts[2]);
  expiry.setHours(0, 0, 0, 0);

  const diffMs = expiry.getTime() - today.getTime();
  const daysRemaining = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (daysRemaining < 0) {
    const overdue = Math.abs(daysRemaining);
    return {
      status: 'expired',
      daysRemaining,
      label: overdue === 1 ? 'Expired 1 day ago' : `Expired ${overdue} days ago`,
    };
  }

  if (daysRemaining === 0) {
    return {
      status: 'expiring-soon',
      daysRemaining: 0,
      label: 'Expires today',
    };
  }

  if (daysRemaining <= 7) {
    return {
      status: 'expiring-soon',
      daysRemaining,
      label: daysRemaining === 1 ? 'Expires in 1 day' : `Expires in ${daysRemaining} days`,
    };
  }

  return {
    status: 'active',
    daysRemaining,
    label: `${daysRemaining} days remaining`,
  };
}

export interface EmailDraftResult {
  subject: string;
  body: string;
  mailtoUrl: string;
  status: ExpiryStatus;
}

function formatReadableDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return isoDate;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function buildMembershipEmailDraft(
  client: Pick<GymClientRecord, 'name' | 'email' | 'membershipTier' | 'expiryDate'>,
  clubName: string,
  conciergeEmail: string,
  conciergePhone: string
): EmailDraftResult {
  const info = getMembershipExpiryInfo(client.expiryDate);
  const firstName = (client.name || 'Member').trim().split(/\s+/)[0];
  const planLabel = `${client.membershipTier.charAt(0).toUpperCase()}${client.membershipTier.slice(1)} Membership`;
  const readableExpiry = formatReadableDate(client.expiryDate);

  let subject: string;
  let body: string;

  if (info.status === 'expired') {
    const overdue = Math.abs(info.daysRemaining);
    subject = `Your ${clubName} Membership Has Expired — Reactivate Your Access`;
    body = [
      `Dear ${firstName},`,
      '',
      `We hope you are doing well. This is a courteous reminder from ${clubName} that your ${planLabel} expired on ${readableExpiry} (${overdue === 1 ? '1 day ago' : `${overdue} days ago`}).`,
      '',
      `We truly value having you as part of our training community and would love to welcome you back onto the floor without missing further momentum in your program.`,
      '',
      `To renew or discuss the best plan option for your goals, simply reply to this email or contact our front desk team directly:`,
      `• Email: ${conciergeEmail}`,
      `• Phone: ${conciergePhone}`,
      '',
      `Note: Online payment processing is temporarily offline, so renewals are currently handled smoothly through our concierge team.`,
      '',
      `Warm regards,`,
      `Membership Concierge Team`,
      clubName,
    ].join('\n');
  } else if (info.status === 'expiring-soon') {
    const whenText =
      info.daysRemaining === 0
        ? 'today'
        : info.daysRemaining === 1
          ? 'tomorrow (1 day remaining)'
          : `in ${info.daysRemaining} days`;
    subject = `Reminder: Your ${clubName} Membership Expires ${info.daysRemaining === 0 ? 'Today' : `in ${info.daysRemaining} ${info.daysRemaining === 1 ? 'Day' : 'Days'}`}`;
    body = [
      `Dear ${firstName},`,
      '',
      `Thank you for being a valued member of ${clubName}. This is a friendly notice that your ${planLabel} is scheduled to expire ${whenText}, on ${readableExpiry}.`,
      '',
      `To ensure uninterrupted access to the training floor, recovery suites, and your coaching sessions, please let our team know if you would like to extend or adjust your membership before the renewal date.`,
      '',
      `How to renew:`,
      `• Reply directly to this email`,
      `• Reach our concierge team at ${conciergeEmail} or ${conciergePhone}`,
      `• Visit the front desk during your next session`,
      '',
      `We appreciate your dedication and look forward to continuing to support your training goals.`,
      '',
      `Best regards,`,
      `Membership Concierge Team`,
      clubName,
    ].join('\n');
  } else {
    subject = `${clubName} Membership Status & Renewal Update`;
    body = [
      `Dear ${firstName},`,
      '',
      `Thank you for training with ${clubName}. Your ${planLabel} is currently active with ${info.daysRemaining} days remaining (scheduled expiry: ${readableExpiry}).`,
      '',
      `If you have any questions about your training plan, coaching schedule, or future renewal, our concierge team is always here to help at ${conciergeEmail} or ${conciergePhone}.`,
      '',
      `Warm regards,`,
      `Membership Concierge Team`,
      clubName,
    ].join('\n');
  }

  const mailtoUrl = `mailto:${encodeURIComponent(client.email)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  return {
    subject,
    body,
    mailtoUrl,
    status: info.status,
  };
}
