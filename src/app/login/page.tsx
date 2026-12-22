"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Film,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useStudioAuth } from "@/components/StudioAuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, isPro, todayExports, dailyLimit, signInWithGoogle } =
    useStudioAuth();

  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [needsBrowserLink, setNeedsBrowserLink] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      const timer = setTimeout(() => {
        router.push("/studio");
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [loading, user, router]);

  const handleGoogleLogin = async () => {
    if (signingIn) return;
    setSigningIn(true);
    setErrorMsg(null);
    setNeedsBrowserLink(false);
    const res = await signInWithGoogle();
    setSigningIn(false);

    if (res.error) {
      setErrorMsg(res.error);
      if (res.needsExternalBrowser) {
        setNeedsBrowserLink(true);
      }
      return;
    }

    if (res.user) {
      router.push("/studio");
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#05120e] px-4 py-10 text-slate-100">
      {/* Subtle emerald ambient glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl" />

      {/* Back to home */}
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-950/50 px-3.5 py-1.5 text-xs font-semibold text-emerald-200/80 transition hover:border-lime-300/40 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        হোম পেজে ফিরে যাও
      </Link>

      {/* Main Centered Auth Card */}
      <div className="relative w-full max-w-md rounded-3xl border border-emerald-500/20 bg-[#081c16]/95 p-7 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-8">
        {/* Brand */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-300 to-emerald-500 text-[#05120e] shadow-lg shadow-lime-400/20">
            <Film className="h-6 w-6" />
          </div>
          <div className="text-sm font-extrabold tracking-tight text-lime-300">
            Chef Mizan Pro
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
            তোমার স্টুডিওতে ঢোকো
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/65">
            আসল Google (Gmail) অ্যাকাউন্ট দিয়ে ১ ক্লিকে সাইন-ইন করো — প্রতিদিন ২টি ফ্রি HD ভিডিও
          </p>
        </div>

        {/* Already Signed In State */}
        {user ? (
          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5 text-center">
            <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-lime-300" />
            <div className="text-sm font-extrabold text-white">
              লগইন সম্পন্ন হয়েছে!
            </div>
            <div className="mt-1 text-xs text-emerald-200/80">{user.email}</div>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-lime-300">
              {isPro ? (
                <>
                  <Crown className="h-3.5 w-3.5 text-amber-300" />
                  PRO প্ল্যান অ্যাক্টিভ (আনলিমিটেড)
                </>
              ) : (
                <>
                  আজকের ফ্রি কোটা: {todayExports}/{dailyLimit} ব্যবহৃত
                </>
              )}
            </div>
            <div className="mt-4">
              <Link
                href="/studio"
                className="inline-flex w-full items-center justify-center rounded-xl bg-lime-300 py-2.5 text-sm font-extrabold text-[#05120e] hover:bg-lime-200"
              >
                স্টুডিওতে প্রবেশ করো →
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Google Sign-In Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={signingIn || loading}
              className="group flex w-full items-center justify-center gap-3 rounded-2xl bg-white px-5 py-3.5 text-sm font-extrabold text-slate-900 shadow-lg shadow-black/25 transition hover:bg-slate-100 active:scale-[0.99] disabled:opacity-60"
            >
              {signingIn || loading ? (
                <Loader2 className="h-5 w-5 animate-spin text-emerald-700" />
              ) : (
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              <span>
                {signingIn ? "Google ভেরিফাই হচ্ছে..." : "Google দিয়ে চালিয়ে যাও"}
              </span>
            </button>

            {errorMsg && (
              <div className="mt-3 rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-center text-xs font-semibold text-red-200">
                {errorMsg}
                {needsBrowserLink && typeof window !== "undefined" && (
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block font-extrabold text-lime-300 underline"
                  >
                    Open in Browser to Sign In →
                  </a>
                )}
              </div>
            )}

            {/* Security & Quota Info Box */}
            <div className="mt-5 space-y-2.5 rounded-2xl border border-emerald-500/15 bg-[#05140f] p-4 text-xs">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-lime-300" />
                <div>
                  <div className="font-bold text-white">
                    আসল Gmail ভেরিফিকেশন (Anti-Temp-Mail)
                  </div>
                  <p className="mt-0.5 leading-relaxed text-emerald-100/65">
                    টেম্প মেইল, বট বা ফেক অ্যাকাউন্ট সম্পূর্ণ ব্লক করা। ক্যাশ ক্লিয়ার করলেও প্রতিটি অ্যাকাউন্টের দৈনিক কোটা সার্ভারে নিরাপদ থাকে।
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 border-t border-emerald-500/10 pt-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <div>
                  <div className="font-bold text-white">
                    ফ্রি ও প্রো অ্যাক্সেস
                  </div>
                  <p className="mt-0.5 leading-relaxed text-emerald-100/65">
                    প্রতিদিন ২টি ফ্রি ভিডিও + বেসিক টেমপ্লেট। আনলিমিটেড ভিডিও ও সব PRO ইফেক্ট আনলক করতে মাত্র <span className="font-bold text-amber-300">৳৯৯/মাস</span> (অ্যাডমিনের Pro Key দিয়ে সাথে সাথে অ্যাক্টিভ)।
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
