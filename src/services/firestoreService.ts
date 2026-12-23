import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { mergeSiteConfig, type SiteConfig } from '@/src/config/siteConfig';
import firebaseConfig from '../../firebase-applet-config.json';

export type UserRole = 'developer' | 'admin' | 'trainer' | 'member';

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  membershipTier: 'essential' | 'performance' | 'founders' | 'none';
  assignedTrainerId?: string;
  membershipExpiresAt?: string;
  activeStatus: 'active' | 'frozen' | 'expired';
}

export interface GymClientRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  membershipTier: 'essential' | 'performance' | 'founders';
  startDate: string;
  expiryDate: string;
  assignedTrainerId?: string;
  assignedTrainerName?: string;
  assignedTrainerEmail?: string;
  linkedUid?: string;
  notes?: string;
  lastReminderAt?: string;
  createdBy: string;
}

export interface GymTrainerRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  specialty: string;
  linkedUid?: string;
  status: 'active' | 'inactive';
  createdBy: string;
}

export interface AdminInviteRecord {
  id: string;
  email: string;
  displayLabel: string;
  assignedBy: string;
}

export interface DeveloperBrandRecord {
  gymName: string;
  fullName: string;
  logoVariant: 'vantage-chevron' | 'vantage-monolith' | 'vantage-pulse';
  cityLabel?: string;
}

export interface WorkoutRecord {
  id: string;
  memberUid: string;
  trainerUid: string;
  title: string;
  focus: string;
  notes?: string;
  status: 'active' | 'completed' | 'draft';
}

export interface DietRecord {
  id: string;
  memberUid: string;
  trainerUid: string;
  title: string;
  dailyCalories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  notes?: string;
}

export interface AttendanceLogRecord {
  id: string;
  memberUid: string;
  recordedBy: string;
  dateKey: string;
  sessionType: string;
}

export interface ProgressLogRecord {
  id: string;
  memberUid: string;
  recordedBy: string;
  dateKey: string;
  weightKg: number;
  bodyFatPct?: number;
  squatKg?: number;
  benchKg?: number;
  deadliftKg?: number;
  notes?: string;
}

export interface NotificationRecord {
  id: string;
  recipientUid: string;
  title: string;
  body: string;
  category: 'announcement' | 'offer' | 'training' | 'billing';
  createdBy: string;
}

export interface InvoiceRecord {
  id: string;
  memberUid: string;
  invoiceNumber: string;
  planName: string;
  billingCycle: 'monthly' | 'annual';
  amount: number;
  currency: 'USD' | 'INR';
  status: 'paid' | 'pending' | 'refunded';
  provider: 'manual' | 'razorpay';
}

export interface BlogRecord {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  readTime?: string;
  authorName?: string;
  published: boolean;
}

export interface PublicInquiryRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  interest: string;
  message?: string;
  status: 'new' | 'contacted' | 'closed';
  createdAt?: unknown;
}

export const BOOTSTRAP_DEVELOPER_EMAIL = 'aditya.connect.id@gmail.com';

async function isEmailDesignatedAdmin(emailLower: string): Promise<boolean> {
  if (!emailLower) return false;
  try {
    const inviteSnap = await getDoc(doc(db, 'adminInvites', emailLower));
    return inviteSnap.exists();
  } catch {
    return false;
  }
}

async function isEmailDesignatedTrainer(emailLower: string): Promise<boolean> {
  if (!emailLower) return false;
  try {
    const inviteSnap = await getDoc(doc(db, 'trainerInvites', emailLower));
    if (inviteSnap.exists()) return true;
  } catch {
    // Fall back to gymTrainers lookup
  }
  try {
    const q = query(
      collection(db, 'gymTrainers'),
      where('email', '==', emailLower),
      limit(1)
    );
    const snap = await getDocs(q);
    return !snap.empty;
  } catch {
    return false;
  }
}

