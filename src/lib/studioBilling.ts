import type { User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";

export const FREE_DAILY_VIDEO_LIMIT = 2;

export interface UserAccountDoc {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  plan: "free" | "pro";
  activeKeyCode: string;
  proDurationDays: number;
  proActivatedAt?: Timestamp | null;
  dailyDayKey: number;
  dailyCount: number;
  totalExports: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface LicenseKeyDoc {
  code: string;
  durationDays: number;
  status: "unused" | "used";
  createdByEmail: string;
  createdAt?: Timestamp | null;
  usedByUid: string;
  usedByEmail: string;
  usedAt?: Timestamp | null;
  note: string;
}

export interface BillingSettingsDoc {
  monthlyPriceBdt: number;
  bkashNumber: string;
  nagadNumber: string;
  whatsappNumber: string;
  instructions: string;
  updatedAt?: Timestamp | null;
}

export const DEFAULT_BILLING_SETTINGS: BillingSettingsDoc = {
  monthlyPriceBdt: 99,
  bkashNumber: "অ্যাডমিনের সাথে যোগাযোগ করুন",
  nagadNumber: "অ্যাডমিনের সাথে যোগাযোগ করুন",
  whatsappNumber: "",
  instructions:
    "বিকাশ বা নগদে ৳৯৯ পাঠিয়ে TrxID সহ WhatsApp-এ মেসেজ দিন — অ্যাডমিন আপনাকে সাথে সাথে একটি Pro License Key দেবে।",
};

export function getUtcDayKey(now: Date = new Date()): number {
  return (
    now.getUTCFullYear() * 10000 +
    (now.getUTCMonth() + 1) * 100 +
    now.getUTCDate()
  );
}

export function isUserActivePro(account: UserAccountDoc | null): boolean {
  if (!account || account.plan !== "pro") return false;
  if (!account.proActivatedAt || account.proDurationDays <= 0) return false;
  const activatedMs =
    typeof account.proActivatedAt.toMillis === "function"
      ? account.proActivatedAt.toMillis()
      : 0;
  if (!activatedMs) return false;
  const expiresMs = activatedMs + account.proDurationDays * 86400000;
  return Date.now() < expiresMs;
}

export function getProExpiryDate(account: UserAccountDoc | null): Date | null {
  if (!isUserActivePro(account) || !account?.proActivatedAt) return null;
  const activatedMs = account.proActivatedAt.toMillis();
  return new Date(activatedMs + account.proDurationDays * 86400000);
}

export function getUserTodayExportCount(account: UserAccountDoc | null): number {
  if (!account) return 0;
  const todayKey = getUtcDayKey();
  return account.dailyDayKey === todayKey ? account.dailyCount : 0;
}

export function canUserExportVideo(account: UserAccountDoc | null): boolean {
  if (!account) return false;
  if (isUserActivePro(account)) return true;
  return getUserTodayExportCount(account) < FREE_DAILY_VIDEO_LIMIT;
}

export async function ensureUserAccount(user: User): Promise<UserAccountDoc> {
  const ref = doc(db, "users", user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const todayKey = getUtcDayKey();
      const newDoc = {
        uid: user.uid,
        email: user.email || "",
        displayName: (user.displayName || user.email?.split("@")[0] || "User").slice(0, 100),
        photoURL: (user.photoURL || "").slice(0, 2048),
        plan: "free" as const,
        activeKeyCode: "",
        proDurationDays: 0,
        proActivatedAt: null,
        dailyDayKey: todayKey,
        dailyCount: 0,
        totalExports: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, newDoc);
      const createdSnap = await getDoc(ref);
      return createdSnap.data() as UserAccountDoc;
    }

    const existing = snap.data() as UserAccountDoc;
    const nextName = (user.displayName || existing.displayName || "User").slice(0, 100);
    const nextPhoto = (user.photoURL || existing.photoURL || "").slice(0, 2048);
    if (nextName !== existing.displayName || nextPhoto !== (existing.photoURL || "")) {
      await updateDoc(ref, {
        displayName: nextName,
        photoURL: nextPhoto,
        updatedAt: serverTimestamp(),
      });
    }
    return existing;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
  }
}

export function subscribeUserAccount(
  uid: string,
  onData: (account: UserAccountDoc | null) => void
): Unsubscribe {
  const ref = doc(db, "users", uid);
  return onSnapshot(
    ref,
    (snap) => {
      onData(snap.exists() ? (snap.data() as UserAccountDoc) : null);
    },
    (err) => {
      console.error("User account snapshot error:", err);
      onData(null);
    }
  );
}

export async function recordVideoExport(
  uid: string
): Promise<{ ok: boolean; reason?: "LIMIT_REACHED" | "ERROR"; message?: string }> {
  const userRef = doc(db, "users", uid);
  try {
    const result = await runTransaction(db, async (tx) => {
      const snap = await tx.get(userRef);
      if (!snap.exists()) {
        return { ok: false, reason: "ERROR" as const, message: "ইউজার অ্যাকাউন্ট পাওয়া যায়নি।" };
      }
      const data = snap.data() as UserAccountDoc;
      const todayKey = getUtcDayKey();
      const sameDay = data.dailyDayKey === todayKey;
      const activePro = isUserActivePro(data);

      if (!activePro && sameDay && data.dailyCount >= FREE_DAILY_VIDEO_LIMIT) {
        return {
          ok: false,
          reason: "LIMIT_REACHED" as const,
          message: "আজকের ২টি ফ্রি ভিডিও লিমিট শেষ! আনলিমিটেড ভিডিওর জন্য Pro License Key দিন।",
        };
      }

      tx.update(userRef, {
        dailyDayKey: todayKey,
        dailyCount: sameDay ? data.dailyCount + 1 : 1,
        totalExports: data.totalExports + 1,
        updatedAt: serverTimestamp(),
      });

      return { ok: true };
    });

    return result;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes("permission")) {
      return {
        ok: false,
        reason: "LIMIT_REACHED",
        message: "সার্ভার লিমিট ভেরিফিকেশন: আজকের ২টি ফ্রি ভিডিও শেষ। Pro License Key দিন।",
      };
    }
    return {
      ok: false,
      reason: "ERROR",
      message: "ভিডিও কাউন্ট সেভ করতে সমস্যা হয়েছে। ইন্টারনেট চেক করে আবার চেষ্টা করুন।",
    };
  }
}

