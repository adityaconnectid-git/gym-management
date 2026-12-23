export interface SendEmailResult {
  deliveredDirectly: boolean;
  configured: boolean;
  fallbackOpened: boolean;
  error?: string;
}

export async function checkEmailSmtpStatus(): Promise<{ configured: boolean; from?: string }> {
  try {
    const res = await fetch('/api/email-status');
    if (!res.ok) return { configured: false };
    return (await res.json()) as { configured: boolean; from?: string };
  } catch {
    return { configured: false };
  }
}

export function openGmailComposeWindow(to: string[], subject: string, body: string): void {
  const cleanTo = to.map((s) => s.trim()).filter(Boolean).join(',');
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    cleanTo
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(gmailUrl, '_blank', 'noopener,noreferrer');
}

export async function sendEmailToInboxOrGmail(params: {
  to: string[];
  subject: string;
  body: string;
  fromName?: string;
  openGmailFallback?: boolean;
}): Promise<SendEmailResult> {
  const recipients = params.to.map((s) => s.trim()).filter(Boolean);
  if (recipients.length === 0) {
    return { deliveredDirectly: false, configured: false, fallbackOpened: false };
  }

  try {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: recipients,
        subject: params.subject,
        body: params.body,
        fromName: params.fromName,
      }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      configured?: boolean;
      error?: string;
    };

    if (res.ok && data.ok) {
      return { deliveredDirectly: true, configured: true, fallbackOpened: false };
    }

    if (params.openGmailFallback !== false) {
      openGmailComposeWindow(recipients, params.subject, params.body);
      return {
        deliveredDirectly: false,
        configured: Boolean(data.configured),
        fallbackOpened: true,
        error: data.error,
      };
    }

    return {
      deliveredDirectly: false,
      configured: Boolean(data.configured),
      fallbackOpened: false,
      error: data.error,
    };
  } catch (err) {
    if (params.openGmailFallback !== false) {
      openGmailComposeWindow(recipients, params.subject, params.body);
      return {
        deliveredDirectly: false,
        configured: false,
        fallbackOpened: true,
        error: err instanceof Error ? err.message : 'Network error',
      };
    }
    return {
      deliveredDirectly: false,
      configured: false,
      fallbackOpened: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}