async function autoLinkEmailRecord(
  collectionName: 'gymTrainers' | 'gymClients',
  uid: string,
  emailLower: string
): Promise<void> {
  if (!emailLower) return;
  try {
    const q = query(
      collection(db, collectionName),
      where('email', '==', emailLower),
      limit(5)
    );
    const snap = await getDocs(q);
    await Promise.all(
      snap.docs.map((d) => {
        const data = d.data() as { linkedUid?: string };
        if (data.linkedUid === uid) return Promise.resolve();
        return updateDoc(doc(db, collectionName, d.id), {
          linkedUid: uid,
          updatedAt: serverTimestamp(),
        });
      })
    );
  } catch {
    // Non-blocking best-effort link
  }
}

export async function ensureUserProfile(user: User): Promise<UserProfileRecord> {
  const userRef = doc(db, 'users', user.uid);
  try {
    const emailLower = (user.email || '').trim().toLowerCase();
    const isBootstrapDev = Boolean(
      user.emailVerified && emailLower === BOOTSTRAP_DEVELOPER_EMAIL
    );
    const isDesignated =
      !isBootstrapDev && Boolean(user.emailVerified)
        ? await isEmailDesignatedAdmin(emailLower)
        : false;
    const isDesignatedTrainer =
      !isBootstrapDev && !isDesignated && Boolean(user.emailVerified)
        ? await isEmailDesignatedTrainer(emailLower)
        : false;

    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const existing = snap.data() as UserProfileRecord;
      if (isBootstrapDev && existing.role !== 'developer') {
        await updateDoc(userRef, {
          role: 'developer',
          updatedAt: serverTimestamp(),
        });
        return { ...existing, role: 'developer' };
      }
      if (isDesignated && existing.role !== 'admin' && existing.role !== 'developer') {
        await updateDoc(userRef, {
          role: 'admin',
          updatedAt: serverTimestamp(),
        });
        return { ...existing, role: 'admin' };
      }
      if (
        isDesignatedTrainer &&
        existing.role !== 'developer' &&
        existing.role !== 'admin' &&
        existing.role !== 'trainer'
      ) {
        try {
          await updateDoc(userRef, {
            role: 'trainer',
            updatedAt: serverTimestamp(),
          });
        } catch {
          // If live firestore.rules has not been deployed yet, still grant trainer view in-app
        }
        await autoLinkEmailRecord('gymTrainers', user.uid, emailLower);
        return { ...existing, role: 'trainer' };
      }
      if (existing.role === 'trainer' || isDesignatedTrainer) {
        await autoLinkEmailRecord('gymTrainers', user.uid, emailLower);
        if (existing.role !== 'developer' && existing.role !== 'admin') {
          return { ...existing, role: 'trainer' };
        }
      } else if (existing.role === 'member') {
        await autoLinkEmailRecord('gymClients', user.uid, emailLower);
      }
      return existing;
    }

    const role: UserRole = isBootstrapDev
      ? 'developer'
      : isDesignated
        ? 'admin'
        : isDesignatedTrainer
          ? 'trainer'
          : 'member';
    const profile: UserProfileRecord = {
      uid: user.uid,
      displayName: (
        user.displayName ||
        (role === 'admin' ? 'Gym Admin' : role === 'trainer' ? 'Club Trainer' : 'Club Member')
      ).slice(0, 100),
      photoURL: (user.photoURL || '').slice(0, 500),
      role,
      membershipTier: isBootstrapDev
        ? 'founders'
        : role === 'admin' || role === 'trainer'
          ? 'none'
          : 'performance',
      activeStatus: 'active',
    };

    try {
      await setDoc(userRef, {
        ...profile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Fallback if live firestore.rules only allows creating 'member' before rules deploy
      if (role === 'trainer') {
        await setDoc(userRef, {
          ...profile,
          role: 'member',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        throw new Error('Unable to create user profile.');
      }
    }

    // Save isolated PII separately
    await setDoc(doc(db, 'usersPrivate', user.uid), {
      ownerId: user.uid,
      email: emailLower.slice(0, 180),
      memberCode: `VTG-${user.uid.slice(0, 6).toUpperCase()}`,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (role === 'trainer') {
      await autoLinkEmailRecord('gymTrainers', user.uid, emailLower);
    } else if (role === 'member') {
      await autoLinkEmailRecord('gymClients', user.uid, emailLower);
    }

    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

export async function fetchMemberCode(uid: string): Promise<string> {
  try {
    const snap = await getDoc(doc(db, 'usersPrivate', uid));
    if (snap.exists()) {
      return String(snap.data().memberCode || `VTG-${uid.slice(0, 6).toUpperCase()}`);
    }
    return `VTG-${uid.slice(0, 6).toUpperCase()}`;
  } catch {
    return `VTG-${uid.slice(0, 6).toUpperCase()}`;
  }
}

export async function saveDeveloperBrand(uid: string, brand: DeveloperBrandRecord): Promise<void> {
  const path = 'developerConfig/brand';
  try {
    await setDoc(doc(db, 'developerConfig', 'brand'), {
      gymName: brand.gymName.trim().slice(0, 48),
      fullName: brand.fullName.trim().slice(0, 96),
      logoVariant: brand.logoVariant,
      cityLabel: (brand.cityLabel || '').trim().slice(0, 80),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadDeveloperSiteConfig(): Promise<SiteConfig | null> {
  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), 4500);
  try {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(
      firebaseConfig.firestoreDatabaseId
    )}/documents/developerConfig/site?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
    const res = await fetch(endpoint, { signal: controller.signal });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      fields?: { configJson?: { stringValue?: string } };
    };
    const raw = data?.fields?.configJson?.stringValue;
    if (typeof raw !== 'string') return null;
    return mergeSiteConfig(JSON.parse(raw) as Partial<SiteConfig>);
  } catch {
    return null;
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}

export async function saveDeveloperSiteConfig(uid: string, config: SiteConfig): Promise<void> {
  const path = 'developerConfig/site';
  const payload = {
    ...config,
    updatedAt: new Date().toISOString(),
  };
  const configJson = JSON.stringify(payload);
  if (configJson.length > 16000) {
    throw new Error('Site configuration exceeds the 16 KB cloud limit.');
  }
  try {
    await setDoc(doc(db, 'developerConfig', 'site'), {
      configJson,
      version: 1,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAdminHeroContent(
  uid: string,
  payload: {
    videoUrl: string;
    sourceLabel: string;
    heading: string;
    description: string;
    scrimOpacity: number;
    autoPlay: boolean;
    offerBanner: string;
  }
): Promise<void> {
  const path = 'siteContent/hero';
  try {
    await setDoc(doc(db, 'siteContent', 'hero'), {
      videoUrl: payload.videoUrl.trim().slice(0, 600),
      sourceLabel: payload.sourceLabel.trim().slice(0, 120),
      heading: payload.heading.trim().slice(0, 120),
      description: payload.description.trim().slice(0, 360),
      scrimOpacity: Math.min(0.85, Math.max(0.35, payload.scrimOpacity)),
      autoPlay: payload.autoPlay,
      offerBanner: payload.offerBanner.trim().slice(0, 180),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchScopedWorkouts(
  uid: string,
  isStaff: boolean,
  extraMemberIds: string[] = []
): Promise<WorkoutRecord[]> {
  try {
    if (isStaff) {
      const snap = await getDocs(query(collection(db, 'workouts'), limit(50)));
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkoutRecord, 'id'>) }));
    }
    const targetIds = Array.from(new Set([uid, ...extraMemberIds.filter(Boolean)]));
    const snaps = await Promise.all(
      targetIds.map((id, idx) =>
        getDocs(query(collection(db, 'workouts'), where('memberUid', '==', id), limit(25))).catch(
          (err) => {
            if (idx === 0) throw err;
            return null;
          }
        )
      )
    );
    const map = new Map<string, WorkoutRecord>();
    for (const s of snaps) {
      if (!s) continue;
      for (const d of s.docs) {
        map.set(d.id, { id: d.id, ...(d.data() as Omit<WorkoutRecord, 'id'>) });
      }
    }
    return Array.from(map.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'workouts');
  }
}

export async function createWorkout(
  trainerUid: string,
  input: Omit<WorkoutRecord, 'id' | 'trainerUid'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'workouts'), {
      memberUid: input.memberUid.trim().slice(0, 128),
      trainerUid,
      title: input.title.trim().slice(0, 120),
      focus: input.focus.trim().slice(0, 100),
      notes: (input.notes || '').trim().slice(0, 1000),
      status: input.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'workouts');
  }
}

export async function updateWorkout(
  workoutId: string,
  patch: Partial<Pick<WorkoutRecord, 'title' | 'focus' | 'notes' | 'status'>>
): Promise<void> {
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.title !== undefined) payload.title = patch.title.trim().slice(0, 120);
    if (patch.focus !== undefined) payload.focus = patch.focus.trim().slice(0, 100);
    if (patch.notes !== undefined) payload.notes = patch.notes.trim().slice(0, 1000);
    if (patch.status !== undefined) payload.status = patch.status;
    await updateDoc(doc(db, 'workouts', workoutId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `workouts/${workoutId}`);
  }
}

export async function deleteWorkout(workoutId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'workouts', workoutId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `workouts/${workoutId}`);
  }
}

export async function fetchScopedDiets(
  uid: string,
  isStaff: boolean,
  extraMemberIds: string[] = []
): Promise<DietRecord[]> {
  try {
    if (isStaff) {
      const snap = await getDocs(query(collection(db, 'diets'), limit(50)));
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DietRecord, 'id'>) }));
    }
    const targetIds = Array.from(new Set([uid, ...extraMemberIds.filter(Boolean)]));
    const snaps = await Promise.all(
      targetIds.map((id, idx) =>
        getDocs(query(collection(db, 'diets'), where('memberUid', '==', id), limit(25))).catch(
          (err) => {
            if (idx === 0) throw err;
            return null;
          }
        )
      )
    );
    const map = new Map<string, DietRecord>();
    for (const s of snaps) {
      if (!s) continue;
      for (const d of s.docs) {
        map.set(d.id, { id: d.id, ...(d.data() as Omit<DietRecord, 'id'>) });
      }
    }
    return Array.from(map.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'diets');
  }
}

export async function createDiet(
  trainerUid: string,
  input: Omit<DietRecord, 'id' | 'trainerUid'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'diets'), {
      memberUid: input.memberUid.trim().slice(0, 128),
      trainerUid,
      title: input.title.trim().slice(0, 120),
      dailyCalories: Math.min(8000, Math.max(800, Number(input.dailyCalories))),
      proteinG: Math.min(500, Math.max(0, Number(input.proteinG))),
      carbsG: Math.min(1000, Math.max(0, Number(input.carbsG))),
      fatsG: Math.min(300, Math.max(0, Number(input.fatsG))),
      notes: (input.notes || '').trim().slice(0, 1000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'diets');
  }
}

export async function updateDiet(
  dietId: string,
  patch: Partial<Pick<DietRecord, 'title' | 'dailyCalories' | 'proteinG' | 'carbsG' | 'fatsG' | 'notes'>>
): Promise<void> {
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.title !== undefined) payload.title = patch.title.trim().slice(0, 120);
    if (patch.dailyCalories !== undefined)
      payload.dailyCalories = Math.min(8000, Math.max(800, Number(patch.dailyCalories)));
    if (patch.proteinG !== undefined)
      payload.proteinG = Math.min(500, Math.max(0, Number(patch.proteinG)));
    if (patch.carbsG !== undefined)
      payload.carbsG = Math.min(1000, Math.max(0, Number(patch.carbsG)));
    if (patch.fatsG !== undefined)
      payload.fatsG = Math.min(300, Math.max(0, Number(patch.fatsG)));
    if (patch.notes !== undefined) payload.notes = patch.notes.trim().slice(0, 1000);
    await updateDoc(doc(db, 'diets', dietId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `diets/${dietId}`);
  }
}

export async function deleteDiet(dietId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'diets', dietId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `diets/${dietId}`);
  }
}