export async function redeemProLicenseKey(
  user: User,
  rawCode: string
): Promise<{ ok: boolean; durationDays?: number; error?: string }> {
  const code = rawCode.trim().toUpperCase();
  if (!/^[A-Z0-9-]{8,32}$/.test(code)) {
    return {
      ok: false,
      error: "সঠিক Pro Key ফরম্যাট দিন (যেমন: CMPRO-XXXX-XXXX)।",
    };
  }

  const keyRef = doc(db, "license_keys", code);
  const userRef = doc(db, "users", user.uid);

  try {
    const durationDays = await runTransaction(db, async (tx) => {
      const keySnap = await tx.get(keyRef);
      if (!keySnap.exists()) {
        throw new Error("KEY_NOT_FOUND");
      }
      const keyData = keySnap.data() as LicenseKeyDoc;
      if (keyData.status !== "unused") {
        throw new Error("KEY_ALREADY_USED");
      }

      const userSnap = await tx.get(userRef);
      if (!userSnap.exists()) {
        throw new Error("USER_NOT_FOUND");
      }

      tx.update(keyRef, {
        status: "used",
        usedByUid: user.uid,
        usedByEmail: user.email || "",
        usedAt: serverTimestamp(),
      });

      tx.update(userRef, {
        plan: "pro",
        activeKeyCode: code,
        proDurationDays: keyData.durationDays,
        proActivatedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return keyData.durationDays;
    });

    return { ok: true, durationDays };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg === "KEY_NOT_FOUND") {
      return { ok: false, error: "এই Pro Key-টি পাওয়া যায়নি। সঠিক কী দিন।" };
    }
    if (msg === "KEY_ALREADY_USED" || msg.toLowerCase().includes("permission")) {
      return {
        ok: false,
        error: "এই Pro Key-টি ইতিমধ্যে ব্যবহার করা হয়ে গেছে বা সঠিক নয়।",
      };
    }
    return {
      ok: false,
      error: "Pro Key ভেরিফাই করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
    };
  }
}

export async function getBillingSettings(): Promise<BillingSettingsDoc> {
  try {
    const snap = await getDoc(doc(db, "app_settings", "billing"));
    if (snap.exists()) {
      return snap.data() as BillingSettingsDoc;
    }
    return DEFAULT_BILLING_SETTINGS;
  } catch {
    return DEFAULT_BILLING_SETTINGS;
  }
}

// ==========================================
// ADMIN FUNCTIONS (mdmizan070.mm@gmail.com)
// ==========================================

export function generateRandomKeyCode(prefix = "CMPRO"): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const segment = (len: number) => {
    let out = "";
    const arr = new Uint32Array(len);
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      crypto.getRandomValues(arr);
      for (let i = 0; i < len; i++) {
        out += chars[arr[i] % chars.length];
      }
    } else {
      for (let i = 0; i < len; i++) {
        out += chars[Math.floor(Math.random() * chars.length)];
      }
    }
    return out;
  };
  return `${prefix}-${segment(4)}-${segment(4)}`;
}

