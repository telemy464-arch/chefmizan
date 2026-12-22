"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Crown,
  KeyRound,
  Loader2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useStudioAuth } from "@/components/StudioAuthProvider";

interface ProUpgradeModalProps {
  open: boolean;
  reason?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function ProUpgradeModal({
  open,
  reason,
  onClose,
  onSuccess,
}: ProUpgradeModalProps) {
  const {
    user,
    isPro,
    todayExports,
    dailyLimit,
    billingSettings,
    signInWithGoogle,
    redeemKey,
  } = useStudioAuth();

  const [keyInput, setKeyInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [needsBrowserLink, setNeedsBrowserLink] = useState(false);

  if (!open) return null;

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setErrorMsg(null);
    setNeedsBrowserLink(false);
    const res = await signInWithGoogle();
    setSigningIn(false);
    if (res.error) {
      setErrorMsg(res.error);
      if (res.needsExternalBrowser) setNeedsBrowserLink(true);
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) {
      setErrorMsg("অনুগ্রহ করে আপনার Pro License Key লিখুন।");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    const res = await redeemKey(keyInput);
    setSubmitting(false);

    if (res.ok) {
      setSuccessMsg(
        `অভিনন্দন! আপনার Pro প্ল্যান (${res.durationDays} দিন) চালু হয়ে গেছে — এখন সব টেমপ্লেট ও আনলিমিটেড ভিডিও আনলক!`
      );
      setKeyInput("");
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1500);
    } else {
      setErrorMsg(res.error || "Pro Key ভেরিফাই করা যায়নি।");
    }
  };

  const whatsappHref = billingSettings.whatsappNumber
    ? `https://wa.me/${billingSettings.whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
        `আসসালামু আলাইকুম, আমি Chef Mizan Pro (৳${billingSettings.monthlyPriceBdt}/মাস) এর Pro Key নিতে চাই। আমার Gmail: ${user?.email || ""}`
      )}`
    : "";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-amber-400/30 bg-[#071813] text-slate-100 shadow-2xl shadow-black/70">
        {/* Top Glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-80 -translate-x-1/2 rounded-full bg-amber-400/15 blur-3xl" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 hover:bg-white/10 hover:text-white"
          aria-label="বন্ধ করুন"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative p-6 sm:p-7">
          {/* Header */}
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-lime-400 text-[#05140f] shadow-lg shadow-amber-400/20">
              <Crown className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-white">
                  Chef Mizan Pro আনলক করুন
                </h2>
                <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-300">
                  ৳{billingSettings.monthlyPriceBdt} / মাস
                </span>
              </div>
              <p className="text-xs text-emerald-200/75">
                {reason ||
                  `ফ্রি প্ল্যানে দৈনিক ${dailyLimit}টি ভিডিও (${todayExports}/${dailyLimit} ব্যবহৃত)। আনলিমিটেড এক্সপোর্ট ও প্রো টেমপ্লেটের জন্য আপগ্রেড করুন।`}
              </p>
            </div>
          </div>

          {/* Benefits */}
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border border-emerald-500/15 bg-[#0a211a] p-3.5 text-xs">
            <div className="flex items-center gap-2 text-emerald-100">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-300" />
              <span>আনলিমিটেড HD ভিডিও এক্সপোর্ট</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-100">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-300" />
              <span>সব প্রিমিয়াম PRO টেমপ্লেট ও থিম</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-100">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-300" />
              <span>সব ৬টি প্রো টেক্সট অ্যানিমেশন</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-100">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-300" />
              <span>কোনো ওয়াটারমার্ক থাকবে না</span>
            </div>
          </div>

          {/* Payment Info */}
          <div className="mb-5 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-3.5 text-xs">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="font-bold text-amber-200">
                কিভাবে Pro License Key পাবেন?
              </span>
              <span className="font-extrabold text-lime-300">
                মাত্র ৳{billingSettings.monthlyPriceBdt} / মাস
              </span>
            </div>
            <p className="mb-2.5 leading-relaxed text-slate-300">
              {billingSettings.instructions}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="rounded-lg border border-pink-400/25 bg-pink-500/10 px-2.5 py-1 font-bold text-pink-200">
                bKash: {billingSettings.bkashNumber}
              </span>
              <span className="rounded-lg border border-orange-400/25 bg-orange-500/10 px-2.5 py-1 font-bold text-orange-200">
                Nagad: {billingSettings.nagadNumber}
              </span>
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 font-bold text-emerald-200 hover:bg-emerald-500/30"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp-এ মেসেজ দিন
                </a>
              )}
            </div>
          </div>

          {/* Auth Check or Key Input */}
          {!user ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={signingIn}
                className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-white py-3 text-sm font-extrabold text-slate-900 shadow-lg hover:bg-slate-100 disabled:opacity-60"
              >
                {signingIn ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                )}
                প্রথমে আসল Gmail (Google) দিয়ে লগইন করুন
              </button>
              {needsBrowserLink && typeof window !== "undefined" && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center text-xs font-bold text-lime-300 underline"
                >
                  Open in Browser to Sign In →
                </a>
              )}
            </div>
          ) : isPro ? (
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-4 text-center text-sm font-bold text-emerald-200">
              <Sparkles className="mx-auto mb-1 h-5 w-5 text-lime-300" />
              আপনার অ্যাকাউন্ট ইতিমধ্যে Pro অ্যাক্টিভ আছে!
            </div>
          ) : (
            <form onSubmit={handleRedeem} className="space-y-3">
              <label className="block text-xs font-bold text-emerald-100">
                অ্যাডমিনের দেওয়া Pro License Key এখানে দিন
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-300" />
                  <input
                    type="text"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value.toUpperCase())}
                    placeholder="CMPRO-XXXX-XXXX"
                    maxLength={32}
                    className="w-full rounded-xl border border-emerald-500/30 bg-[#05120e] py-3 pl-10 pr-3 font-mono text-sm font-bold tracking-wider text-white placeholder:text-slate-500 focus:border-lime-300 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-lime-400 px-5 py-3 text-sm font-extrabold text-[#05140f] shadow-lg hover:brightness-105 disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Crown className="h-4 w-4" />
                  )}
                  আনলক করুন
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                লগইন করা Gmail: <span className="font-semibold text-emerald-200">{user.email}</span> • কী অ্যাক্টিভ হলে সাথে সাথে আনলিমিটেড এক্সেস চালু হবে।
              </p>
            </form>
          )}

          {errorMsg && (
            <div className="mt-3 rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-semibold text-red-200">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="mt-3 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-bold text-emerald-200">
              {successMsg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