export async function fetchScopedAttendance(
  uid: string,
  isStaff: boolean,
  extraMemberIds: string[] = []
): Promise<AttendanceLogRecord[]> {
  try {
    if (isStaff) {
      const snap = await getDocs(
        query(collection(db, 'attendance'), orderBy('dateKey', 'desc'), limit(40))
      );
      return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AttendanceLogRecord, 'id'>),
      }));
    }
    const targetIds = Array.from(new Set([uid, ...extraMemberIds.filter(Boolean)]));
    const snaps = await Promise.all(
      targetIds.map((id, idx) =>
        getDocs(query(collection(db, 'attendance'), where('memberUid', '==', id), limit(30))).catch(
          (err) => {
            if (idx === 0) throw err;
            return null;
          }
        )
      )
    );
    const map = new Map<string, AttendanceLogRecord>();
    for (const s of snaps) {
      if (!s) continue;
      for (const d of s.docs) {
        map.set(d.id, { id: d.id, ...(d.data() as Omit<AttendanceLogRecord, 'id'>) });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'attendance');
  }
}

export async function recordAttendance(
  recordedBy: string,
  memberUid: string,
  dateKey: string,
  sessionType: string
): Promise<void> {
  try {
    await addDoc(collection(db, 'attendance'), {
      memberUid: memberUid.trim().slice(0, 128),
      recordedBy,
      dateKey,
      sessionType: sessionType.trim().slice(0, 64),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'attendance');
  }
}

export async function fetchScopedProgress(
  uid: string,
  isStaff: boolean,
  extraMemberIds: string[] = []
): Promise<ProgressLogRecord[]> {
  try {
    if (isStaff) {
      const snap = await getDocs(
        query(collection(db, 'progressLogs'), orderBy('dateKey', 'asc'), limit(50))
      );
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ProgressLogRecord, 'id'>) }))
        .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    }
    const targetIds = Array.from(new Set([uid, ...extraMemberIds.filter(Boolean)]));
    const snaps = await Promise.all(
      targetIds.map((id, idx) =>
        getDocs(query(collection(db, 'progressLogs'), where('memberUid', '==', id), limit(40))).catch(
          (err) => {
            if (idx === 0) throw err;
            return null;
          }
        )
      )
    );
    const map = new Map<string, ProgressLogRecord>();
    for (const s of snaps) {
      if (!s) continue;
      for (const d of s.docs) {
        map.set(d.id, { id: d.id, ...(d.data() as Omit<ProgressLogRecord, 'id'>) });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'progressLogs');
  }
}

