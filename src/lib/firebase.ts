import { getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const ADMIN_EMAIL = "mdmizan070.mm@gmail.com";

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const u = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid,
      email: u?.email,
      emailVerified: u?.emailVerified,
      isAnonymous: u?.isAnonymous,
      tenantId: u?.tenantId,
      providerInfo:
        u?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isAdminUser(user: User | null | undefined): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

export interface GoogleSignInResult {
  user?: User;
  error?: string;
  needsExternalBrowser?: boolean;
}

export async function signInWithGooglePopup(): Promise<GoogleSignInResult> {
  if (typeof window !== "undefined") {
    const standaloneUrl = new URL(window.location.href);
    if (standaloneUrl.hostname === "127.0.0.1") {
      standaloneUrl.hostname = "localhost";
      window.location.replace(standaloneUrl.toString());
      return {};
    }
  }

  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const cred = await signInWithPopup(auth, provider);
    if (!cred.user.emailVerified) {
      await signOut(auth);
      return {
        error: "শুধুমাত্র ভেরিফাইড আসল Gmail অ্যাকাউন্ট দিয়ে লগইন করা যাবে।",
      };
    }
    return { user: cred.user };
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (
      code === "auth/popup-blocked" ||
      code === "auth/popup-closed-by-user" ||
      code === "auth/cancelled-popup-request" ||
      code === "auth/unauthorized-domain"
    ) {
      return {
        error:
          code === "auth/popup-closed-by-user"
            ? "লগইন পপ-আপ বন্ধ করা হয়েছে। আবার চেষ্টা করুন।"
            : "ব্রাউজারে পপ-আপ ব্লক হয়েছে বা নতুন ট্যাবে খুলতে হবে। নিচের লিংক থেকে খুলুন।",
        needsExternalBrowser: code !== "auth/popup-closed-by-user",
      };
    }
    return {
      error:
        err instanceof Error
          ? err.message
          : "Google লগইন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
    };
  }
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}
