"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  auth,
  isAdminUser,
  signInWithGooglePopup,
  signOutFirebase,
  type GoogleSignInResult,
} from "@/lib/firebase";
import {
  canUserExportVideo,
  DEFAULT_BILLING_SETTINGS,
  ensureUserAccount,
  FREE_DAILY_VIDEO_LIMIT,
  getBillingSettings,
  getProExpiryDate,
  getUserTodayExportCount,
  isUserActivePro,
  recordVideoExport,
  redeemProLicenseKey,
  subscribeUserAccount,
  type BillingSettingsDoc,
  type UserAccountDoc,
} from "@/lib/studioBilling";

interface StudioAuthContextValue {
  user: User | null;
  account: UserAccountDoc | null;
  loading: boolean;
  isPro: boolean;
  isAdmin: boolean;
  todayExports: number;
  dailyLimit: number;
  canExport: boolean;
  proExpiryDate: Date | null;
  billingSettings: BillingSettingsDoc;
  signInWithGoogle: () => Promise<GoogleSignInResult>;
  signOut: () => Promise<void>;
  consumeExportQuota: () => Promise<{
    ok: boolean;
    reason?: "LIMIT_REACHED" | "NOT_SIGNED_IN" | "ERROR";
    message?: string;
  }>;
  redeemKey: (code: string) => Promise<{
    ok: boolean;
    durationDays?: number;
    error?: string;
  }>;
  refreshBillingSettings: () => Promise<void>;
}

const StudioAuthContext = createContext<StudioAuthContextValue | null>(null);

export function StudioAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [account, setAccount] = useState<UserAccountDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [billingSettings, setBillingSettings] = useState<BillingSettingsDoc>(
    DEFAULT_BILLING_SETTINGS
  );

  const refreshBillingSettings = useCallback(async () => {
    const s = await getBillingSettings();
    setBillingSettings(s);
  }, []);

  useEffect(() => {
    let unsubAccount: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubAccount) {
        unsubAccount();
        unsubAccount = null;
      }

      if (!firebaseUser || !firebaseUser.emailVerified) {
        setUser(null);
        setAccount(null);
        setLoading(false);
        return;
      }

      setUser(firebaseUser);
      try {
        await ensureUserAccount(firebaseUser);
        unsubAccount = subscribeUserAccount(firebaseUser.uid, (docData) => {
          setAccount(docData);
          setLoading(false);
        });
        void refreshBillingSettings();
      } catch (err) {
        console.error("Failed to initialize user account:", err);
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubAccount) unsubAccount();
    };
  }, [refreshBillingSettings]);

  const signInWithGoogle = useCallback(async () => {
    const res = await signInWithGooglePopup();
    if (res.user) {
      await ensureUserAccount(res.user);
    }
    return res;
  }, []);

  const signOut = useCallback(async () => {
    await signOutFirebase();
    setAccount(null);
  }, []);

  const consumeExportQuota = useCallback(async () => {
    if (!user) {
      return {
        ok: false,
        reason: "NOT_SIGNED_IN" as const,
        message: "ভিডিও ডাউনলোড করতে প্রথমে আসল Google (Gmail) দিয়ে লগইন করুন।",
      };
    }
    return recordVideoExport(user.uid);
  }, [user]);

  const redeemKey = useCallback(
    async (code: string) => {
      if (!user) {
        return {
          ok: false,
          error: "Pro Key অ্যাক্টিভ করতে প্রথমে Google দিয়ে লগইন করুন।",
        };
      }
      return redeemProLicenseKey(user, code);
    },
    [user]
  );

  const value = useMemo<StudioAuthContextValue>(() => {
    const isAdmin = isAdminUser(user);
    const isPro = isAdmin || isUserActivePro(account);
    const todayExports = getUserTodayExportCount(account);
    const canExport = isAdmin || canUserExportVideo(account);
    const proExpiryDate = getProExpiryDate(account);

    return {
      user,
      account,
      loading,
      isPro,
      isAdmin,
      todayExports,
      dailyLimit: FREE_DAILY_VIDEO_LIMIT,
      canExport,
      proExpiryDate,
      billingSettings,
      signInWithGoogle,
      signOut,
      consumeExportQuota,
      redeemKey,
      refreshBillingSettings,
    };
  }, [
    user,
    account,
    loading,
    billingSettings,
    signInWithGoogle,
    signOut,
    consumeExportQuota,
    redeemKey,
    refreshBillingSettings,
  ]);

  return (
    <StudioAuthContext.Provider value={value}>
      {children}
    </StudioAuthContext.Provider>
  );
}

export function useStudioAuth(): StudioAuthContextValue {
  const ctx = useContext(StudioAuthContext);
  if (!ctx) {
    throw new Error("useStudioAuth must be used inside StudioAuthProvider");
  }
  return ctx;
}