export async function createProgressLog(
  recordedBy: string,
  input: Omit<ProgressLogRecord, 'id' | 'recordedBy'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'progressLogs'), {
      memberUid: input.memberUid.trim().slice(0, 128),
      recordedBy,
      dateKey: input.dateKey,
      weightKg: Math.min(300, Math.max(25, Number(input.weightKg))),
      bodyFatPct: Number.isFinite(input.bodyFatPct) ? Number(input.bodyFatPct) : 16,
      squatKg: Number.isFinite(input.squatKg) ? Number(input.squatKg) : 0,
      benchKg: Number.isFinite(input.benchKg) ? Number(input.benchKg) : 0,
      deadliftKg: Number.isFinite(input.deadliftKg) ? Number(input.deadliftKg) : 0,
      notes: (input.notes || '').trim().slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'progressLogs');
  }
}

export async function fetchNotifications(
  uid: string,
  extraRecipientIds: string[] = []
): Promise<NotificationRecord[]> {
  try {
    const primarySnap = await getDocs(
      query(
        collection(db, 'notifications'),
        where('recipientUid', 'in', ['all', uid]),
        limit(25)
      )
    );
    const map = new Map<string, NotificationRecord>();
    for (const d of primarySnap.docs) {
      map.set(d.id, { id: d.id, ...(d.data() as Omit<NotificationRecord, 'id'>) });
    }
    const extras = extraRecipientIds.filter((id) => id && id !== uid && id !== 'all');
    if (extras.length > 0) {
      const extraSnaps = await Promise.all(
        extras.map((id) =>
          getDocs(
            query(collection(db, 'notifications'), where('recipientUid', '==', id), limit(15))
          ).catch(() => null)
        )
      );
      for (const s of extraSnaps) {
        if (!s) continue;
        for (const d of s.docs) {
          map.set(d.id, { id: d.id, ...(d.data() as Omit<NotificationRecord, 'id'>) });
        }
      }
    }
    return Array.from(map.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'notifications');
  }
}

