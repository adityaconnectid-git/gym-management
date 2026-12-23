/**
 * Future-ready integration layer.
 * Payment gateway (Razorpay) is intentionally disabled for now so the app runs
 * cleanly without any Razorpay environment variables or keys.
 */

export const PAYMENT_GATEWAY_ENABLED = false;
export const PAYMENT_UNAVAILABLE_MESSAGE = 'Payment system is currently unavailable.';

export interface PaymentOrderRequest {
  planId: 'essential' | 'performance' | 'founders';
  billingCycle: 'monthly' | 'annual';
  memberUid: string;
  currency: 'USD' | 'INR';
}

export interface PaymentOrderResponse {
  orderId: string;
  amountSubunits: number;
  currency: 'USD' | 'INR';
  provider: 'razorpay';
}

export async function createPaymentOrder(
  _payload: PaymentOrderRequest
): Promise<PaymentOrderResponse> {
  if (!PAYMENT_GATEWAY_ENABLED) {
    throw new Error(PAYMENT_UNAVAILABLE_MESSAGE);
  }
  const res = await fetch('/api/payments/razorpay/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(_payload),
  });
  if (!res.ok) {
    throw new Error(PAYMENT_UNAVAILABLE_MESSAGE);
  }
  return (await res.json()) as PaymentOrderResponse;
}

export interface FutureIntegrationStatus {
  id: string;
  name: string;
  category: 'Payments' | 'AI' | 'Messaging';
  status: 'disabled' | 'ready';
  summary: string;
}

export const FUTURE_INTEGRATIONS: readonly FutureIntegrationStatus[] = [
  {
    id: 'razorpay',
    name: 'Razorpay Payments',
    category: 'Payments',
    status: 'disabled',
    summary: 'Temporarily disabled. Runs with zero Razorpay keys required.',
  },
  {
    id: 'ai-workout',
    name: 'AI Workout Recommendation',
    category: 'AI',
    status: 'ready',
    summary: 'Server-side endpoint contract prepared for Gemini integration.',
  },
  {
    id: 'ai-diet',
    name: 'AI Diet Recommendation',
    category: 'AI',
    status: 'ready',
    summary: 'Macro & meal recommendation interface prepared.',
  },
  {
    id: 'ai-chat',
    name: 'AI Member Chat Assistant',
    category: 'AI',
    status: 'ready',
    summary: 'Reserved for server-proxied member coaching Q&A.',
  },
  {
    id: 'email-notify',
    name: 'Email Notifications',
    category: 'Messaging',
    status: 'ready',
    summary: 'Transactional welcome, invoice, and tour alert hooks.',
  },
  {
    id: 'sms-notify',
    name: 'SMS Notifications',
    category: 'Messaging',
    status: 'ready',
    summary: 'Check-in reminders and renewal alerts ready.',
  },
  {
    id: 'push-notify',
    name: 'Push Notifications',
    category: 'Messaging',
    status: 'ready',
    summary: 'Web Push / FCM architecture hook ready.',
  },
];

export interface AIWorkoutPromptInput {
  goal: 'strength' | 'hypertrophy' | 'fat-loss' | 'endurance';
  daysPerWeek: number;
  experience: 'beginner' | 'intermediate' | 'advanced';
  equipmentAccess: 'full-club' | 'home-minimal';
}

export async function requestAIWorkoutRecommendation(
  input: AIWorkoutPromptInput
): Promise<{ planSummary: string }> {
  const res = await fetch('/api/ai/workout-plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error('AI workout recommendation endpoint is ready for future activation.');
  }
  return (await res.json()) as { planSummary: string };
}

export interface AIDietPromptInput {
  weightKg: number;
  goal: 'cut' | 'maintain' | 'lean-bulk';
  preference: 'omnivore' | 'vegetarian' | 'vegan' | 'high-protein';
}

export async function requestAIDietRecommendation(
  input: AIDietPromptInput
): Promise<{ planSummary: string }> {
  const res = await fetch('/api/ai/diet-plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error('AI diet recommendation endpoint is ready for future activation.');
  }
  return (await res.json()) as { planSummary: string };
}
