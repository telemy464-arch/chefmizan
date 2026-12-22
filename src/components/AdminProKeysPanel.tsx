"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Crown,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { useStudioAuth } from "@/components/StudioAuthProvider";
import {
  adminCreateLicenseKey,
  adminDeleteLicenseKey,
  adminListLicenseKeys,
  adminListUsers,
  adminSaveBillingSettings,
  adminSetUserPlan,
  isUserActivePro,
  type LicenseKeyDoc,
  type UserAccountDoc,
} from "@/lib/studioBilling";
import { ADMIN_EMAIL } from "@/lib/firebase";

export default function AdminProKeysPanel() {
  const { user, isAdmin, billingSettings, signInWithGoogle, refreshBillingSettings } =
    useStudioAuth();

  const [keys, setKeys] = useState<LicenseKeyDoc[]>([]);
  const [users, setUsers] = useState<UserAccountDoc[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [creatingKey, setCreatingKey] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [durationDays, setDurationDays] = useState<number>(30);
  const [note, setNote] = useState<string>("");
  const [copiedCode, setCopiedCode] = useState<string>("");
  const [statusMsg, setStatusMsg] = useState<string>("");

  // Billing settings form
  const [monthlyPriceBdt, setMonthlyPriceBdt] = useState<number>(
    billingSettings.monthlyPriceBdt
  );
  const [bkashNumber, setBkashNumber] = useState<string>(billingSettings.bkashNumber);
  const [nagadNumber, setNagadNumber] = useState<string>(billingSettings.nagadNumber);
  const [whatsappNumber, setWhatsappNumber] = useState<string>(
    billingSettings.whatsappNumber
  );
  const [instructions, setInstructions] = useState<string>(billingSettings.instructions);

  useEffect(() => {
    setMonthlyPriceBdt(billingSettings.monthlyPriceBdt);
    setBkashNumber(billingSettings.bkashNumber);
    setNagadNumber(billingSettings.nagadNumber);
    setWhatsappNumber(billingSettings.whatsappNumber);
    setInstructions(billingSettings.instructions);
  }, [billingSettings]);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [k, u] = await Promise.all([adminListLicenseKeys(), adminListUsers()]);
      setKeys(k);
      setUsers(u);
    } catch (err) {
      console.error(err);
      setStatusMsg("ডেটা লোড করতে সমস্যা হয়েছে।");
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadAll();
    }
  }, [isAdmin, loadAll]);

  const handleGenerateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email || !isAdmin) return;
    setCreatingKey(true);
    setStatusMsg("");
    try {
      const created = await adminCreateLicenseKey(user.email, durationDays, note);
      setKeys((prev) => [created, ...prev]);
      setNote("");
      setStatusMsg(`নতুন Pro Key তৈরি হয়েছে: ${created.code}`);
      try {
        await navigator.clipboard.writeText(created.code);
        setCopiedCode(created.code);
        setTimeout(() => setCopiedCode(""), 2500);
      } catch {
        // ignore
      }
    } catch (err) {
      console.error(err);
      setStatusMsg("Pro Key তৈরি করতে সমস্যা হয়েছে।");
    } finally {
      setCreatingKey(false);
    }
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(""), 2000);
    } catch {
      // ignore
    }
  };

  const handleDeleteKey = async (code: string) => {
    try {
      await adminDeleteLicenseKey(code);
      setKeys((prev) => prev.filter((k) => k.code !== code));
      setStatusMsg(`Key ${code} ডিলিট করা হয়েছে।`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleUserPlan = async (target: UserAccountDoc) => {
    const active = isUserActivePro(target);
    const nextPlan = active ? "free" : "pro";
    try {
      await adminSetUserPlan(target.uid, nextPlan, 30);
      await loadAll();
      setStatusMsg(
        `${target.email} এখন ${nextPlan === "pro" ? "PRO (৩০ দিন)" : "Free"} প্ল্যানে আপডেট হয়েছে।`
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveBilling = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setStatusMsg("");
    try {
      await adminSaveBillingSettings({
        monthlyPriceBdt,
        bkashNumber,
        nagadNumber,
        whatsappNumber,
        instructions,
      });
      await refreshBillingSettings();
      setStatusMsg("পেমেন্ট সেটিংস (৳৯৯ / বিকাশ / নগদ / WhatsApp) সেভ হয়েছে!");
    } catch (err) {
      console.error(err);
      setStatusMsg("সেটিংস সেভ করতে সমস্যা হয়েছে।");
    } finally {
      setSavingSettings(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-slate-900/90 p-8 text-center">
        <Crown className="mx-auto mb-3 h-10 w-10 text-amber-400" />
        <h2 className="text-xl font-black text-white">
          Pro Key & User Manager (Admin Only)
        </h2>
        <p className="mx-auto mt-2 max-w-md text-xs text-slate-400">
          Pro License Key জেনারেট করতে এবং ইউজারদের Free/Pro কন্ট্রোল করতে আপনার অ্যাডমিন Gmail (
          <span className="font-mono text-amber-300">{ADMIN_EMAIL}</span>) দিয়ে Google Sign-In করুন।
        </p>
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
        >
          <ShieldCheck className="h-4 w-4" />
          Admin Google Sign-In করুন
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300">
          {statusMsg}
        </div>
      )}

      {/* 1. Generate Pro License Key */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-black text-white">
              নতুন Pro License Key জেনারেট করুন
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void loadAll()}
            disabled={loadingData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`} />
            রিফ্রেশ
          </button>
        </div>

        <form onSubmit={handleGenerateKey} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <label className="mb-1 block text-[11px] font-bold text-slate-400">মেয়াদ</label>
            <select
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-white"
            >
              <option value={30}>৩০ দিন (১ মাস — ৳৯৯)</option>
              <option value={90}>৯০ দিন (৩ মাস)</option>
              <option value={365}>৩৬৫ দিন (১ বছর)</option>
              <option value={3650}>লাইফটাইম (১০ বছর)</option>
            </select>
          </div>
          <div className="sm:col-span-6">
            <label className="mb-1 block text-[11px] font-bold text-slate-400">
              নোট / bKash TrxID (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="যেমন: Rahim bKash TrxID 9X82..."
              maxLength={120}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white"
            />
          </div>
          <div className="flex items-end sm:col-span-3">
            <button
              type="submit"
              disabled={creatingKey}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-amber-300 disabled:opacity-60"
            >
              {creatingKey ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              নতুন Key বানাও
            </button>
          </div>
        </form>

        {/* Key List */}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                <th className="py-2 pr-3">License Key</th>
                <th className="py-2 pr-3">মেয়াদ</th>
                <th className="py-2 pr-3">স্ট্যাটাস</th>
                <th className="py-2 pr-3">ব্যবহারকারী</th>
                <th className="py-2 pr-3">নোট</th>
                <th className="py-2 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {keys.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    এখনো কোনো Pro Key তৈরি করা হয়নি। উপরে &ldquo;নতুন Key বানাও&rdquo; বাটনে ক্লিক করুন।
                  </td>
                </tr>
              ) : (
                keys.map((k) => (
                  <tr key={k.code} className="hover:bg-slate-800/30">
                    <td className="py-2.5 pr-3 font-mono font-bold text-amber-300">
                      {k.code}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-300">{k.durationDays} দিন</td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                          k.status === "unused"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {k.status === "unused" ? "অব্যবহৃত" : "ব্যবহৃত"}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-400">
                      {k.usedByEmail || "—"}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-400">{k.note || "—"}</td>
                    <td className="py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleCopy(k.code)}
                          className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
                          title="কপি করুন"
                        >
                          {copiedCode === k.code ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteKey(k.code)}
                          className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20"
                          title="ডিলিট করুন"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Registered Users & Instant Free/Pro Toggle */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-emerald-400" />
          <h2 className="text-base font-black text-white">
            রেজিস্টার্ড Gmail ইউজার ({users.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                <th className="py-2 pr-3">ইমেইল</th>
                <th className="py-2 pr-3">প্ল্যান</th>
                <th className="py-2 pr-3">আজকের এক্সপোর্ট</th>
                <th className="py-2 pr-3">মোট এক্সপোর্ট</th>
                <th className="py-2 text-right">১-ক্লিক কন্ট্রোল</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    এখনো কোনো ইউজার লগইন করেনি।
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const activePro = isUserActivePro(u);
                  return (
                    <tr key={u.uid} className="hover:bg-slate-800/30">
                      <td className="py-2.5 pr-3 font-medium text-white">{u.email}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                            activePro
                              ? "bg-amber-400/20 text-amber-300"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {activePro ? `PRO (${u.proDurationDays}d)` : "Free"}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-300">{u.dailyCount}</td>
                      <td className="py-2.5 pr-3 text-slate-300">{u.totalExports}</td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => void handleToggleUserPlan(u)}
                          className={`rounded-lg px-3 py-1 text-[11px] font-bold ${
                            activePro
                              ? "bg-slate-800 text-slate-300 hover:bg-red-500/20 hover:text-red-300"
                              : "bg-amber-400 text-slate-950 hover:bg-amber-300"
                          }`}
                        >
                          {activePro ? "Free করুন" : "PRO চালু করুন"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Payment & Contact Settings */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <h2 className="mb-4 text-base font-black text-white">
          Pro প্ল্যান দাম ও পেমেন্ট কন্টাক্ট সেটিংস
        </h2>
        <form onSubmit={handleSaveBilling} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-400">
              মাসিক দাম (টাকা)
            </label>
            <input
              type="number"
              value={monthlyPriceBdt}
              onChange={(e) => setMonthlyPriceBdt(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-400">
              WhatsApp নম্বর (যেমন: 88017XXXXXXXX)
            </label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="8801XXXXXXXXX"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-400">
              bKash নম্বর
            </label>
            <input
              type="text"
              value={bkashNumber}
              onChange={(e) => setBkashNumber(e.target.value)}
              placeholder="01XXXXXXXXX (Personal)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-400">
              Nagad নম্বর
            </label>
            <input
              type="text"
              value={nagadNumber}
              onChange={(e) => setNagadNumber(e.target.value)}
              placeholder="01XXXXXXXXX (Personal)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold text-slate-400">
              পেমেন্ট নির্দেশনা
            </label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              maxLength={300}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {savingSettings ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              পেমেন্ট সেটিংস সেভ করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