export async function createNotification(
  createdBy: string,
  input: Omit<NotificationRecord, 'id' | 'createdBy'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'notifications'), {
      recipientUid: input.recipientUid.trim().slice(0, 128) || 'all',
      title: input.title.trim().slice(0, 120),
      body: input.body.trim().slice(0, 500),
      category: input.category,
      createdBy,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'notifications');
  }
}

export async function fetchScopedInvoices(uid: string, isAdminUser: boolean): Promise<InvoiceRecord[]> {
  try {
    const q = isAdminUser
      ? query(collection(db, 'invoices'), limit(30))
      : query(collection(db, 'invoices'), where('memberUid', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InvoiceRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'invoices');
  }
}

export async function submitPublicInquiry(input: {
  name: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'inquiries'), {
      name: input.name.trim().slice(0, 100),
      email: input.email.trim().slice(0, 180),
      phone: input.phone.trim().slice(0, 32),
      interest: input.interest.trim().slice(0, 120),
      message: input.message.trim().slice(0, 1200),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'inquiries');
  }
}

export async function fetchInquiries(): Promise<PublicInquiryRecord[]> {
  try {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PublicInquiryRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: 'new' | 'contacted' | 'closed'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${inquiryId}`);
  }
}

export async function deleteInquiry(inquiryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${inquiryId}`);
  }
}

