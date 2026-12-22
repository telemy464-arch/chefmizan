"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Play,
  ArrowRight,
  Wrench,
  Film,
  Newspaper,
  Sparkles,
  ShieldCheck,
  Check,
  Mic,
  Wand2,
  Layers,
  Download,
  LogIn,
  LogOut,
  ThumbsUp,
  MessageSquare,
  X,
  Send,
} from "lucide-react";
import ToolsHubClient from "@/components/ToolsHubClient";
import VideoStudioClient from "@/components/VideoStudioClient";
import { useStudioAuth } from "@/components/StudioAuthProvider";

interface Comment {
  id: string;
  author: string;
  text: string;
  time: string;
}

interface Article {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  image: string;
  youtubeId?: string;
  publishedAt: string;
  reads: number;
  likes: number;
  comments: Comment[];
  isLead?: boolean;
  isBreaking?: boolean;
}

const INITIAL_ARTICLES: Article[] = [
  {
    id: "llivia-enclave-day25",
    title: "Trapped Inside France: The Curious Spanish Enclave of Llívia",
    category: "Border Anomalies",
    summary:
      "Surrounded entirely by French territory, a lone Spanish town flies the Catalan flag in the heart of the Pyrenees.",
    content: `Deep inside the French department of Pyrénées-Orientales lies an extraordinary sovereign territory: Llívia. Although completely surrounded by French soil, Llívia is legally part of Spain's Girona province.\n\nThe origin of this territorial anomaly dates back to November 7, 1659, when the Treaty of the Pyrenees was signed between King Louis XIV of France and King Philip IV of Spain.`,
    image: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80",
    youtubeId: "UpHUF-MFQFg",
    publishedAt: "25m ago",
    reads: 1420,
    likes: 128,
    isLead: true,
    isBreaking: true,
    comments: [],
  },
  {
    id: "baarle-nassau-puzzle",
    title: "Borders Through Living Rooms: The Enclaves of Baarle-Nassau",
    category: "Border Anomalies",
    summary:
      "A town where dining tables sit in the Netherlands while the kitchen resides in Belgium.",
    content:
      "Baarle-Hertog and Baarle-Nassau represent the most fragmented international border on earth, consisting of 22 Belgian exclaves surrounded by Dutch soil, and 8 Dutch exclaves inside Belgian territory.",
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80",
    youtubeId: "ebWgF6fctmA",
    publishedAt: "1h ago",
    reads: 980,
    likes: 74,
    comments: [],
  },
  {
    id: "bir-tawil-unclaimed",
    title: "The Land Nobody Wants: Bir Tawil's Unclaimed Sovereignty",
    category: "Geopolitics",
    summary:
      "A 2,060-square-kilometer trapezoid of desert between Egypt and Sudan that neither country claims.",
    content:
      "Bir Tawil exists as a legal paradox created by conflicting 1899 political boundaries and 1902 administrative boundaries.",
    image: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80",
    publishedAt: "3h ago",
    reads: 2150,
    likes: 195,
    comments: [],
  },
];

type ActiveSection = "Home" | "Tools" | "Video SaaS Agent" | "News";

