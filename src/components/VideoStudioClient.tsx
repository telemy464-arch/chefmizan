"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Download,
  KeyRound,
  Upload,
  Mic,
  Square,
  Plus,
  Trash2,
  Copy,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  CheckCircle2,
  ExternalLink,
  Volume2,
  VolumeX,
  Film,
  Layers,
  Wand2,
  AlertCircle,
  Loader2,
  Smartphone,
  Monitor,
  Square as SquareIcon,
  FileText,
  AudioWaveform,
  Cloud,
  ArrowRight,
  Wrench,
  Newspaper,
} from "lucide-react";
import {
  StudioScene,
  SceneTemplateType,
  AspectRatio,
  AnimationPace,
  StudioTheme,
  STUDIO_THEMES,
  TEMPLATE_CATALOG,
  ASPECT_DIMENSIONS,
  SAMPLE_SCRIPTS,
  DEFAULT_INITIAL_SCENES,
  autoGenerateScenesFromScript,
} from "@/data/studioTemplates";
import { renderMotionFrame } from "@/lib/motionCanvasRenderer";

const CF_ACCOUNT_STORAGE_KEY = "motion_studio_cf_account_id";
const CF_TOKEN_STORAGE_KEY = "motion_studio_cf_api_token";
const CF_NEURONS_USED_KEY = "motion_studio_cf_neurons_v1";

const STEPS = [
  { id: 1, bnNum: "১", label: "ভয়েস" },
  { id: 2, bnNum: "২", label: "অ্যানিমেশন" },
  { id: 3, bnNum: "৩", label: "AI-এর উত্তর" },
  { id: 4, bnNum: "৪", label: "এডিট" },
  { id: 5, bnNum: "৫", label: "ডাউনলোড" },
] as const;

const WAVEFORM_BARS = [
  24, 48, 35, 72, 90, 52, 40, 84, 66, 30, 58, 95, 76, 44, 62, 88, 38, 70, 54, 92, 46, 64, 80, 34,
  56, 86, 74, 42, 68, 94, 50, 36, 78, 60, 88, 44, 66, 90, 52, 32, 74, 82, 48, 60, 40, 70, 55, 28,
];

function formatTime(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = Math.floor(s % 60);
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

function StylePreviewArtwork({ theme }: { theme: StudioTheme }) {
  switch (theme.visualStyle) {
    case "bold-kinetic":
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-4 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="text-[10px] text-blue-200/80 mb-1 tracking-wider">বোল্ড স্ট্যাট</div>
          <div className="text-5xl font-black text-white tracking-tight leading-none drop-shadow-md">
            {theme.previewStat}
          </div>
          <div className="w-24 h-0.5 bg-white/30 my-3" />
          <div className="text-xs font-bold text-white/95 leading-snug">{theme.previewTitle}</div>
          <span className="mt-4 px-3 py-1 rounded-md bg-yellow-400 text-slate-950 text-[10px] font-black">
            ফোন ধরে
          </span>
        </div>
      );

    case "cinematic-3d":
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-between p-4 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="text-[11px] font-bold text-indigo-100 mt-4 leading-snug">
            যেখানে মানুষ ১০০ বছর বাঁচে
          </div>
          <div className="w-28 h-28 rounded-full border border-indigo-400/40 bg-indigo-500/15 flex items-center justify-center relative shadow-inner">
            <div className="w-20 h-20 rounded-full border border-dashed border-sky-400/50 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-sky-400 shadow-[0_0_14px_#38bdf8]" />
            </div>
          </div>
          <div className="space-y-1 mb-2">
            <div className="text-xs font-black text-white">গ্লোবাল থ্রিডি</div>
            <div className="text-[10px] text-indigo-300">ডকুমেন্টারি লুক</div>
          </div>
        </div>
      );

    case "clean-explainer":
      return (
        <div
          className="w-full h-full flex flex-col justify-between p-4 relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="text-xs font-black text-slate-900 text-center mt-2">
            {theme.previewTitle}
          </div>
          <div className="bg-white rounded-xl border border-slate-200 shadow-md p-3 space-y-2 my-auto">
            <div className="flex justify-end">
              <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[9px] font-semibold">
                একটি সুন্দর ভিডিও বানাও
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[9px] text-slate-600 font-medium">অ্যানিমেশন তৈরি হচ্ছে...</span>
            </div>
            <div className="h-2 w-4/5 rounded bg-slate-100" />
            <div className="h-2 w-3/5 rounded bg-slate-100" />
          </div>
          <div className="text-[10px] font-bold text-slate-800 text-center">
            স্পষ্ট <span className="text-blue-600">বাংলা সাবটাইটেল</span>
          </div>
        </div>
      );

    case "pro-emerald":
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-4 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/90 border border-[#d4e82a]/40 text-[#d4e82a] text-[9px] font-bold mb-3">
            বাংলা + English অ্যানিমেশন স্টুডিও
          </span>
          <div className="text-base font-black text-white leading-tight">স্ক্রিপ্ট দাও।</div>
          <div className="mt-1 px-2 py-0.5 rounded bg-[#d4e82a]/20 border border-[#d4e82a]/40 text-[#d4e82a] text-sm font-black">
            অ্যানিমেটেড ভিডিও নাও।
          </div>
          <div className="mt-5 flex gap-2">
            <span className="w-7 h-7 rounded-lg bg-white/10 border border-white/10" />
            <span className="w-7 h-7 rounded-lg bg-[#d4e82a]/20 border border-[#d4e82a]/40" />
            <span className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-400/30" />
          </div>
        </div>
      );

    case "tech-launch":
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-4 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="text-xs font-bold text-rose-100 mb-3">{theme.previewTitle}</div>
          <div className="w-full bg-white/95 rounded-full px-3 py-2 flex items-center justify-between shadow-lg">
            <span className="text-[9px] text-slate-500 truncate">Make a SaaS video...</span>
            <span className="w-4 h-4 rounded-full bg-rose-500 flex-shrink-0" />
          </div>
          <div className="mt-6 text-[10px] font-semibold text-rose-200/90">
            প্রোডাক্ট লঞ্চ ও <span className="text-amber-300 font-bold">AI টুল লুক</span>
          </div>
        </div>
      );

    case "victory-bd":
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-4 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="text-[10px] font-bold text-emerald-200 mb-3">মহান বিজয় দিবস</div>
          <div className="w-24 h-14 rounded-md bg-[#006a4e] border border-emerald-400/40 flex items-center justify-center shadow-lg mb-4">
            <div className="w-7 h-7 rounded-full bg-[#f42a41]" />
          </div>
          <div className="text-sm font-black text-white">{theme.previewTitle}</div>
          <div className="text-[10px] text-emerald-200/90 mt-1">১৬ ডিসেম্বর ১৯৭১</div>
        </div>
      );

    case "warm-paper":
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-4 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="text-[10px] font-bold text-orange-700 mb-2">ছোট্ট একটা টিপস</div>
          <div className="w-16 h-16 rounded-full border-2 border-dashed border-stone-500/50 bg-amber-100/70 flex items-center justify-center mb-3">
            <Sparkles className="w-7 h-7 text-amber-700" />
          </div>
          <div className="text-sm font-black text-stone-900">{theme.previewTitle}</div>
          <div className="text-[10px] text-stone-600 mt-1">স্টোরিটেলিং পেপার স্টাইল</div>
        </div>
      );

    case "classic-motion":
    default:
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-4 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="w-16 h-16 rounded-2xl bg-sky-400/25 border border-sky-300/40 flex items-center justify-center text-3xl font-black text-white mb-3 shadow-lg">
            {theme.previewStat || "৬"}
          </div>
          <div className="text-sm font-black text-white leading-snug">{theme.previewTitle}</div>
          <div className="mt-2 h-1 w-12 rounded-full bg-yellow-300" />
        </div>
      );
  }
}