export async function createBlogPost(
  uid: string,
  input: Omit<BlogRecord, 'id'>
): Promise<void> {
  try {
    await addDoc(collection(db, 'blogs'), {
      title: input.title.trim().slice(0, 140),
      category: input.category.trim().slice(0, 48),
      excerpt: input.excerpt.trim().slice(0, 300),
      readTime: (input.readTime || '4 min read').slice(0, 24),
      authorName: (input.authorName || 'Vantage Staff').slice(0, 80),
      published: input.published,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'blogs');
  }
}

export async function updateUserRole(targetUid: string, role: UserRole): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
  }
}

export async function fetchAllUsersForDirectory(): Promise<UserProfileRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((d) => d.data() as UserProfileRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function fetchActiveAdminUsers(): Promise<UserProfileRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'users'), where('role', '==', 'admin'), limit(50))
    );
    return snap.docs.map((d) => d.data() as UserProfileRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function fetchGymClients(options: {
  uid: string;
  email: string;
  role: UserRole;
}): Promise<GymClientRecord[]> {
  const emailLower = options.email.trim().toLowerCase();
  try {
    // Developer does NOT access gym client records — strictly Admin only
    if (options.role === 'developer') {
      return [];
    }

    if (options.role === 'admin') {
      const snap = await getDocs(query(collection(db, 'gymClients'), limit(150)));
      return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<GymClientRecord, 'id'>),
      }));
    }

    if (options.role === 'trainer') {
      try {
        const snap = await getDocs(query(collection(db, 'gymClients'), limit(150)));
        const allClients = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<GymClientRecord, 'id'>),
        }));
        // Put clients assigned to this trainer at the very top!
        return allClients.sort((a, b) => {
          const aMine =
            a.assignedTrainerId === options.uid ||
            (emailLower && (a.assignedTrainerEmail || '').toLowerCase() === emailLower)
              ? 0
              : 1;
          const bMine =
            b.assignedTrainerId === options.uid ||
            (emailLower && (b.assignedTrainerEmail || '').toLowerCase() === emailLower)
              ? 0
              : 1;
          if (aMine !== bMine) return aMine - bMine;
          return a.name.localeCompare(b.name);
        });
      } catch {
        const byUid = query(
          collection(db, 'gymClients'),
          where('assignedTrainerId', '==', options.uid),
          limit(100)
        );
        const byEmail = emailLower
          ? query(
              collection(db, 'gymClients'),
              where('assignedTrainerEmail', '==', emailLower),
              limit(100)
            )
          : null;
        const snaps = await Promise.all([
          getDocs(byUid).catch(() => null),
          byEmail ? getDocs(byEmail).catch(() => null) : Promise.resolve(null),
        ]);
        const map = new Map<string, GymClientRecord>();
        for (const s of snaps) {
          if (!s) continue;
          for (const d of s.docs) {
            map.set(d.id, { id: d.id, ...(d.data() as Omit<GymClientRecord, 'id'>) });
          }
        }
        return Array.from(map.values());
      }
    }

    // Member / Client: strictly isolated to own records only
    const byUid = query(
      collection(db, 'gymClients'),
      where('linkedUid', '==', options.uid),
      limit(10)
    );
    const byEmail = emailLower
      ? query(collection(db, 'gymClients'), where('email', '==', emailLower), limit(10))
      : null;
    const snaps = await Promise.all([
      getDocs(byUid),
      byEmail ? getDocs(byEmail) : Promise.resolve(null),
    ]);
    const map = new Map<string, GymClientRecord>();
    for (const s of snaps) {
      if (!s) continue;
      for (const d of s.docs) {
        map.set(d.id, { id: d.id, ...(d.data() as Omit<GymClientRecord, 'id'>) });
      }
    }
    return Array.from(map.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'gymClients');
  }
}