export default function HomePage() {
  const router = useRouter();
  const { user, isPro, todayExports, dailyLimit, signOut } = useStudioAuth();
  const [activeSection, setActiveSection] = useState<ActiveSection>("Home");

  // News state
  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [likedArticles, setLikedArticles] = useState<Record<string, boolean>>({});
  const [userNameInput, setUserNameInput] = useState("");
  const [userCommentText, setUserCommentText] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("portal_articles");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setArticles(parsed);
      } catch {
        // ignore invalid storage
      }
    }
  }, []);

  const handleOpenStudio = () => {
    if (user) {
      setActiveSection("Video SaaS Agent");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/login");
    }
  };

  const handleLogout = () => {
    void signOut();
  };

  const handleLike = (id: string) => {
    const isLiked = likedArticles[id];
    const updated = articles.map((a) =>
      a.id === id ? { ...a, likes: isLiked ? a.likes - 1 : a.likes + 1 } : a
    );
    setArticles(updated);
    setLikedArticles((prev) => ({ ...prev, [id]: !isLiked }));
    localStorage.setItem("portal_articles", JSON.stringify(updated));
  };

  const handleAddComment = (articleId: string) => {
    const text = userCommentText.trim();
    if (!text) return;
    const newComment: Comment = {
      id: Date.now().toString(),
      author: userNameInput.trim() || "Reader",
      text,
      time: "Just now",
    };
    const updated = articles.map((a) =>
      a.id === articleId ? { ...a, comments: [newComment, ...a.comments] } : a
    );
    setArticles(updated);
    setUserCommentText("");
    if (activeArticle && activeArticle.id === articleId) {
      setActiveArticle({ ...activeArticle, comments: [newComment, ...activeArticle.comments] });
    }
    localStorage.setItem("portal_articles", JSON.stringify(updated));
  };

  // Full-screen Video Studio Mode (No extra homepage banner!)
  if (activeSection === "Video SaaS Agent") {
    return (
      <VideoStudioClient
        onNavigateTab={(tab) => {
          setActiveSection(tab);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#05140f] text-slate-100 flex flex-col selection:bg-[#d4e82a] selection:text-[#05140f]">
      {/* SLIM FAST-LOADING TOP NAVBAR (Screenshot 1 Style) */}
      <header className="h-14 border-b border-[#163329] bg-[#04100c]/95 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setActiveSection("Home")}
            className="flex items-center gap-1.5 flex-shrink-0"
          >
            <span className="text-base font-black tracking-tight text-white">
              Chef <span className="text-[#d4e82a]">Mizan</span>
            </span>
            <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-[#d4e82a]/15 text-[#d4e82a] border border-[#d4e82a]/35">
              Pro
            </span>
          </button>

          {/* Center Navigation */}
          <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none">
            {[
              { id: "Home" as ActiveSection, label: "হোম", icon: Sparkles },
              { id: "Tools" as ActiveSection, label: "Tools", icon: Wrench },
              { id: "Video SaaS Agent" as ActiveSection, label: "Video Studio", icon: Film },
              { id: "News" as ActiveSection, label: "News", icon: Newspaper },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === "Video SaaS Agent") {
                      handleOpenStudio();
                    } else {
                      setActiveSection(item.id);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 transition ${
                    isActive
                      ? "bg-[#112d23] text-[#d4e82a] border border-[#244c3f]"
                      : "text-slate-300 hover:text-white hover:bg-[#0b2019]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Auth / Studio CTA */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/35 text-[11px] font-bold text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="max-w-[110px] truncate">
                    {isPro ? "PRO" : `ফ্রি ${todayExports}/${dailyLimit}`} •{" "}
                    {user.displayName || user.email}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="লগআউট"
                  className="p-1.5 rounded-lg bg-[#0b2019] hover:bg-rose-950/60 border border-[#1d3e33] text-slate-400 hover:text-rose-300 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-200 hover:text-[#d4e82a] inline-flex items-center gap-1 transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Google লগইন</span>
              </Link>
            )}

            <button
              type="button"
              onClick={handleOpenStudio}
              className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#d4e82a] text-[#05140f] text-xs font-black transition shadow"
            >
              ফ্রি শুরু করো →
            </button>
          </div>
        </div>
      </header>

      {/* ==================== COMPACT FAST-LOADING HOMEPAGE (Screenshot 1 Inspired) ==================== */}
      {activeSection === "Home" && (
        <main className="flex-1">
          {/* HERO SECTION */}
          <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-10 text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0b2019] border border-[#1f4438] text-[11px] font-bold text-[#d4e82a]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>প্রতিদিন ২টি ফ্রি HD ভিডিও • PRO আনলিমিটেড মাত্র ৳৯৯/মাস</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.12]">
              স্ক্রিপ্ট দাও।
              <br />
              <span className="text-[#d4e82a]">অ্যানিমেটেড ভিডিও নাও।</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              আসল Gmail দিয়ে লগইন করে প্রতিদিন ২টি ফ্রি ভিডিও বানাও — ১৯টি প্রো মোশন ইফেক্ট, ৬টি টেক্সট
              অ্যানিমেশন ও ক্যাপকাট-স্টাইল টাইমলাইন। আনলিমিটেড ও ওয়াটারমার্ক-ফ্রি PRO মাত্র ৳৯৯/মাস।
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleOpenStudio}
                className="px-6 py-3.5 rounded-xl bg-[#d4e82a] hover:bg-[#e3f546] text-[#05140f] font-black text-sm inline-flex items-center gap-2 transition shadow-lg"
              >
                <span>ফ্রি ভিডিও বানাও</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setActiveSection("Tools")}
                className="px-5 py-3.5 rounded-xl bg-[#091c16] hover:bg-[#102b22] border border-[#1f4438] text-white font-bold text-sm inline-flex items-center gap-2 transition"
              >
                <Wrench className="w-4 h-4 text-[#d4e82a]" />
                <span>ডিজিটাল টুলস দেখো</span>
              </button>
            </div>

            {/* Lightweight Visual Strip (Zero Heavy Images = Instant Vercel Load!) */}
            <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
              {/* Left Card: Stat Preview */}
              <div className="rounded-2xl bg-gradient-to-br from-[#142157] to-[#273d91] border border-white/10 p-5 flex flex-col justify-between text-left min-h-[170px]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                  বোল্ড কাইনেটিক
                </span>
                <div>
                  <div className="text-4xl font-black text-white">৯৫%</div>
                  <div className="text-xs font-bold text-blue-100 mt-1">
                    সময় বাঁচবে • ১ ক্লিকে AI সিন
                  </div>
                </div>
              </div>

              {/* Center Phone Mockup Card */}
              <div className="rounded-2xl bg-[#091c16] border-2 border-[#d4e82a]/60 p-5 flex flex-col items-center justify-center text-center shadow-2xl min-h-[170px]">
                <div className="w-10 h-10 rounded-full bg-[#d4e82a] text-[#05140f] flex items-center justify-center mb-3">
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </div>
                <div className="text-base font-black text-white">Chef Mizan Studio</div>
                <div className="text-xs text-[#d4e82a] font-bold mt-0.5">
                  Reels • Shorts • YouTube HD
                </div>
                <div className="mt-2.5 flex gap-1.5 text-[10px] font-mono text-slate-300">
                  <span className="px-2 py-0.5 rounded bg-[#05140f] border border-[#1d3e33]">৯:১৬</span>
                  <span className="px-2 py-0.5 rounded bg-[#05140f] border border-[#1d3e33]">১৬:৯</span>
                  <span className="px-2 py-0.5 rounded bg-[#05140f] border border-[#1d3e33]">১:১</span>
                </div>
              </div>

              {/* Right Card: Clean Explainer Preview */}
              <div className="rounded-2xl bg-white text-slate-900 border border-slate-200 p-5 flex flex-col justify-between text-left min-h-[170px]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  ক্লিন এক্সপ্লেইনার
                </span>
                <div className="space-y-1.5">
                  <div className="text-sm font-black">১৯টি প্রো মোশন ইফেক্ট</div>
                  <div className="text-xs text-slate-600">
                    Orbit, Liquid Glass, Chat Takeover, Phone Mockup ও CapCut টাইমলাইন।
                  </div>
                </div>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-400 pt-2">
              {[
                "১০০% ফ্রি • কোনো কার্ড নেই",
                "কোনো ইউজার ডাটা সেভ হয় না",
                "Cloudflare AI + Gemini / Claude সাপোর্ট",
                "ওয়াটারমার্ক ছাড়া HD ডাউনলোড",
              ].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#d4e82a]" />
                  <span>{t}</span>
                </span>
              ))}
            </div>
          </section>

          {/* COMPACT 4-STEP HOW IT WORKS (Screenshot 1 Section 2) */}
          <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 border-t border-[#143026]">
            <div className="text-center mb-7">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                ৪ ধাপে স্ক্রিপ্ট থেকে রেডি ভিডিও
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                কোনো সফটওয়্যার ইনস্টল বা এডিটিং অভিজ্ঞতা ছাড়াই সরাসরি ব্রাউজারে।
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  num: "১",
                  icon: Mic,
                  title: "ভয়েস ও স্ক্রিপ্ট দাও",
                  desc: "অডিও আপলোড বা সরাসরি মাইকে রেকর্ড করো, স্ক্রিপ্ট বসাও।",
                },
                {
                  num: "২",
                  icon: Wand2,
                  title: "AI দিয়ে সিন বানাও",
                  desc: "Cloudflare ফ্রি AI অথবা Claude/Gemini প্রম্পটে ১ ক্লিকে সিন।",
                },
                {
                  num: "৩",
                  icon: Layers,
                  title: "ক্যাপকাট-স্টাইল এডিট",
                  desc: "১৯টি ইফেক্ট, ৬টি টেক্সট FX ও ৪-ট্র্যাক টাইমলাইনে সাজাও।",
                },
                {
                  num: "৪",
                  icon: Download,
                  title: "ফ্রি HD ডাউনলোড",
                  desc: "ওয়াটারমার্ক ছাড়া সরাসরি ব্রাউজার থেকেই ভিডিও সেভ করো।",
                },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="bg-[#091c16] border border-[#19382e] rounded-2xl p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-lg bg-[#d4e82a] text-[#05140f] text-xs font-black flex items-center justify-center">
                        {step.num}
                      </span>
                      <Icon className="w-4 h-4 text-emerald-400" />
                    </div>
                    <h3 className="text-sm font-bold text-white">{step.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* COMPACT BOTTOM CTA BANNER */}
          <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12">
            <div className="bg-[#091c16] border border-[#1f4438] rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  আজকের স্ক্রিপ্ট, আজকেই ভিডিও।
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  ১-ক্লিক নিরাপদ লগইন — আমাদের সার্ভারে তোমার কোনো ডাটা সংরক্ষণ করা হয় না।
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenStudio}
                className="px-6 py-3 rounded-xl bg-[#d4e82a] hover:bg-[#e3f546] text-[#05140f] font-black text-sm inline-flex items-center gap-2 transition flex-shrink-0"
              >
                <span>ফ্রি শুরু করো</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        </main>
      )}

      {/* ==================== TOOLS TAB ==================== */}
      {activeSection === "Tools" && (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
          <ToolsHubClient embedded />
        </main>
      )}

      {/* ==================== NEWS TAB ==================== */}
      {activeSection === "News" && (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#163329]">
            <h1 className="text-xl sm:text-2xl font-black text-white">
              Chef Mizan • News & Investigations
            </h1>
            <span className="text-xs text-slate-400">{articles.length} Reports</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {articles.map((article) => (
              <article
                key={article.id}
                className="bg-[#091c16] border border-[#19382e] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#2c5c4b] transition"
              >
                <div>
                  <div
                    onClick={() => setActiveArticle(article)}
                    className="relative aspect-video bg-[#040e0b] cursor-pointer overflow-hidden"
                  >
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-full object-cover hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-[#05140f]/90 text-[#d4e82a] text-[10px] font-bold border border-[#1f4438]">
                      {article.category}
                    </span>
                  </div>
                  <div className="p-4">
                    <h2
                      onClick={() => setActiveArticle(article)}
                      className="text-sm font-bold text-white hover:text-[#d4e82a] cursor-pointer line-clamp-2 transition"
                    >
                      {article.title}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{article.summary}</p>
                  </div>
                </div>
                <div className="px-4 py-2.5 border-t border-[#163329] flex items-center justify-between text-xs text-slate-400">
                  <span>{article.publishedAt}</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleLike(article.id)}
                      className={`inline-flex items-center gap-1 ${
                        likedArticles[article.id] ? "text-[#d4e82a] font-bold" : "hover:text-white"
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" /> {article.likes}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveArticle(article)}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> {article.comments.length}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </main>
      )}

      {/* ARTICLE READER MODAL */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#091c16] border border-[#214539] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 my-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase text-[#d4e82a]">
                  {activeArticle.category}
                </span>
                <h2 className="text-xl font-black text-white mt-1">{activeArticle.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="p-2 rounded-xl bg-[#061510] text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeArticle.youtubeId ? (
              <div className="aspect-video rounded-2xl overflow-hidden bg-black border border-[#19382e]">
                <iframe
                  src={`https://www.youtube.com/embed/${activeArticle.youtubeId}`}
                  title={activeArticle.title}
                  className="w-full h-full"
                  allowFullScreen
                />
              </div>
            ) : (
              <img
                src={activeArticle.image}
                alt={activeArticle.title}
                className="w-full max-h-72 object-cover rounded-2xl border border-[#19382e]"
              />
            )}

            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
              {activeArticle.content}
            </p>

            <div className="pt-4 border-t border-[#163329] space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={userNameInput}
                  onChange={(e) => setUserNameInput(e.target.value)}
                  placeholder="তোমার নাম"
                  className="w-1/3 bg-[#061510] border border-[#1c3b30] rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={userCommentText}
                  onChange={(e) => setUserCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddComment(activeArticle.id)}
                  placeholder="মতামত লেখো..."
                  className="flex-1 bg-[#061510] border border-[#1c3b30] rounded-xl px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => handleAddComment(activeArticle.id)}
                  className="px-3.5 py-2 rounded-xl bg-[#d4e82a] text-[#05140f] font-black text-xs inline-flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMPACT FOOTER */}
      <footer className="border-t border-[#143026] bg-[#040e0b] py-6 text-xs text-slate-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-black text-white">
              Chef <span className="text-[#d4e82a]">Mizan</span> Pro
            </span>
            <span>• © 2026 chefmizan.cyou</span>
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => setActiveSection("Home")} className="hover:text-white">
              হোম
            </button>
            <button type="button" onClick={() => setActiveSection("Tools")} className="hover:text-white">
              Tools
            </button>
            <button type="button" onClick={handleOpenStudio} className="hover:text-[#d4e82a]">
              Video Studio
            </button>
            <button type="button" onClick={() => setActiveSection("News")} className="hover:text-white">
              News
            </button>
            <Link href="/login" className="hover:text-[#d4e82a]">
              লগইন
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
