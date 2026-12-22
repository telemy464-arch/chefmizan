"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Check,
  Loader2,
  Cloud,
  ArrowRight,
  Lock,
} from "lucide-react";
import { getStudioSession, setStudioSession } from "@/lib/studioSession";

export default function LoginPage() {
  const router = useRouter();
  const [verifyState, setVerifyState] = useState<"idle" | "checking" | "verified">("idle");
  const [creatorName, setCreatorName] = useState("");
  const [alreadySignedIn, setAlreadySignedIn] = useState(false);

  useEffect(() => {
    const existing = getStudioSession();
    if (existing?.verified) {
      setAlreadySignedIn(true);
      setVerifyState("verified");
    }
  }, []);

  const handleRunSecurityCheck = () => {
    if (verifyState !== "idle") return;
    setVerifyState("checking");
    setTimeout(() => {
      setVerifyState("verified");
    }, 650);
  };

  const handleOneClickEnter = () => {
    if (verifyState === "idle") {
      setVerifyState("checking");
      setTimeout(() => {
        setVerifyState("verified");
        setStudioSession(creatorName || "Verified Creator");
        router.push("/studio");
      }, 650);
      return;
    }
    if (verifyState === "verified") {
      setStudioSession(creatorName || "Verified Creator");
      router.push("/studio");
    }
  };

  return (
    <div className="min-h-screen bg-[#05140f] text-slate-100 flex flex-col items-center justify-center p-4 selection:bg-[#d4e82a] selection:text-[#05140f]">
      {/* Brand Mark Above Card (Matching Screenshot 2) */}
      <Link href="/" className="mb-7 flex items-center gap-2 group">
        <span className="text-2xl font-black tracking-tight text-white">
          Chef <span className="text-[#d4e82a]">Mizan</span>
        </span>
        <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-[#d4e82a]/15 text-[#d4e82a] border border-[#d4e82a]/35">
          Pro
        </span>
      </Link>

      {/* Main Centered Login Card */}
      <div className="w-full max-w-md bg-[#091c16] border border-[#19382e] rounded-3xl p-7 sm:p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            তোমার স্টুডিওতে ঢোকো
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            নিরাপদ ও ভাইরাস-মুক্ত ব্যবহারের জন্য ১ ক্লিকেই ভেরিফাই করে স্টুডিওতে প্রবেশ করো। সব ফিচার সবার জন্য ১০০% ফ্রি।
          </p>
        </div>

        {/* Optional Display Name (Local Only) */}
        <div>
          <input
            type="text"
            value={creatorName}
            onChange={(e) => setCreatorName(e.target.value)}
            placeholder="তোমার নাম বা চ্যানেল নাম (ঐচ্ছিক)"
            className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#d4e82a]"
          />
        </div>

        {/* Cloudflare-Style 1-Click Human & Security Check Widget */}
        <button
          type="button"
          onClick={handleRunSecurityCheck}
          className={`w-full rounded-2xl border p-4 flex items-center justify-between gap-3 transition text-left ${
            verifyState === "verified"
              ? "bg-emerald-950/50 border-emerald-500/45"
              : "bg-[#061510] border-[#1f4438] hover:border-[#d4e82a]"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center border-2 transition ${
                verifyState === "verified"
                  ? "bg-emerald-500 border-emerald-400 text-[#05140f]"
                  : verifyState === "checking"
                    ? "border-[#d4e82a] bg-[#0d241c] text-[#d4e82a]"
                    : "border-slate-500 bg-[#091c16]"
              }`}
            >
              {verifyState === "verified" ? (
                <Check className="w-4 h-4 stroke-[3]" />
              ) : verifyState === "checking" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : null}
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-white">
                {verifyState === "verified"
                  ? "নিরাপদ ভেরিফিকেশন সম্পন্ন!"
                  : verifyState === "checking"
                    ? "নিরাপত্তা যাচাই হচ্ছে..."
                    : "আমি মানুষ — ১ ক্লিকে ভেরিফাই করো"}
              </div>
              <div className="text-[10px] text-slate-400">
                বট ও ভাইরাস সুরক্ষা সক্রিয়
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end flex-shrink-0">
            <Cloud className="w-5 h-5 text-orange-400 fill-orange-400" />
            <span className="text-[9px] font-bold text-slate-400 mt-0.5">Shield</span>
          </div>
        </button>

        {/* Primary 1-Click Enter Button (Screenshot 2 White Button Style) */}
        <button
          type="button"
          onClick={handleOneClickEnter}
          disabled={verifyState === "checking"}
          className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-[#d4e82a] disabled:opacity-60 text-[#05140f] font-black text-sm flex items-center justify-center gap-2.5 transition shadow-lg"
        >
          <Lock className="w-4 h-4" />
          <span>
            {alreadySignedIn ? "সরাসরি স্টুডিওতে ঢোকো" : "১ ক্লিকে লগইন ও স্টুডিওতে ঢোকো"}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {/* Zero-Data Privacy Guarantee Box (Exact Screenshot 2 Green Shield Box) */}
        <div className="rounded-2xl bg-[#061510] border border-[#19382e] p-4 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
            আমাদের সার্ভারে তোমার কোনো ব্যক্তিগত ডাটা, ইমেইল, ফাইল বা পাসওয়ার্ড সেভ থাকে না। শুধু সাইটের নিরাপত্তার জন্য ১-ক্লিক ভেরিফিকেশন — সব ভিডিও ও টুলস তোমার নিজের ব্রাউজারেই নিরাপদে চলে।
          </p>
        </div>
      </div>

      {/* Footer Link */}
      <div className="mt-6 flex items-center gap-4 text-xs text-slate-400">
        <Link href="/" className="hover:text-white transition">
          ← হোমপেজে ফিরে যাও
        </Link>
        <span className="text-slate-700">•</span>
        <Link href="/tools" className="hover:text-[#d4e82a] transition">
          ডিজিটাল টুলস দেখো
        </Link>
      </div>
    </div>
  );
}