export async function adminCreateLicenseKey(
  adminEmail: string,
  durationDays: number,
  note: string
): Promise<LicenseKeyDoc> {
  const code = generateRandomKeyCode();
  const ref = doc(db, "license_keys", code);
  const payload = {
    code,
    durationDays: Math.max(1, Math.min(3650, Math.round(durationDays))),
    status: "unused" as const,
    createdByEmail: adminEmail,
    createdAt: serverTimestamp(),
    usedByUid: "",
    usedByEmail: "",
    usedAt: null,
    note: note.trim().slice(0, 120),
  };
  try {
    await setDoc(ref, payload);
    const snap = await getDoc(ref);
    return snap.data() as LicenseKeyDoc;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `license_keys/${code}`);
  }
}

export async function adminListLicenseKeys(): Promise<LicenseKeyDoc[]> {
  try {
    const q = query(
      collection(db, "license_keys"),
      orderBy("createdAt", "desc"),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LicenseKeyDoc);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "license_keys");
  }
}

export async function adminDeleteLicenseKey(code: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "license_keys", code));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `license_keys/${code}`);
  }
}

export async function adminListUsers(): Promise<UserAccountDoc[]> {
  try {
    const q = query(
      collection(db, "users"),
      orderBy("updatedAt", "desc"),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserAccountDoc);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "users");
  }
}

export async function adminSetUserPlan(
  uid: string,
  plan: "free" | "pro",
  durationDays = 30
): Promise<void> {
  try {
    await updateDoc(doc(db, "users", uid), {
      plan,
      proDurationDays: plan === "pro" ? Math.max(1, Math.min(3650, durationDays)) : 0,
      proActivatedAt: plan === "pro" ? serverTimestamp() : null,
      activeKeyCode: plan === "pro" ? "ADMIN-GRANTED" : "",
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function adminSaveBillingSettings(
  settings: Omit<BillingSettingsDoc, "updatedAt">
): Promise<void> {
  try {
    await setDoc(doc(db, "app_settings", "billing"), {
      monthlyPriceBdt: Math.max(0, Math.min(100000, Math.round(settings.monthlyPriceBdt))),
      bkashNumber: settings.bkashNumber.trim().slice(0, 40),
      nagadNumber: settings.nagadNumber.trim().slice(0, 40),
      whatsappNumber: settings.whatsappNumber.trim().slice(0, 40),
      instructions: settings.instructions.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, "app_settings/billing");
  }
}