export async function createGymClient(
  adminUid: string,
  input: Omit<GymClientRecord, 'id' | 'createdBy' | 'lastReminderAt'>
): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'gymClients'), {
      name: input.name.trim().slice(0, 100),
      email: input.email.trim().toLowerCase().slice(0, 180),
      phone: (input.phone || '').trim().slice(0, 32),
      membershipTier: input.membershipTier,
      startDate: input.startDate,
      expiryDate: input.expiryDate,
      assignedTrainerId: (input.assignedTrainerId || '').trim().slice(0, 128),
      assignedTrainerName: (input.assignedTrainerName || '').trim().slice(0, 100),
      assignedTrainerEmail: (input.assignedTrainerEmail || '').trim().toLowerCase().slice(0, 180),
      linkedUid: (input.linkedUid || '').trim().slice(0, 128),
      notes: (input.notes || '').trim().slice(0, 500),
      createdBy: adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'gymClients');
  }
}

export async function updateGymClient(
  clientId: string,
  patch: Partial<Omit<GymClientRecord, 'id' | 'createdBy'>>
): Promise<void> {
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.name !== undefined) payload.name = patch.name.trim().slice(0, 100);
    if (patch.email !== undefined) payload.email = patch.email.trim().toLowerCase().slice(0, 180);
    if (patch.phone !== undefined) payload.phone = patch.phone.trim().slice(0, 32);
    if (patch.membershipTier !== undefined) payload.membershipTier = patch.membershipTier;
    if (patch.startDate !== undefined) payload.startDate = patch.startDate;
    if (patch.expiryDate !== undefined) payload.expiryDate = patch.expiryDate;
    if (patch.assignedTrainerId !== undefined)
      payload.assignedTrainerId = patch.assignedTrainerId.trim().slice(0, 128);
    if (patch.assignedTrainerName !== undefined)
      payload.assignedTrainerName = patch.assignedTrainerName.trim().slice(0, 100);
    if (patch.assignedTrainerEmail !== undefined)
      payload.assignedTrainerEmail = patch.assignedTrainerEmail.trim().toLowerCase().slice(0, 180);
    if (patch.linkedUid !== undefined) payload.linkedUid = patch.linkedUid.trim().slice(0, 128);
    if (patch.notes !== undefined) payload.notes = patch.notes.trim().slice(0, 500);
    if (patch.lastReminderAt !== undefined)
      payload.lastReminderAt = patch.lastReminderAt.slice(0, 64);
    await updateDoc(doc(db, 'gymClients', clientId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `gymClients/${clientId}`);
  }
}