export interface VideoStudioClientProps {
  embedded?: boolean;
  onNavigateTab?: (tab: "Tools" | "News") => void;
}

export default function VideoStudioClient({
  embedded = false,
  onNavigateTab,
}: VideoStudioClientProps) {
  // 5-Step Wizard state (matching MotionZ Pro flow)
  const [activeStep, setActiveStep] = useState<number>(1);

  // Step 1: Voice, Script, Format, Look
  const [script, setScript] = useState(SAMPLE_SCRIPTS.bn);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("9:16");
  const [themeId, setThemeId] = useState<string>("pro-emerald");
  const [showStyleGallery, setShowStyleGallery] = useState<boolean>(true);
  const [animationPace, setAnimationPace] = useState<AnimationPace>("standard");
  const [brandWatermark, setBrandWatermark] = useState<string>("");

  // Voiceover Audio Upload & Live Microphone Recorder
  const [audioUrl, setAudioUrl] = useState<string>("");
  const [audioName, setAudioName] = useState<string>("");
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordSeconds, setRecordSeconds] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const micRecorderRef = useRef<MediaRecorder | null>(null);
  const micChunksRef = useRef<BlobPart[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Scenes & Timeline state
  const [scenes, setScenes] = useState<StudioScene[]>(DEFAULT_INITIAL_SCENES);
  const [selectedSceneId, setSelectedSceneId] = useState<string>(DEFAULT_INITIAL_SCENES[0].id);

  // Playback & Export state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [statusBanner, setStatusBanner] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  // Cloudflare Free AI Account (BYOK) state
  const [showCfModal, setShowCfModal] = useState<boolean>(false);
  const [cfAccountId, setCfAccountId] = useState<string>("");
  const [cfApiToken, setCfApiToken] = useState<string>("");
  const [neuronsUsedToday, setNeuronsUsedToday] = useState<number>(0);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [lastEngineUsed, setLastEngineUsed] = useState<string>("Instant Smart Director");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);

  // Load saved Cloudflare credentials & daily neuron counter
  useEffect(() => {
    try {
      setCfAccountId(localStorage.getItem(CF_ACCOUNT_STORAGE_KEY) || "");
      setCfApiToken(localStorage.getItem(CF_TOKEN_STORAGE_KEY) || "");
      const savedNeurons = localStorage.getItem(CF_NEURONS_USED_KEY);
      if (savedNeurons) {
        const parsed = JSON.parse(savedNeurons) as { date: string; used: number };
        const today = new Date().toISOString().slice(0, 10);
        if (parsed.date === today) {
          setNeuronsUsedToday(parsed.used || 0);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const hasCloudflareKey = Boolean(cfAccountId.trim() && cfApiToken.trim());
  const neuronsRemaining = Math.max(0, 10000 - neuronsUsedToday);
  const maskedToken =
    cfApiToken.trim().length > 6 ? `...${cfApiToken.trim().slice(-5)}` : cfApiToken.trim();

  const activeTheme = useMemo(
    () => STUDIO_THEMES.find((t) => t.id === themeId) || STUDIO_THEMES[0],
    [themeId]
  );

  const dimensions = ASPECT_DIMENSIONS[aspectRatio];

  const sceneTimeline = useMemo(() => {
    let cursor = 0;
    return scenes.map((scene) => {
      const start = cursor;
      const end = cursor + scene.duration;
      cursor = end;
      return { scene, start, end };
    });
  }, [scenes]);

  const totalDuration = useMemo(
    () => scenes.reduce((sum, s) => sum + s.duration, 0),
    [scenes]
  );

  const selectedScene = useMemo(
    () => scenes.find((s) => s.id === selectedSceneId) || scenes[0],
    [scenes, selectedSceneId]
  );

  const getSceneAtTime = useCallback(
    (t: number) => {
      for (const entry of sceneTimeline) {
        if (t >= entry.start && t < entry.end) {
          return { scene: entry.scene, elapsed: t - entry.start };
        }
      }
      const last = sceneTimeline[sceneTimeline.length - 1];
      if (!last) return null;
      return { scene: last.scene, elapsed: last.scene.duration };
    },
    [sceneTimeline]
  );

  const drawAtTime = useCallback(
    (t: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const info = getSceneAtTime(t);
      if (!info) return;

      renderMotionFrame({
        ctx,
        width: dimensions.width,
        height: dimensions.height,
        scene: info.scene,
        sceneElapsed: info.elapsed,
        globalTime: t,
        totalDuration,
        theme: activeTheme,
        brandWatermark: brandWatermark.trim() || undefined,
      });
    },
    [getSceneAtTime, dimensions, totalDuration, activeTheme, brandWatermark]
  );

  useEffect(() => {
    if (activeStep === 4 || activeStep === 5) {
      drawAtTime(currentTime);
    }
  }, [drawAtTime, currentTime, activeStep]);

  // Playback loop for Canvas Preview
  useEffect(() => {
    if (!isPlaying || isExporting) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    lastTickRef.current = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;

      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= totalDuration) {
          setIsPlaying(false);
          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
          }
          return 0;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, isExporting, totalDuration]);

  // === AUDIO UPLOAD & MICROPHONE RECORDING ===
  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setAudioName(file.name);
    setIsAudioPlaying(false);

    const tempAudio = new Audio(url);
    tempAudio.onloadedmetadata = () => {
      if (Number.isFinite(tempAudio.duration) && tempAudio.duration > 0) {
        setAudioDuration(tempAudio.duration);
      }
    };
  };

  const handleToggleMicRecord = async () => {
    if (isRecording) {
      micRecorderRef.current?.stop();
      setIsRecording(false);
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      micChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) micChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(micChunksRef.current, { type: "audio/webm" });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setAudioName(`voice-recording-${Date.now()}.webm`);
        setAudioDuration(Math.max(1, recordSeconds));
      };

      micRecorderRef.current = recorder;
      recorder.start();
      setRecordSeconds(0);
      setIsRecording(true);
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setStatusBanner({
        type: "error",
        text: "মাইক্রোফোন অ্যাক্সেস পাওয়া যায়নি। ব্রাউজারে Microphone পারমিশন দিন অথবা অডিও ফাইল আপলোড করুন।",
      });
    }
  };

  const toggleStandaloneAudioPreview = () => {
    if (!audioRef.current || !audioUrl) return;
    if (isAudioPlaying) {
      audioRef.current.pause();
      setIsAudioPlaying(false);
    } else {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      setIsAudioPlaying(true);
    }
  };

  // === CLOUDFLARE KEY MANAGEMENT ===
  const handleSaveCloudflareKey = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(CF_ACCOUNT_STORAGE_KEY, cfAccountId.trim());
      localStorage.setItem(CF_TOKEN_STORAGE_KEY, cfApiToken.trim());
    } catch {
      // ignore storage errors
    }
    setShowCfModal(false);
    setStatusBanner({
      type: "ok",
      text:
        cfAccountId.trim() && cfApiToken.trim()
          ? "তোমার Cloudflare ফ্রি AI অ্যাকাউন্ট যুক্ত হয়েছে! এখন এক ক্লিকেই সব সিন তৈরি হবে।"
          : "Cloudflare Key সরানো হয়েছে। ফ্রি Instant Smart Director চালু আছে।",
    });
  };

  const handleClearCloudflareKey = () => {
    setCfAccountId("");
    setCfApiToken("");
    try {
      localStorage.removeItem(CF_ACCOUNT_STORAGE_KEY);
      localStorage.removeItem(CF_TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
    setStatusBanner({ type: "ok", text: "Cloudflare Key ডিলিট করা হয়েছে।" });
  };

  const trackNeuronUsage = (delta: number) => {
    const today = new Date().toISOString().slice(0, 10);
    const nextUsed = Math.min(10000, neuronsUsedToday + delta);
    setNeuronsUsedToday(nextUsed);
    try {
      localStorage.setItem(CF_NEURONS_USED_KEY, JSON.stringify({ date: today, used: nextUsed }));
    } catch {
      // ignore
    }
  };

  // === AI SCENE GENERATION ===
  const handleGenerateScenes = async () => {
    if (!script.trim()) {
      setStatusBanner({ type: "error", text: "দয়া করে প্রথমে আপনার ভিডিওর স্ক্রিপ্ট লিখুন বা পেস্ট করুন।" });
      setActiveStep(1);
      return;
    }

    setIsPlaying(false);
    setCurrentTime(0);
    setStatusBanner(null);

    if (hasCloudflareKey) {
      setIsGenerating(true);
      try {
        const res = await fetch("/api/studio/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            script,
            accountId: cfAccountId.trim(),
            apiToken: cfApiToken.trim(),
            audioDuration: audioDuration > 0 ? audioDuration : undefined,
          }),
        });
        const data = await res.json();
        if (res.ok && data.success && Array.isArray(data.scenes) && data.scenes.length > 0) {
          setScenes(data.scenes);
          setSelectedSceneId(data.scenes[0].id);
          setLastEngineUsed("Cloudflare Workers AI");
          trackNeuronUsage(95);
          setStatusBanner({
            type: "ok",
            text: `Cloudflare AI সফলভাবে ${data.scenes.length}টি অ্যানিমেটেড সিন তৈরি করেছে!`,
          });
          setActiveStep(3);
          setIsGenerating(false);
          return;
        }
        // Graceful fallback
        const fallback = autoGenerateScenesFromScript(
          script,
          audioDuration > 0 ? audioDuration : undefined,
          animationPace
        );
        setScenes(fallback);
        setSelectedSceneId(fallback[0].id);
        setLastEngineUsed("Instant Smart Director");
        setStatusBanner({
          type: "error",
          text: `Cloudflare AI নোট: ${data.message || "Key যাচাই করুন"} — তাই Instant Smart Director দিয়ে ${fallback.length}টি সিন বানানো হয়েছে।`,
        });
        setActiveStep(3);
      } catch {
        const fallback = autoGenerateScenesFromScript(
          script,
          audioDuration > 0 ? audioDuration : undefined,
          animationPace
        );
        setScenes(fallback);
        setSelectedSceneId(fallback[0].id);
        setLastEngineUsed("Instant Smart Director");
        setActiveStep(3);
      } finally {
        setIsGenerating(false);
      }
      return;
    }

    // Free Zero-Key Instant Auto-Director
    const generated = autoGenerateScenesFromScript(
      script,
      audioDuration > 0 ? audioDuration : undefined,
      animationPace
    );
    setScenes(generated);
    setSelectedSceneId(generated[0].id);
    setLastEngineUsed("Instant Smart Director (Free)");
    setStatusBanner({
      type: "ok",
      text: `${generated.length}টি অ্যানিমেটেড সিন তৈরি হয়েছে! এখন রিভিউ বা লাইভ এডিট করুন।`,
    });
    setActiveStep(3);
  };

  // === PLAYBACK & TIMELINE CONTROLS ===
  const togglePlayback = () => {
    if (isExporting) return;
    if (isPlaying) {
      setIsPlaying(false);
      if (audioRef.current) audioRef.current.pause();
    } else {
      const startFrom = currentTime >= totalDuration - 0.05 ? 0 : currentTime;
      if (startFrom === 0) setCurrentTime(0);
      if (audioRef.current && audioUrl) {
        audioRef.current.currentTime = startFrom;
        audioRef.current.muted = isMuted;
        audioRef.current.play().catch(() => {});
      }
      setIsPlaying(true);
    }
  };

  const handleRestart = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const handleScrub = (val: number) => {
    setCurrentTime(val);
    if (audioRef.current && audioUrl) {
      audioRef.current.currentTime = Math.min(val, audioDuration || val);
    }
    const info = getSceneAtTime(val);
    if (info) setSelectedSceneId(info.scene.id);
  };

  const handleSyncToAudio = () => {
    if (!audioDuration || audioDuration <= 1 || scenes.length === 0) return;
    const sum = scenes.reduce((acc, s) => acc + s.duration, 0);
    if (sum <= 0) return;
    const ratio = audioDuration / sum;
    setScenes((prev) =>
      prev.map((s) => ({
        ...s,
        duration: Math.max(1.2, Math.round(s.duration * ratio * 10) / 10),
      }))
    );
    setStatusBanner({
      type: "ok",
      text: `সব ${scenes.length}টি সিন আপনার ${formatTime(audioDuration)} ভয়েসের সাথে সিঙ্ক হয়েছে!`,
    });
  };

  const updateSelectedScene = (patch: Partial<StudioScene>) => {
    setScenes((prev) =>
      prev.map((s) => (s.id === selectedScene.id ? { ...s, ...patch } : s))
    );
  };

  const handleAddScene = () => {
    const newScene: StudioScene = {
      id: `scene-${Date.now()}`,
      template: "kinetic-text",
      duration: 4.0,
      badge: `SCENE 0${scenes.length + 1}`,
      headline: "নতুন অ্যানিমেটেড সিন এখানে লিখুন",
      subtitle: "আপনার পছন্দমতো কাস্টমাইজ করুন",
      items: ["পয়েন্ট ১", "পয়েন্ট ২", "পয়েন্ট ৩"],
    };
    setScenes((prev) => [...prev, newScene]);
    setSelectedSceneId(newScene.id);
  };

  const handleDuplicateScene = () => {
    if (!selectedScene) return;
    const copy: StudioScene = { ...selectedScene, id: `scene-${Date.now()}` };
    const idx = scenes.findIndex((s) => s.id === selectedScene.id);
    const next = [...scenes];
    next.splice(idx + 1, 0, copy);
    setScenes(next);
    setSelectedSceneId(copy.id);
  };

  const handleDeleteScene = (idToDelete?: string) => {
    const targetId = idToDelete || selectedScene?.id;
    if (!targetId || scenes.length <= 1) return;
    const idx = scenes.findIndex((s) => s.id === targetId);
    const next = scenes.filter((s) => s.id !== targetId);
    setScenes(next);
    setSelectedSceneId(next[Math.max(0, idx - 1)].id);
  };

  const handleMoveScene = (dir: -1 | 1) => {
    const idx = scenes.findIndex((s) => s.id === selectedScene.id);
    const target = idx + dir;
    if (target < 0 || target >= scenes.length) return;
    const next = [...scenes];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setScenes(next);
  };

  // === HD BROWSER VIDEO EXPORT ===
  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isExporting || totalDuration <= 0) return;

    if (typeof MediaRecorder === "undefined") {
      setStatusBanner({
        type: "error",
        text: "আপনার ব্রাউজারে ভিডিও এক্সপোর্ট সাপোর্ট নেই। Chrome বা Edge ব্যবহার করুন।",
      });
      return;
    }

    setIsPlaying(false);
    setIsExporting(true);
    setExportProgress(0);
    setStatusBanner(null);

    try {
      const videoStream = canvas.captureStream(30);
      let combinedStream: MediaStream = videoStream;
      let audioCtx: AudioContext | null = null;
      let exportAudioEl: HTMLAudioElement | null = null;

      if (audioUrl) {
        try {
          exportAudioEl = new Audio(audioUrl);
          exportAudioEl.crossOrigin = "anonymous";
          audioCtx = new AudioContext();
          const source = audioCtx.createMediaElementSource(exportAudioEl);
          const dest = audioCtx.createMediaStreamDestination();
          source.connect(dest);
          source.connect(audioCtx.destination);
          combinedStream = new MediaStream([
            ...videoStream.getVideoTracks(),
            ...dest.stream.getAudioTracks(),
          ]);
        } catch {
          combinedStream = videoStream;
        }
      }

      const preferredTypes = [
        "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
        "video/mp4",
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ];
      const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || "";
      const ext = mimeType.includes("mp4") ? "mp4" : "webm";

      const recorder = new MediaRecorder(
        combinedStream,
        mimeType
          ? { mimeType, videoBitsPerSecond: 5_000_000 }
          : { videoBitsPerSecond: 5_000_000 }
      );

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const recordingDone = new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: mimeType || "video/webm" }));
        };
      });

      recorder.start(250);
      if (exportAudioEl) {
        exportAudioEl.currentTime = 0;
        await exportAudioEl.play().catch(() => {});
      }

      const startMs = performance.now();
      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const elapsed = (now - startMs) / 1000;
          if (elapsed >= totalDuration) {
            drawAtTime(totalDuration - 0.01);
            setExportProgress(100);
            resolve();
            return;
          }
          setCurrentTime(elapsed);
          drawAtTime(elapsed);
          setExportProgress(Math.min(99, Math.round((elapsed / totalDuration) * 100)));
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });

      if (exportAudioEl) exportAudioEl.pause();
      recorder.stop();
      const blob = await recordingDone;
      if (audioCtx) audioCtx.close().catch(() => {});

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `chefmizan-studio-${aspectRatio.replace(":", "x")}-${Date.now()}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 15000);

      setStatusBanner({
        type: "ok",
        text: `ভিডিও সফলভাবে ডাউনলোড হয়েছে (.${ext.toUpperCase()})! YouTube, Reels ও Facebook-এ পোস্ট করার জন্য একদম রেডি।`,
      });
    } catch (err) {
      setStatusBanner({
        type: "error",
        text: err instanceof Error ? err.message : "এক্সপোর্ট ব্যর্থ হয়েছে। আবার চেষ্টা করুন।",
      });
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-[#05140f] text-slate-100 flex flex-col selection:bg-[#d4e82a] selection:text-[#05140f]">
      {/* Hidden Audio Element */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          muted={isMuted}
          preload="auto"
          onEnded={() => setIsAudioPlaying(false)}
        />
      )}

      {/* COMPACT FULL-SCREEN STUDIO TOP BAR (NO GIANT BANNER!) */}
      <header className="h-14 border-b border-[#163329] bg-[#04100c]/95 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between gap-3">
          {/* Left: Compact Brand "Chef Mizan" + quick nav back to Tools/News */}
          <div className="flex items-center gap-3 flex-shrink-0">
            {onNavigateTab ? (
              <button
                type="button"
                onClick={() => onNavigateTab("Tools")}
                className="flex items-center gap-1.5 group"
                title="Chef Mizan Home"
              >
                <span className="text-sm sm:text-base font-black tracking-tight text-white">
                  Chef <span className="text-[#d4e82a]">Mizan</span>
                </span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#d4e82a]/15 text-[#d4e82a] border border-[#d4e82a]/30">
                  Studio
                </span>
              </button>
            ) : (
              <Link href="/" className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base font-black tracking-tight text-white">
                  Chef <span className="text-[#d4e82a]">Mizan</span>
                </span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#d4e82a]/15 text-[#d4e82a] border border-[#d4e82a]/30">
                  Studio
                </span>
              </Link>
            )}

            {onNavigateTab && (
              <div className="hidden md:flex items-center gap-1 pl-2 border-l border-[#18382d] text-xs">
                <button
                  type="button"
                  onClick={() => onNavigateTab("Tools")}
                  className="px-2 py-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#0d241c] inline-flex items-center gap-1 transition"
                >
                  <Wrench className="w-3 h-3" /> Tools
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab("News")}
                  className="px-2 py-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#0d241c] inline-flex items-center gap-1 transition"
                >
                  <Newspaper className="w-3 h-3" /> News
                </button>
              </div>
            )}
          </div>

          {/* Center: 5-Step Progress Stepper (Matching Screenshots) */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {STEPS.map((st, idx) => {
              const isCurrent = activeStep === st.id;
              const isDone = activeStep > st.id;
              return (
                <React.Fragment key={st.id}>
                  <button
                    type="button"
                    onClick={() => setActiveStep(st.id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition ${
                      isCurrent
                        ? "bg-white text-[#05140f] shadow-md"
                        : isDone
                          ? "text-emerald-300 hover:bg-[#0d241c]"
                          : "text-slate-400 hover:text-slate-200 hover:bg-[#0d241c]"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center ${
                        isCurrent
                          ? "bg-[#d4e82a] text-[#05140f]"
                          : isDone
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                            : "bg-[#0f261e] text-slate-400 border border-[#1d3e33]"
                      }`}
                    >
                      {st.bnNum}
                    </span>
                    <span>{st.label}</span>
                  </button>
                  {idx < STEPS.length - 1 && <span className="w-4 h-px bg-[#1d3e33]" />}
                </React.Fragment>
              );
            })}
          </nav>

          {/* Right: Free Unlimited Pill + Cloudflare AI Button */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => setShowCfModal(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                hasCloudflareKey
                  ? "bg-emerald-950/80 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/70"
                  : "bg-[#0b1f19] border-[#214539] text-slate-200 hover:border-[#d4e82a] hover:text-[#d4e82a]"
              }`}
            >
              <Cloud className="w-3.5 h-3.5 text-orange-400" />
              <span className="hidden sm:inline">
                {hasCloudflareKey ? "Cloudflare AI চালু" : "Cloudflare AI যুক্ত করো"}
              </span>
            </button>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0b1f19] border border-[#1d3e33] text-[11px] font-bold text-slate-200">
              <span>ফ্রি • আনলিমিটেড</span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#d4e82a] text-[#05140f] text-[10px] font-black">
                ১০০%
              </span>
            </span>
          </div>
        </div>

        {/* Mobile Stepper Bar */}
        <div className="lg:hidden flex items-center gap-1 overflow-x-auto px-3 py-1.5 bg-[#04100c] border-t border-[#143026] scrollbar-none">
          {STEPS.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setActiveStep(st.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap flex items-center gap-1.5 ${
                activeStep === st.id
                  ? "bg-[#d4e82a] text-[#05140f]"
                  : "bg-[#0b1f19] text-slate-400"
              }`}
            >
              <span>{st.bnNum}</span>
              <span>{st.label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* MAIN STUDIO CONTENT AREA */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Status Banner */}
        {statusBanner && (
          <div
            className={`mb-5 p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
              statusBanner.type === "ok"
                ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-200"
                : "bg-rose-950/60 border-rose-500/40 text-rose-200"
            }`}
          >
            <div className="flex items-center gap-2">
              {statusBanner.type === "ok" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              )}
              <span>{statusBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ================================================================
            STEP 1: নতুন ভিডিও (ভয়েস, স্ক্রিপ্ট, সাইজ, বড় টেমপ্লেট গ্যালারি)
            ================================================================ */}
        {activeStep === 1 && (
          <div className="max-w-4xl mx-auto space-y-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                নতুন ভিডিও
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                ভয়েস দাও, স্ক্রিপ্ট বসাও, স্টাইল বাছো — বাকিটা AI সাজিয়ে দেবে। সবার জন্য ১০০% ফ্রি।
              </p>
            </div>

            {/* 1. VOICE CARD */}
            <section className="bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#102b22] border border-[#1f4438] flex items-center justify-center text-emerald-300">
                  <AudioWaveform className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">ভয়েস</h2>
                  <p className="text-xs text-slate-400">তোমার ভিডিওর কথাগুলো (ঐচ্ছিক)</p>
                </div>
              </div>

              {!audioUrl ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="border border-dashed border-[#244c3f] hover:border-[#d4e82a]/70 bg-[#061510] rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition group">
                    <div className="w-11 h-11 rounded-full bg-white text-[#05140f] flex items-center justify-center mb-3 group-hover:scale-105 transition">
                      <Upload className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-white">অডিও ফাইল দাও</span>
                    <span className="text-[11px] text-slate-400 mt-1">
                      MP3, WAV, M4A সব চলবে
                    </span>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioUpload}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleToggleMicRecord}
                    className={`border border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center transition group ${
                      isRecording
                        ? "border-rose-500 bg-rose-950/30"
                        : "border-[#244c3f] hover:border-[#d4e82a]/70 bg-[#061510]"
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center mb-3 transition ${
                        isRecording
                          ? "bg-rose-600 text-white animate-pulse"
                          : "bg-[#d4e82a] text-[#05140f] group-hover:scale-105"
                      }`}
                    >
                      {isRecording ? <Square className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
                    </div>
                    <span className="text-sm font-bold text-white">
                      {isRecording ? `রেকর্ড হচ্ছে... (${formatTime(recordSeconds)})` : "নিজে রেকর্ড করো"}
                    </span>
                    <span className="text-[11px] text-slate-400 mt-1">
                      {isRecording ? "থামাতে ক্লিক করো" : "সরাসরি মাইক্রোফোনে ভয়েস দাও"}
                    </span>
                  </button>
                </div>
              ) : (
                <div className="bg-[#061510] border border-[#1d3e33] rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={toggleStandaloneAudioPreview}
                        className="w-10 h-10 rounded-full bg-[#d4e82a] hover:bg-[#e1f445] text-[#05140f] flex items-center justify-center flex-shrink-0 transition"
                      >
                        {isAudioPlaying ? (
                          <Pause className="w-4 h-4 fill-current" />
                        ) : (
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-white truncate">
                          {audioName}
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono">
                          {formatTime(audioDuration)} মিনিট
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="px-3 py-1.5 rounded-lg bg-[#0d241c] hover:bg-[#15362b] border border-[#1f4438] text-xs font-semibold text-slate-200 cursor-pointer transition">
                        বদলাও
                        <input
                          type="file"
                          accept="audio/*"
                          onChange={handleAudioUpload}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setAudioUrl("");
                          setAudioName("");
                          setAudioDuration(0);
                          setIsAudioPlaying(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0d241c] hover:bg-rose-950/60 border border-[#1f4438] text-xs font-semibold text-slate-300 hover:text-rose-300 transition"
                      >
                        মুছো
                      </button>
                    </div>
                  </div>

                  {/* Waveform visualizer bars */}
                  <div className="h-12 flex items-center gap-1 px-1 overflow-hidden">
                    {WAVEFORM_BARS.map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-full bg-slate-300/80"
                        style={{ height: `${Math.max(16, h)}%` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* 2. SCRIPT CARD */}
            <section className="bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#102b22] border border-[#1f4438] flex items-center justify-center text-emerald-300">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">স্ক্রিপ্ট</h2>
                    <p className="text-xs text-slate-400">ভয়েসে যা বলা হয়েছে, হুবহু সেটা</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setScript(SAMPLE_SCRIPTS.bn)}
                    className="px-2.5 py-1 rounded-lg bg-[#0d241c] hover:bg-[#15362b] border border-[#1f4438] text-[11px] font-semibold text-slate-300 hover:text-white transition"
                  >
                    বাংলা স্যাম্পল
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(SAMPLE_SCRIPTS.en)}
                    className="px-2.5 py-1 rounded-lg bg-[#0d241c] hover:bg-[#15362b] border border-[#1f4438] text-[11px] font-semibold text-slate-300 hover:text-white transition"
                  >
                    EN Sample
                  </button>
                  <span className="px-2 py-0.5 rounded-md bg-[#d4e82a]/15 border border-[#d4e82a]/40 text-[#d4e82a] text-[10px] font-bold">
                    লাগবে
                  </span>
                </div>
              </div>

              <textarea
                rows={5}
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="এখানে পেস্ট করো..."
                className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl p-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#d4e82a] leading-relaxed"
              />
            </section>

            {/* 3. PLATFORM / ASPECT RATIO CARD */}
            <section className="bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#102b22] border border-[#1f4438] flex items-center justify-center text-emerald-300">
                  <Smartphone className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-bold text-white">কোথায় পোস্ট করবে?</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: "9:16" as AspectRatio, title: "Reels, Shorts", sub: "৯:১৬", icon: Smartphone },
                  { id: "16:9" as AspectRatio, title: "YouTube", sub: "১৬:৯", icon: Monitor },
                  { id: "1:1" as AspectRatio, title: "ফেসবুক ফিড", sub: "১:১", icon: SquareIcon },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = aspectRatio === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAspectRatio(opt.id)}
                      className={`p-4 rounded-xl border text-left flex items-center gap-3 transition ${
                        active
                          ? "bg-[#112d23] border-[#d4e82a] shadow-[0_0_0_1px_#d4e82a]"
                          : "bg-[#061510] border-[#1c3b30] hover:border-[#2c5c4b]"
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 flex-shrink-0 ${
                          active ? "text-[#d4e82a]" : "text-slate-400"
                        }`}
                      />
                      <div>
                        <div className="text-xs sm:text-sm font-bold text-white">{opt.title}</div>
                        <div className="text-[11px] text-slate-400">{opt.sub}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4. VIDEO LOOK / LARGE PRO TEMPLATE GALLERY (8 STYLES — ALL FREE) */}
            <section className="bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#102b22] border border-[#1f4438] flex items-center justify-center text-[#d4e82a]">
                    <Wand2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">ভিডিওর লুক ও প্রিমিয়াম টেমপ্লেট</h2>
                    <p className="text-xs text-slate-400">
                      নির্বাচিত: <span className="text-[#d4e82a] font-semibold">{activeTheme.name}</span> • সব ৮টি প্রিমিয়াম স্টাইল একদম ফ্রি
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowStyleGallery((v) => !v)}
                  className="text-xs font-bold text-[#d4e82a] hover:text-white inline-flex items-center gap-1 transition"
                >
                  <span>{showStyleGallery ? "বন্ধ করো" : "বদলাও"}</span>
                  {showStyleGallery ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>

              {showStyleGallery && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {STUDIO_THEMES.map((theme) => {
                      const isSelected = theme.id === themeId;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => setThemeId(theme.id)}
                          className={`group rounded-2xl overflow-hidden border text-left transition flex flex-col bg-[#061510] ${
                            isSelected
                              ? "border-[#d4e82a] ring-2 ring-[#d4e82a]/60 shadow-xl"
                              : "border-[#1b3a30] hover:border-[#346958]"
                          }`}
                        >
                          {/* Large Tall Visual Preview Card */}
                          <div className="relative aspect-[9/13] w-full overflow-hidden">
                            <StylePreviewArtwork theme={theme} />

                            {/* Top-left Free Pro Badge */}
                            <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#d4e82a] text-[#05140f] text-[10px] font-black shadow">
                              ★ ফ্রি প্রো
                            </span>

                            {/* Top-right Selected Checkmark */}
                            {isSelected && (
                              <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-white text-[#05140f] flex items-center justify-center shadow-md">
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </span>
                            )}
                          </div>

                          {/* Card Footer Info */}
                          <div className="p-3.5 space-y-1 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="text-sm font-bold text-white group-hover:text-[#d4e82a] transition">
                                {theme.name}
                              </h3>
                              <span className="text-[10px] font-mono text-emerald-400">
                                {theme.previewPill}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                              {theme.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Animation Style / Pace Selector */}
                  <div className="pt-3 border-t border-[#18382d] space-y-2.5">
                    <h3 className="text-xs font-bold text-slate-300">অ্যানিমেশনের ধরন</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        {
                          id: "standard" as AnimationPace,
                          title: "সাধারণ",
                          desc: "প্রতিটা কথার জন্য একটা পরিষ্কার অ্যানিমেশন",
                        },
                        {
                          id: "energetic" as AnimationPace,
                          title: "বেশি অ্যানিমেটেড",
                          desc: "ঘনঘন নতুন সিন, দ্রুতগতির ভিজ্যুয়াল ও কার্ড",
                        },
                        {
                          id: "caption-focus" as AnimationPace,
                          title: "ক্যাপশন ফোকাস",
                          desc: "বড় শব্দের স্পষ্ট সাবটাইটেল ও ক্লিন ভিজ্যুয়াল",
                        },
                      ].map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setAnimationPace(p.id)}
                          className={`p-3.5 rounded-xl border text-left transition ${
                            animationPace === p.id
                              ? "bg-[#112d23] border-[#d4e82a]"
                              : "bg-[#061510] border-[#1c3b30] hover:border-[#2c5c4b]"
                          }`}
                        >
                          <div className="text-xs font-bold text-white">{p.title}</div>
                          <div className="text-[11px] text-slate-400 mt-1 leading-snug">
                            {p.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </section>

            {/* Bottom Step 1 Action Bar */}
            <div className="flex items-center justify-end gap-4 pt-2">
              {!script.trim() && (
                <span className="text-xs text-slate-400">স্ক্রিপ্ট দিলেই পরের ধাপ খুলবে</span>
              )}
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="px-6 py-3 rounded-xl bg-[#d4e82a] hover:bg-[#e2f542] text-[#05140f] font-black text-sm inline-flex items-center gap-2 transition shadow-lg"
              >
                <span>পরের ধাপ</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================================================================
            STEP 2: অ্যানিমেশন ও Cloudflare ফ্রি AI সেটআপ (Screenshot 3 Style)
            ================================================================ */}
        {activeStep === 2 && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                AI অ্যানিমেশন ও Cloudflare কানেকশন
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                তোমার নিজের ফ্রি Cloudflare AI অ্যাকাউন্ট যুক্ত করো (প্রতিদিন ১০,০০০ নিউরন ফ্রি) অথবা Key ছাড়াই সরাসরি ফ্রি সিন তৈরি করো।
              </p>
            </div>

            {/* Screenshot 3 Style Cloudflare Account Card */}
            <section className="bg-[#091c16] border border-[#19382e] rounded-2xl p-6 space-y-5">
              {hasCloudflareKey ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="relative w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow">
                        <Cloud className="w-7 h-7 text-orange-500 fill-orange-500" />
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#091c16] flex items-center justify-center text-white">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-white">
                          তোমার নিজের AI চালু আছে
                        </h2>
                        <p className="text-xs text-slate-400">
                          key <code className="text-emerald-300">{maskedToken}</code> | ভয়েসের সময় আর সিন এক ক্লিকে হয়।
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowCfModal(true)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#0f2920] hover:bg-[#173c30] border border-[#214539] text-xs font-bold text-white transition"
                      >
                        key বদলাও
                      </button>
                      <button
                        type="button"
                        onClick={handleClearCloudflareKey}
                        title="Remove Cloudflare Key"
                        className="p-2 rounded-lg bg-[#0f2920] hover:bg-rose-950/60 border border-[#214539] text-slate-400 hover:text-rose-300 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Daily 10,000 Neurons Meter */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white font-mono">
                        {neuronsRemaining.toLocaleString()} নিউরন বাকি আজ
                      </span>
                      <span className="text-slate-400 font-mono">
                        খরচ {neuronsUsedToday} / 10,000 • প্রতিদিন ফ্রি রিসেট হয়
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#061510] overflow-hidden border border-[#18382d]">
                      <div
                        className="h-full bg-emerald-400 rounded-full transition-all"
                        style={{ width: `${Math.max(2, (neuronsUsedToday / 10000) * 100)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400">
                      আজ আরও প্রায় <strong className="text-white">{Math.floor(neuronsRemaining / 95)}টা</strong> ছোট ভিডিও বানাতে পারবে। Key শুধু তোমার ব্রাউজারেই সুরক্ষিত থাকে।
                    </p>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow flex-shrink-0">
                      <Cloud className="w-7 h-7 text-orange-500 fill-orange-500" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-white">
                        তোমার ফ্রি Cloudflare AI অ্যাকাউন্ট যুক্ত করো
                      </h2>
                      <p className="text-xs text-slate-400">
                        Cloudflare প্রতিদিন ১০,০০০ ফ্রি AI নিউরন দেয় — একদম ফ্রি, কোনো কার্ড লাগবে না!
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#061510] border border-[#19382e] rounded-xl p-4 text-xs text-slate-300 space-y-2">
                    <p className="font-bold text-[#d4e82a]">
                      কীভাবে ২ মিনিটে Cloudflare Account ID ও API Token আনবে:
                    </p>
                    <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                      <li>
                        নিচের বাটনে ক্লিক করে তোমার Gmail দিয়ে <strong className="text-white">Cloudflare</strong>-এ ফ্রি লগইন/সাইনআপ করো।
                      </li>
                      <li>
                        <strong className="text-white">Create Token → Workers AI</strong> টেমপ্লেট সিলেক্ট করে Token তৈরি করো ও কপি করো।
                      </li>
                      <li>
                        Cloudflare ড্যাশবোর্ড থেকে ৩২ অক্ষরের <strong className="text-white">Account ID</strong> কপি করে নিচে বসাও।
                      </li>
                    </ol>
                    <div className="pt-2 flex flex-wrap gap-2">
                      <a
                        href="https://dash.cloudflare.com/profile/api-tokens"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-black text-xs transition"
                      >
                        <span>Cloudflare-এ লগইন ও Token বানাও</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setShowCfModal(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#102b22] hover:bg-[#173d31] border border-[#244c3f] text-white font-bold text-xs transition"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-[#d4e82a]" />
                        <span>Account ID ও Key বসাও</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Summary & Generate Action */}
            <section className="bg-[#091c16] border border-[#19382e] rounded-2xl p-6 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-[#061510] border border-[#19382e] rounded-xl p-3">
                  <div className="text-slate-400 text-[10px]">স্টাইল</div>
                  <div className="font-bold text-white mt-0.5 truncate">{activeTheme.name}</div>
                </div>
                <div className="bg-[#061510] border border-[#19382e] rounded-xl p-3">
                  <div className="text-slate-400 text-[10px]">সাইজ</div>
                  <div className="font-bold text-white mt-0.5">{aspectRatio}</div>
                </div>
                <div className="bg-[#061510] border border-[#19382e] rounded-xl p-3">
                  <div className="text-slate-400 text-[10px]">ভয়েসওভার</div>
                  <div className="font-bold text-emerald-300 mt-0.5">
                    {audioDuration > 0 ? formatTime(audioDuration) : "ঐচ্ছিক"}
                  </div>
                </div>
                <div className="bg-[#061510] border border-[#19382e] rounded-xl p-3">
                  <div className="text-slate-400 text-[10px]">প্ল্যান</div>
                  <div className="font-bold text-[#d4e82a] mt-0.5">১০০% ফ্রি</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="px-4 py-3 rounded-xl bg-[#0d241c] hover:bg-[#15362b] border border-[#1f4438] text-xs font-bold text-slate-200"
                >
                  ← আগের ধাপ
                </button>

                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleGenerateScenes}
                  className="flex-1 sm:flex-initial px-6 py-3.5 rounded-xl bg-[#d4e82a] hover:bg-[#e3f546] disabled:opacity-60 text-[#05140f] font-black text-sm inline-flex items-center justify-center gap-2 transition shadow-lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Cloudflare AI সিন সাজাচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>
                        {hasCloudflareKey
                          ? "Cloudflare AI দিয়ে সব সিন বানাও →"
                          : "এক ক্লিকে ফ্রি সব সিন বানাও →"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ================================================================
            STEP 3: AI-এর উত্তর (জেনারেট হওয়া সিন লিস্ট রিভিউ)
            ================================================================ */}
        {activeStep === 3 && (
          <div className="max-w-4xl mx-auto space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold text-[#d4e82a] uppercase tracking-wider">
                  Engine: {lastEngineUsed}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                  AI-এর তৈরি {scenes.length}টি অ্যানিমেটেড সিন
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  প্রতিটি সিন দেখে নাও — পরের ধাপে লাইভ প্রিভিউ ও টাইমলাইনে সব এডিট করতে পারবে।
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddScene}
                  className="px-3.5 py-2 rounded-xl bg-[#0d241c] hover:bg-[#16382c] border border-[#1f4438] text-xs font-bold text-white inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5 text-[#d4e82a]" /> নতুন সিন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSceneId(scenes[0]?.id || "");
                    setCurrentTime(0);
                    setActiveStep(4);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#d4e82a] hover:bg-[#e3f546] text-[#05140f] font-black text-xs sm:text-sm inline-flex items-center gap-1.5 transition"
                >
                  <span>লাইভ এডিট ও প্রিভিউ →</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scenes.map((sc, idx) => (
                <div
                  key={sc.id}
                  className="bg-[#091c16] border border-[#19382e] rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#d4e82a]/15 border border-[#d4e82a]/35 text-[#d4e82a] text-[10px] font-bold uppercase">
                        সিন #{idx + 1} • {sc.template}
                      </span>
                      <span className="text-xs font-mono text-slate-400">{sc.duration}s</span>
                    </div>
                    <h3 className="text-sm font-bold text-white leading-snug">{sc.headline}</h3>
                    {sc.subtitle && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{sc.subtitle}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#163329]">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSceneId(sc.id);
                        setActiveStep(4);
                      }}
                      className="text-xs font-bold text-[#d4e82a] hover:text-white transition"
                    >
                      এডিট করো →
                    </button>
                    {scenes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteScene(sc.id)}
                        className="text-xs text-slate-500 hover:text-rose-400 transition"
                      >
                        মুছো
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================
            STEP 4: এডিট (লাইভ HD Canvas প্রিভিউ + টাইমলাইন + সিন ইন্সপেক্টর)
            ================================================================ */}
        {activeStep === 4 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT: LIVE HD CANVAS STAGE */}
              <div className="lg:col-span-7 bg-[#091c16] border border-[#19382e] rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Film className="w-4 h-4 text-[#d4e82a]" />
                    <span>লাইভ HD প্রিভিউ ({ASPECT_DIMENSIONS[aspectRatio].label})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Switch visual style"
                      value={themeId}
                      onChange={(e) => setThemeId(e.target.value)}
                      className="bg-[#061510] border border-[#1f4438] rounded-lg px-2.5 py-1 text-[11px] font-bold text-[#d4e82a] focus:outline-none"
                    >
                      {STUDIO_THEMES.map((t) => (
                        <option key={t.id} value={t.id}>
                          স্টাইল: {t.name}
                        </option>
                      ))}
                    </select>
                    <span className="text-xs font-mono text-slate-300">
                      {formatTime(currentTime)} / {formatTime(totalDuration)}
                    </span>
                  </div>
                </div>

                <div className="bg-[#040e0b] border border-[#163329] rounded-2xl p-3 flex items-center justify-center overflow-hidden">
                  <canvas
                    ref={canvasRef}
                    width={dimensions.width}
                    height={dimensions.height}
                    className={`rounded-xl shadow-2xl bg-black ${
                      aspectRatio === "9:16"
                        ? "max-h-[470px] w-auto"
                        : aspectRatio === "1:1"
                          ? "max-h-[440px] w-auto"
                          : "w-full h-auto max-h-[430px]"
                    }`}
                  />
                </div>

                <input
                  type="range"
                  min={0}
                  max={Math.max(0.1, totalDuration)}
                  step={0.05}
                  value={Math.min(currentTime, totalDuration)}
                  onChange={(e) => handleScrub(parseFloat(e.target.value))}
                  className="w-full accent-[#d4e82a] cursor-pointer"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={togglePlayback}
                      className="px-4 py-2 rounded-xl bg-[#d4e82a] hover:bg-[#e3f546] text-[#05140f] font-black text-xs inline-flex items-center gap-1.5 transition"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-4 h-4 fill-current" /> পজ
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current" /> প্লে প্রিভিউ
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="p-2 rounded-xl bg-[#0d241c] hover:bg-[#16382c] border border-[#1f4438] text-slate-200"
                      title="শুরু থেকে"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    {audioUrl && (
                      <>
                        <button
                          type="button"
                          onClick={() => setIsMuted((m) => !m)}
                          className="p-2 rounded-xl bg-[#0d241c] hover:bg-[#16382c] border border-[#1f4438] text-slate-200"
                        >
                          {isMuted ? (
                            <VolumeX className="w-4 h-4" />
                          ) : (
                            <Volume2 className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleSyncToAudio}
                          className="px-3 py-2 rounded-xl bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-bold"
                        >
                          ভয়েস সিঙ্ক করো
                        </button>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveStep(5);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140f] font-black text-xs inline-flex items-center gap-1.5 transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>ডাউনলোড ধাপে যাও →</span>
                  </button>
                </div>
              </div>

              {/* RIGHT: SELECTED SCENE LIVE INSPECTOR */}
              {selectedScene && (
                <div className="lg:col-span-5 bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#163329]">
                    <h2 className="text-sm font-bold text-white">নির্বাচিত সিন এডিট</h2>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveScene(-1)}
                        className="p-1.5 rounded-lg bg-[#0d241c] border border-[#1f4438] text-slate-300 hover:text-white"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveScene(1)}
                        className="p-1.5 rounded-lg bg-[#0d241c] border border-[#1f4438] text-slate-300 hover:text-white"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleDuplicateScene}
                        className="p-1.5 rounded-lg bg-[#0d241c] border border-[#1f4438] text-slate-300 hover:text-white"
                        title="Duplicate"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={scenes.length <= 1}
                        onClick={() => handleDeleteScene()}
                        className="p-1.5 rounded-lg bg-rose-950/50 border border-rose-900/50 text-rose-300 hover:bg-rose-600 hover:text-white disabled:opacity-40"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                      সিন লেআউট টেমপ্লেট (১০টি প্রিমিয়াম)
                    </label>
                    <select
                      value={selectedScene.template}
                      onChange={(e) =>
                        updateSelectedScene({ template: e.target.value as SceneTemplateType })
                      }
                      className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#d4e82a]"
                    >
                      {TEMPLATE_CATALOG.map((tpl) => (
                        <option key={tpl.id} value={tpl.id}>
                          {tpl.label} — {tpl.shortDesc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                      সময় (Duration):{" "}
                      <span className="text-[#d4e82a] font-mono">{selectedScene.duration}s</span>
                    </label>
                    <input
                      type="range"
                      min={1.5}
                      max={15}
                      step={0.5}
                      value={selectedScene.duration}
                      onChange={(e) =>
                        updateSelectedScene({ duration: parseFloat(e.target.value) })
                      }
                      className="w-full accent-[#d4e82a] cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                      মেইন হেডলাইন
                    </label>
                    <input
                      type="text"
                      value={selectedScene.headline}
                      onChange={(e) => updateSelectedScene({ headline: e.target.value })}
                      className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#d4e82a]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                      সাবটাইটেল / নিচের লাইন
                    </label>
                    <input
                      type="text"
                      value={selectedScene.subtitle || ""}
                      onChange={(e) => updateSelectedScene({ subtitle: e.target.value })}
                      className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#d4e82a]"
                    />
                  </div>

                  {selectedScene.template === "stat-counter" && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                          বড় সংখ্যা (যেমন ৯৫%, 10x)
                        </label>
                        <input
                          type="text"
                          value={selectedScene.statValue || ""}
                          onChange={(e) => updateSelectedScene({ statValue: e.target.value })}
                          className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl px-3 py-2 text-sm text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                          ক্যাপশন
                        </label>
                        <input
                          type="text"
                          value={selectedScene.statLabel || ""}
                          onChange={(e) => updateSelectedScene({ statLabel: e.target.value })}
                          className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                  )}

                  {(selectedScene.template === "feature-cards" ||
                    selectedScene.template === "checklist" ||
                    selectedScene.template === "timeline-steps" ||
                    selectedScene.template === "comparison") && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                        আইটেম / পয়েন্টসমূহ (প্রতি লাইনে একটি)
                      </label>
                      <textarea
                        rows={3}
                        value={(selectedScene.items || []).join("\n")}
                        onChange={(e) =>
                          updateSelectedScene({ items: e.target.value.split("\n") })
                        }
                        className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#d4e82a]"
                      />
                    </div>
                  )}

                  {selectedScene.template === "cta-outro" && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                        CTA বাটন টেক্সট
                      </label>
                      <input
                        type="text"
                        value={selectedScene.ctaText || ""}
                        onChange={(e) => updateSelectedScene({ ctaText: e.target.value })}
                        className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* HORIZONTAL TIMELINE TRACK */}
            <section className="bg-[#091c16] border border-[#19382e] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#d4e82a]" />
                  <span>সিন টাইমলাইন ({scenes.length}টি সিন • {formatTime(totalDuration)})</span>
                </h3>
                <button
                  type="button"
                  onClick={handleAddScene}
                  className="px-3 py-1 rounded-lg bg-[#0d241c] hover:bg-[#d4e82a] hover:text-[#05140f] border border-[#1f4438] text-[11px] font-bold text-slate-200 inline-flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> সিন যোগ করো
                </button>
              </div>

              <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                {sceneTimeline.map(({ scene, start }, idx) => {
                  const isSel = scene.id === selectedScene?.id;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => {
                        setSelectedSceneId(scene.id);
                        handleScrub(start + 0.65);
                      }}
                      className={`min-w-[195px] max-w-[215px] text-left p-3 rounded-xl border transition flex-shrink-0 ${
                        isSel
                          ? "bg-[#123025] border-[#d4e82a]"
                          : "bg-[#061510] border-[#19382e] hover:border-[#2a5948]"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                        <span className="text-[#d4e82a]">
                          #{idx + 1} • {scene.template}
                        </span>
                        <span className="font-mono text-slate-400">{scene.duration}s</span>
                      </div>
                      <p className="text-xs font-semibold text-white line-clamp-2 leading-snug">
                        {scene.headline}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ================================================================
            STEP 5: ডাউনলোড (ফাইনাল HD ভিডিও এক্সপোর্ট — ১০০% ফ্রি)
            ================================================================ */}
        {activeStep === 5 && (
          <div className="max-w-3xl mx-auto space-y-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                ভিডিও ডাউনলোড করো
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                কোনো ওয়াটারমার্ক ছাড়াই সরাসরি তোমার ডিভাইসে HD ভিডিও এক্সপোর্ট হবে — ১০০% ফ্রি।
              </p>
            </div>

            <div className="bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-5">
              {/* Live Export Canvas */}
              <div className="bg-[#040e0b] border border-[#163329] rounded-2xl p-3 flex items-center justify-center">
                <canvas
                  ref={canvasRef}
                  width={dimensions.width}
                  height={dimensions.height}
                  className={`rounded-xl shadow-2xl bg-black ${
                    aspectRatio === "9:16"
                      ? "max-h-[380px] w-auto"
                      : aspectRatio === "1:1"
                        ? "max-h-[360px] w-auto"
                        : "w-full h-auto max-h-[360px]"
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  নিজের চ্যানেল নাম / ওয়াটারমার্ক (ঐচ্ছিক — খালি রাখলে কোনো ওয়াটারমার্ক থাকবে না)
                </label>
                <input
                  type="text"
                  value={brandWatermark}
                  onChange={(e) => setBrandWatermark(e.target.value)}
                  placeholder="যেমন: @YourChannel (খালি রাখলে একদম ক্লিন ভিডিও)"
                  className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#d4e82a]"
                />
              </div>

              {isExporting && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-[#d4e82a]">
                    <span>HD ভিডিও রেন্ডার হচ্ছে...</span>
                    <span className="font-mono">{exportProgress}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#061510] overflow-hidden border border-[#1b3a30]">
                    <div
                      className="h-full bg-[#d4e82a] transition-all"
                      style={{ width: `${exportProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setActiveStep(4)}
                  className="px-4 py-3 rounded-xl bg-[#0d241c] hover:bg-[#15362b] border border-[#1f4438] text-xs font-bold text-slate-200"
                >
                  ← এডিটে ফিরে যাও
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={handleExportVideo}
                  className="flex-1 sm:flex-initial px-7 py-3.5 rounded-xl bg-[#d4e82a] hover:bg-[#e3f546] disabled:opacity-60 text-[#05140f] font-black text-sm inline-flex items-center justify-center gap-2 transition shadow-lg"
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>রেন্ডার হচ্ছে ({exportProgress}%)...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>HD ভিডিও ডাউনলোড করো (১০০% ফ্রি)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* CLOUDFLARE FREE AI KEY SETUP MODAL */}
      {showCfModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#091c16] border border-[#214539] rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 my-auto">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
                  <Cloud className="w-6 h-6 text-orange-500 fill-orange-500" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    Cloudflare ফ্রি AI অ্যাকাউন্ট যুক্ত করো
                  </h2>
                  <p className="text-xs text-slate-400">
                    প্রতিদিন ১০,০০০ ফ্রি নিউরন • Key শুধু তোমার ব্রাউজারেই থাকবে
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCfModal(false)}
                className="p-1.5 rounded-lg bg-[#0d241c] text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#061510] border border-[#19382e] rounded-2xl p-4 text-xs text-slate-300 space-y-2">
              <p className="font-bold text-[#d4e82a]">ধাপে ধাপে নির্দেশিকা:</p>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                <li>নিচের বাটনে ক্লিক করে তোমার Gmail দিয়ে Cloudflare-এ লগইন করো।</li>
                <li>
                  <strong className="text-white">Create Token → Workers AI</strong> সিলেক্ট করে
                  Continue → Create Token চাপো ও কপি করো।
                </li>
                <li>
                  Cloudflare ড্যাশবোর্ডের URL বা ডানপাশ থেকে{" "}
                  <strong className="text-white">Account ID</strong> কপি করে নিচে বসাও।
                </li>
              </ol>
              <a
                href="https://dash.cloudflare.com/profile/api-tokens"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 mt-2 px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-black transition"
              >
                <span>Cloudflare API Tokens ওপেন করো</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <form onSubmit={handleSaveCloudflareKey} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Cloudflare Account ID
                </label>
                <input
                  type="text"
                  value={cfAccountId}
                  onChange={(e) => setCfAccountId(e.target.value)}
                  placeholder="32-character Account ID..."
                  className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#d4e82a]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Cloudflare Workers AI API Token
                </label>
                <input
                  type="password"
                  value={cfApiToken}
                  onChange={(e) => setCfApiToken(e.target.value)}
                  placeholder="Workers AI API Token পেস্ট করো..."
                  className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#d4e82a]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#d4e82a] hover:bg-[#e3f546] text-[#05140f] rounded-xl text-xs font-black transition"
                >
                  Save করো ও AI চালু করো
                </button>
                {hasCloudflareKey && (
                  <button
                    type="button"
                    onClick={handleClearCloudflareKey}
                    className="px-4 py-2.5 bg-[#0d241c] hover:bg-rose-950/60 text-slate-300 hover:text-rose-300 rounded-xl text-xs font-bold"
                  >
                    মুছো
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