export async function deleteGymClient(clientId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gymClients', clientId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gymClients/${clientId}`);
  }
}

export async function fetchGymTrainers(isAdminUser: boolean, uid: string, email: string): Promise<GymTrainerRecord[]> {
  try {
    if (isAdminUser) {
      const snap = await getDocs(query(collection(db, 'gymTrainers'), limit(100)));
      return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<GymTrainerRecord, 'id'>),
      }));
    }
    const emailLower = email.trim().toLowerCase();
    const byUid = query(collection(db, 'gymTrainers'), where('linkedUid', '==', uid), limit(10));
    const byEmail = emailLower
      ? query(collection(db, 'gymTrainers'), where('email', '==', emailLower), limit(10))
      : null;
    const snaps = await Promise.all([
      getDocs(byUid),
      byEmail ? getDocs(byEmail) : Promise.resolve(null),
    ]);
    const map = new Map<string, GymTrainerRecord>();
    for (const s of snaps) {
      if (!s) continue;
      for (const d of s.docs) {
        map.set(d.id, { id: d.id, ...(d.data() as Omit<GymTrainerRecord, 'id'>) });
      }
    }
    return Array.from(map.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'gymTrainers');
  }
}

export async function ensureTrainerInvites(
  adminUid: string,
  trainers: GymTrainerRecord[]
): Promise<void> {
  await Promise.all(
    trainers.map(async (t) => {
      const emailLower = (t.email || '').trim().toLowerCase().slice(0, 180);
      if (!emailLower) return;
      try {
        const ref = doc(db, 'trainerInvites', emailLower);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(ref, {
            email: emailLower,
            name: (t.name || 'Club Trainer').trim().slice(0, 100),
            trainerDocId: t.id,
            assignedBy: adminUid,
            createdAt: serverTimestamp(),
          });
        }
      } catch {
        // Non-blocking best-effort backfill
      }
    })
  );
}

export async function createGymTrainer(
  adminUid: string,
  input: Omit<GymTrainerRecord, 'id' | 'createdBy'>
): Promise<string> {
  const emailLower = input.email.trim().toLowerCase().slice(0, 180);
  try {
    const docRef = await addDoc(collection(db, 'gymTrainers'), {
      name: input.name.trim().slice(0, 100),
      email: emailLower,
      phone: (input.phone || '').trim().slice(0, 32),
      specialty: input.specialty.trim().slice(0, 120),
      linkedUid: (input.linkedUid || '').trim().slice(0, 128),
      status: input.status,
      createdBy: adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (emailLower) {
      await setDoc(doc(db, 'trainerInvites', emailLower), {
        email: emailLower,
        name: input.name.trim().slice(0, 100),
        trainerDocId: docRef.id,
        assignedBy: adminUid,
        createdAt: serverTimestamp(),
      });
    }
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'gymTrainers');
  }
}

export async function deleteGymTrainer(trainerId: string, trainerEmail?: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gymTrainers', trainerId));
    const emailLower = (trainerEmail || '').trim().toLowerCase();
    if (emailLower) {
      await deleteDoc(doc(db, 'trainerInvites', emailLower)).catch(() => undefined);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gymTrainers/${trainerId}`);
  }
}

export async function fetchAdminInvites(): Promise<AdminInviteRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'adminInvites'), limit(50)));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AdminInviteRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'adminInvites');
  }
}

export async function createAdminInvite(
  developerUid: string,
  email: string,
  displayLabel: string
): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase().slice(0, 180);
  try {
    await setDoc(doc(db, 'adminInvites', normalizedEmail), {
      email: normalizedEmail,
      displayLabel: (displayLabel || normalizedEmail.split('@')[0] || 'Admin').trim().slice(0, 100),
      assignedBy: developerUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `adminInvites/${normalizedEmail}`);
  }
}

export async function deleteAdminInvite(inviteId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'adminInvites', inviteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `adminInvites/${inviteId}`);
  }
}
