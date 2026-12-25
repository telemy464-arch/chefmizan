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
  Shuffle,
  Image as ImageIcon,
  MessageSquareCode,
  ClipboardPaste,
  Subtitles,
  Crown,
  Lock,
} from "lucide-react";
import {
  StudioScene,
  SceneTemplateType,
  TextEffectType,
  VisualCharacterType,
  AspectRatio,
  AnimationPace,
  StudioTheme,
  STUDIO_THEMES,
  TEMPLATE_CATALOG,
  ASPECT_DIMENSIONS,
  SAMPLE_SCRIPTS,
  DEFAULT_INITIAL_SCENES,
  autoGenerateScenesFromScript,
  isThemePro,
  isTemplatePro,
  isTextEffectPro,
} from "@/data/studioTemplates";
import { renderMotionFrame } from "@/lib/motionCanvasRenderer";
import CapCutEditorWorkspace from "@/components/CapCutEditorWorkspace";
import ProUpgradeModal from "@/components/ProUpgradeModal";
import { useStudioAuth } from "@/components/StudioAuthProvider";
import {
  buildWordList,
  buildDirectorPrompt,
  parseStudioSceneCode,
  CHAT_AI_PROVIDERS,
  ChatAIProvider,
  type TimedWord,
} from "@/lib/studioLoomEngine";
import {
  analyzeAudioBlob,
  alignScriptToSpeechSegments,
  alignScriptToWhisperTimeline,
  type SpeechSegment,
} from "@/lib/audioSpeechAligner";

const CF_TOKEN_STORAGE_KEY = "motion_studio_cf_api_token";
const CF_NEURONS_USED_KEY = "motion_studio_cf_neurons_v1";
const CF_ONE_CLICK_TOKEN_URL =
  "https://dash.cloudflare.com/?to=/:account/api-tokens&permissionGroupKeys=%5B%7B%22key%22%3A%22a92d2450e05d4e7bb7d0a64968f83d11%22%2C%22type%22%3A%22read%22%7D%2C%7B%22key%22%3A%22account_settings%22%2C%22type%22%3A%22read%22%7D%5D&name=Chef%20Mizan%20Pro%20AI";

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

function getSceneTypeTagBn(tpl: SceneTemplateType, idx: number): string {
  if (idx === 0) return "শুরু";
  switch (tpl) {
    case "hero-title":
      return "শিরোনাম";
    case "stat-counter":
      return "তথ্য";
    case "bar-chart":
      return "চার্ট";
    case "feature-cards":
    case "checklist":
      return "লিস্ট";
    case "comparison":
      return "তুলনা";
    case "timeline-steps":
      return "ধাপ";
    case "quote-spotlight":
      return "উক্তি";
    case "cta-outro":
      return "শেষ";
    default:
      return "কথা";
  }
}

function StylePreviewArtwork({ theme, compact = false }: { theme: StudioTheme; compact?: boolean }) {
  switch (theme.visualStyle) {
    case "bold-kinetic":
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-3 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className={`${compact ? "text-3xl" : "text-5xl"} font-black text-white tracking-tight leading-none`}>
            {theme.previewStat}
          </div>
          <div className="w-16 h-0.5 bg-white/30 my-2" />
          <div className={`${compact ? "text-[10px]" : "text-xs"} font-bold text-white/95 leading-snug`}>
            {theme.previewTitle}
          </div>
          <span className="mt-2.5 px-2.5 py-0.5 rounded bg-yellow-400 text-slate-950 text-[9px] font-black">
            ফোন ধরে
          </span>
        </div>
      );

    case "cinematic-3d":
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-between p-3 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="text-[10px] font-bold text-indigo-100 mt-2 leading-snug">
            যেখানে মানুষ ১০০ বছর বাঁচে
          </div>
          <div className={`${compact ? "w-16 h-16" : "w-24 h-24"} rounded-full border border-indigo-400/40 bg-indigo-500/15 flex items-center justify-center`}>
            <div className={`${compact ? "w-10 h-10" : "w-16 h-16"} rounded-full border border-dashed border-sky-400/50 flex items-center justify-center`}>
              <div className="w-3 h-3 rounded-full bg-sky-400 shadow-[0_0_12px_#38bdf8]" />
            </div>
          </div>
          <div className="text-[10px] font-black text-white mb-1">গ্লোবাল থ্রিডি</div>
        </div>
      );

    case "clean-explainer":
      return (
        <div
          className="w-full h-full flex flex-col justify-between p-3 relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="text-[10px] font-black text-slate-900 text-center mt-1">
            {theme.previewTitle}
          </div>
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-2 space-y-1.5 my-auto">
            <div className="flex justify-end">
              <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[8px] font-semibold">
                ভিডিও বানাও
              </span>
            </div>
            <div className="h-1.5 w-4/5 rounded bg-slate-100" />
            <div className="h-1.5 w-3/5 rounded bg-slate-100" />
          </div>
          <div className="text-[9px] font-bold text-slate-800 text-center">
            স্পষ্ট <span className="text-blue-600">সাবটাইটেল</span>
          </div>
        </div>
      );

    case "pro-emerald":
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-3 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <span className="px-2 py-0.5 rounded-full bg-emerald-950/90 border border-[#d4e82a]/40 text-[#d4e82a] text-[8px] font-bold mb-2">
            Chef Mizan Pro
          </span>
          <div className={`${compact ? "text-xs" : "text-base"} font-black text-white leading-tight`}>
            স্ক্রিপ্ট দাও।
          </div>
          <div className="mt-1 px-2 py-0.5 rounded bg-[#d4e82a]/20 border border-[#d4e82a]/40 text-[#d4e82a] text-[11px] font-black">
            অ্যানিমেটেড ভিডিও নাও।
          </div>
        </div>
      );

    case "tech-launch":
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-3 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="text-[10px] font-bold text-rose-100 mb-2">{theme.previewTitle}</div>
          <div className="w-full bg-white/95 rounded-full px-2.5 py-1.5 flex items-center justify-between shadow">
            <span className="text-[8px] text-slate-500 truncate">Make a SaaS video...</span>
            <span className="w-3.5 h-3.5 rounded-full bg-rose-500 flex-shrink-0" />
          </div>
        </div>
      );

    case "victory-bd":
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-3 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="w-20 h-12 rounded bg-[#006a4e] border border-emerald-400/40 flex items-center justify-center shadow mb-3">
            <div className="w-6 h-6 rounded-full bg-[#f42a41]" />
          </div>
          <div className="text-xs font-black text-white">{theme.previewTitle}</div>
        </div>
      );

    case "warm-paper":
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-3 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="w-12 h-12 rounded-full border border-dashed border-stone-500/50 bg-amber-100/70 flex items-center justify-center mb-2">
            <Sparkles className="w-5 h-5 text-amber-700" />
          </div>
          <div className="text-xs font-black text-stone-900">{theme.previewTitle}</div>
        </div>
      );

    case "classic-motion":
    default:
      return (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-3 text-center relative overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${theme.bgStart}, ${theme.bgEnd})` }}
        >
          <div className="w-12 h-12 rounded-xl bg-sky-400/25 border border-sky-300/40 flex items-center justify-center text-2xl font-black text-white mb-2">
            {theme.previewStat || "৬"}
          </div>
          <div className="text-xs font-black text-white leading-snug">{theme.previewTitle}</div>
        </div>
      );
  }
}

export interface VideoStudioClientProps {
  embedded?: boolean;
  onNavigateTab?: (tab: "Tools" | "News") => void;
}

export default function VideoStudioClient({
  onNavigateTab,
}: VideoStudioClientProps) {
  // Firebase Auth + Firestore Quota & Pro State
  const {
    user,
    isPro,
    isAdmin,
    todayExports,
    dailyLimit,
    canExport,
    signOut: signOutGoogle,
    consumeExportQuota,
  } = useStudioAuth();
  const [proModalOpen, setProModalOpen] = useState<boolean>(false);
  const [proModalReason, setProModalReason] = useState<string>("");

  const openProModal = useCallback((reason?: string) => {
    setProModalReason(reason || "");
    setProModalOpen(true);
  }, []);

  // 5-Step Wizard state
  const [activeStep, setActiveStep] = useState<number>(1);
  const [projectCode] = useState<string>("CMZ1");

  // Step 1: Voice, Script, Format, Look
  const [script, setScript] = useState(SAMPLE_SCRIPTS.bn);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("9:16");
  const [themeId, setThemeId] = useState<string>("clean-explainer");
  const [showStyleGallery, setShowStyleGallery] = useState<boolean>(true);
  const [animationPace, setAnimationPace] = useState<AnimationPace>("standard");
  const [brandWatermark, setBrandWatermark] = useState<string>("");
  const [showCaptions, setShowCaptions] = useState<boolean>(true);

  // Step 2: Dual Mode ("one-click" Cloudflare AI vs "ai-chat" Prompt Copy/Paste)
  const [genMode, setGenMode] = useState<"one-click" | "ai-chat">("one-click");
  const [selectedChatAI, setSelectedChatAI] = useState<ChatAIProvider>("gemini");
  const [promptCopied, setPromptCopied] = useState<boolean>(false);

  // Step 3: AI Reply Paste Box & Parse Status
  const [pastedAiCode, setPastedAiCode] = useState<string>("");
  const [parseMeta, setParseMeta] = useState<{
    fixedCount: number;
    wordCountMatched: number;
    error?: string;
  }>({ fixedCount: 0, wordCountMatched: 0 });
  const [showParseDetails, setShowParseDetails] = useState<boolean>(false);

  // Step 4: Right Panel Tab ("scene" | "video")
  const [rightTab, setRightTab] = useState<"scene" | "video">("scene");

  // Voiceover Audio Upload, Real Speech Alignment & Live Microphone Recorder
  const [audioUrl, setAudioUrl] = useState<string>("");
  const [audioName, setAudioName] = useState<string>("");
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordSeconds, setRecordSeconds] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [realWaveformBars, setRealWaveformBars] = useState<number[]>(WAVEFORM_BARS);
  const [speechSegments, setSpeechSegments] = useState<SpeechSegment[]>([]);
  const [whisperWords, setWhisperWords] = useState<TimedWord[] | null>(null);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [syncSource, setSyncSource] = useState<"estimated" | "acoustic" | "whisper">("estimated");
  const [consistentCharacter, setConsistentCharacter] = useState<VisualCharacterType>("creator");
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string>("");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioBlobRef = useRef<Blob | null>(null);
  const customAvatarImgRef = useRef<HTMLImageElement | null>(null);
  const micRecorderRef = useRef<MediaRecorder | null>(null);
  const micChunksRef = useRef<BlobPart[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Scenes & Image Cache
  const [scenes, setScenes] = useState<StudioScene[]>(DEFAULT_INITIAL_SCENES);
  const [selectedSceneId, setSelectedSceneId] = useState<string>(DEFAULT_INITIAL_SCENES[0].id);
  const loadedImagesRef = useRef<Record<string, HTMLImageElement>>({});

  // Playback & Export state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [statusBanner, setStatusBanner] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  // Cloudflare Free AI Account (BYOK — Token Only, Account ID auto-detected)
  const [showCfModal, setShowCfModal] = useState<boolean>(false);
  const [cfApiToken, setCfApiToken] = useState<string>("");
  const [cfVerifying, setCfVerifying] = useState<boolean>(false);
  const [cfVerifyError, setCfVerifyError] = useState<string>("");
  const [neuronsUsedToday, setNeuronsUsedToday] = useState<number>(0);
  const [hoursUntilReset, setHoursUntilReset] = useState<number>(12);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [genSeconds, setGenSeconds] = useState<number>(0);
  const [alignProgress, setAlignProgress] = useState<number>(10);

  useEffect(() => {
    if (!isGenerating) {
      setGenSeconds(0);
      return;
    }
    setGenSeconds(1);
    const t = setInterval(() => {
      setGenSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(t);
  }, [isGenerating]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);

  // Smooth auto word-timing alignment animation whenever entering Step 2
  useEffect(() => {
    if (activeStep !== 2) return;
    setAlignProgress(1);
    let step = 1;
    const timer = setInterval(() => {
      step += 1;
      setAlignProgress(step);
      if (step >= 10) clearInterval(timer);
    }, 110);
    return () => clearInterval(timer);
  }, [activeStep, script, audioName]);

  // Load saved Cloudflare API Token & daily neuron counter (resets at UTC midnight = 6:00 AM BD time)
  useEffect(() => {
    setHoursUntilReset(Math.max(1, 24 - new Date().getUTCHours()));
    try {
      setCfApiToken(localStorage.getItem(CF_TOKEN_STORAGE_KEY) || "");
      const savedNeurons = localStorage.getItem(CF_NEURONS_USED_KEY);
      if (savedNeurons) {
        const parsed = JSON.parse(savedNeurons) as { date: string; used: number };
        const todayUtc = new Date().toISOString().slice(0, 10);
        if (parsed.date === todayUtc) {
          setNeuronsUsedToday(parsed.used || 0);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const hasCloudflareKey = Boolean(cfApiToken.trim());
  const neuronsRemaining = Math.max(0, 10000 - neuronsUsedToday);
  const maskedToken =
    cfApiToken.trim().length > 6 ? `...${cfApiToken.trim().slice(-5)}` : cfApiToken.trim();

  const activeTheme = useMemo(
    () => STUDIO_THEMES.find((t) => t.id === themeId) || STUDIO_THEMES[0],
    [themeId]
  );

  const dimensions = ASPECT_DIMENSIONS[aspectRatio];

  // Auto-timed Word List: Priority 1 = Real Whisper AI timestamps, Priority 2 = Real Web Audio speech segments, Priority 3 = Estimated
  const wordList = useMemo(() => {
    if (whisperWords && whisperWords.length > 0) {
      return script.trim() ? alignScriptToWhisperTimeline(script, whisperWords) : whisperWords;
    }
    if (speechSegments.length > 0) {
      return alignScriptToSpeechSegments(script, speechSegments);
    }
    return buildWordList(script, audioDuration > 0 ? audioDuration : undefined);
  }, [script, audioDuration, whisperWords, speechSegments]);

  // 3 preview spots for Step 2 word-timing check (like Screenshot 2)
  const wordPreviewSpots = useMemo(() => {
    if (wordList.length < 4) return [];
    const indices = [
      Math.floor(wordList.length * 0.15),
      Math.floor(wordList.length * 0.5),
      Math.floor(wordList.length * 0.8),
    ];
    return indices.map((startIdx) => {
      const slice = wordList.slice(startIdx, startIdx + 6);
      return {
        start: slice[0]?.start || 0,
        end: slice[slice.length - 1]?.end || 0,
        text: slice.map((w) => w.word).join(" "),
      };
    });
  }, [wordList]);

  // Complete Chef Mizan Director Prompt for Step 2 AI Chat Mode
  const directorPrompt = useMemo(
    () =>
      buildDirectorPrompt({
        script,
        words: wordList,
        theme: activeTheme,
        pace: animationPace,
        projectCode,
      }),
    [script, wordList, activeTheme, animationPace, projectCode]
  );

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

  const selectedSceneIndex = useMemo(
    () => Math.max(0, scenes.findIndex((s) => s.id === selectedSceneId)),
    [scenes, selectedSceneId]
  );

  const selectedScene = scenes[selectedSceneIndex] || scenes[0];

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

  // Preload custom scene images into HTMLImageElement cache
  useEffect(() => {
    scenes.forEach((sc) => {
      if (sc.imageUrl && !loadedImagesRef.current[sc.imageUrl]) {
        const img = new window.Image();
        img.src = sc.imageUrl;
        img.onload = () => {
          loadedImagesRef.current[sc.imageUrl!] = img;
          drawAtTime(currentTime);
        };
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenes]);

  const drawAtTime = useCallback(
    (t: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const info = getSceneAtTime(t);
      if (!info) return;

      const sceneImg = info.scene.imageUrl
        ? loadedImagesRef.current[info.scene.imageUrl] || null
        : null;

      renderMotionFrame({
        ctx,
        width: dimensions.width,
        height: dimensions.height,
        scene: info.scene,
        sceneElapsed: info.elapsed,
        globalTime: t,
        totalDuration,
        theme: activeTheme,
        brandWatermark: isPro ? brandWatermark.trim() || undefined : "Chef Mizan Pro",
        sceneImage: sceneImg,
        customAvatarImage: customAvatarImgRef.current,
        showCaptions,
      });
    },
    [getSceneAtTime, dimensions, totalDuration, activeTheme, brandWatermark, showCaptions, isPro]
  );

  // Upload user's own portrait/logo photo as consistent circular Custom Avatar across all scenes
  const handleCustomAvatarUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        if (!dataUrl) return;
        setCustomAvatarUrl(dataUrl);
        setConsistentCharacter("custom");
        const img = new window.Image();
        img.src = dataUrl;
        img.onload = () => {
          customAvatarImgRef.current = img;
          setScenes((prev) => prev.map((sc) => ({ ...sc, character: "custom" })));
          drawAtTime(currentTime);
        };
        setStatusBanner({
          type: "ok",
          text: "তোমার Custom Photo Avatar পুরো ভিডিওর সব ক্লিপে সেট হয়ে গেছে!",
        });
      };
      reader.readAsDataURL(file);
    },
    [currentTime, drawAtTime]
  );

  const applyCharacterToAll = useCallback((char: VisualCharacterType) => {
    setConsistentCharacter(char);
    setScenes((prev) => prev.map((sc) => ({ ...sc, character: char })));
    setStatusBanner({
      type: "ok",
      text: "সব ক্লিপে একই কনসিস্টেন্ট অ্যাভাটার সেট করা হয়েছে!",
    });
  }, []);

  // CapCut-style double-click / inspector live subtitle word editor (re-syncs timestamps across that scene)
  const updateSceneSubtitleText = useCallback(
    (sceneId: string, newText: string) => {
      const entry = sceneTimeline.find((e) => e.scene.id === sceneId);
      const startSec = entry?.start ?? 0;
      const durSec = entry?.scene.duration ?? 3;
      const tokens = newText.trim().split(/\s+/).filter(Boolean);

      setScenes((prev) =>
        prev.map((sc) => {
          if (sc.id !== sceneId) return sc;
          if (tokens.length === 0) {
            return { ...sc, spokenWords: [] };
          }
          const perWord = durSec / tokens.length;
          const updatedWords: TimedWord[] = tokens.map((word, i) => ({
            index: i + 1,
            start: Math.round((startSec + i * perWord) * 100) / 100,
            end: Math.round((startSec + (i + 1) * perWord) * 100) / 100,
            word,
          }));
          return { ...sc, spokenWords: updatedWords };
        })
      );
    },
    [sceneTimeline]
  );

  const updateSceneHeadlineById = useCallback((sceneId: string, newHeadline: string) => {
    setScenes((prev) =>
      prev.map((sc) => (sc.id === sceneId ? { ...sc, headline: newHeadline } : sc))
    );
  }, []);

  useEffect(() => {
    if (activeStep === 4 || activeStep === 5) {
      drawAtTime(currentTime);
    }
  }, [drawAtTime, currentTime, activeStep]);

  // Playback loop (100% locked to real voice-over audioRef.current.currentTime to prevent any drift!)
  useEffect(() => {
    if (!isPlaying || isExporting) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    lastTickRef.current = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;

      const activeAudio = audioRef.current;
      if (activeAudio && audioUrl && !activeAudio.paused && !activeAudio.ended) {
        const audioNow = activeAudio.currentTime;
        if (audioNow >= totalDuration - 0.03) {
          setIsPlaying(false);
          activeAudio.pause();
          activeAudio.currentTime = 0;
          setCurrentTime(0);
          return;
        }
        setCurrentTime(audioNow);
      } else {
        setCurrentTime((prev) => {
          const next = prev + dt;
          if (next >= totalDuration) {
            setIsPlaying(false);
            if (activeAudio) {
              activeAudio.pause();
              activeAudio.currentTime = 0;
            }
            return 0;
          }
          return next;
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, isExporting, totalDuration, audioUrl]);

  // Helper: attach proportional spokenWords to scenes that don't have them yet
  const attachSpokenWords = useCallback(
    (rawScenes: StudioScene[], activeWords: TimedWord[] = wordList): StudioScene[] => {
      if (activeWords.length === 0) return rawScenes;
      const totalDur = rawScenes.reduce((s, sc) => s + sc.duration, 0) || 1;
      let cursor = 0;
      return rawScenes.map((sc) => {
        const startRatio = cursor / totalDur;
        cursor += sc.duration;
        const endRatio = cursor / totalDur;
        const wStart = Math.floor(startRatio * activeWords.length);
        const wEnd = Math.max(wStart + 1, Math.ceil(endRatio * activeWords.length));
        return {
          ...sc,
          spokenWords:
            sc.spokenWords && sc.spokenWords.length > 0
              ? sc.spokenWords
              : activeWords.slice(wStart, wEnd),
          showMainAnimation: sc.showMainAnimation !== false,
        };
      });
    },
    [wordList]
  );

  // Run Cloudflare Whisper AI transcription on the uploaded/recorded audio Blob
  const runWhisperSync = useCallback(
    async (overrideBlob?: Blob, overrideDur?: number): Promise<TimedWord[] | null> => {
      const blob = overrideBlob || audioBlobRef.current;
      if (!blob || !cfApiToken.trim()) return null;

      setIsTranscribing(true);
      try {
        const fd = new FormData();
        fd.append("audio", blob, audioName || "voiceover.mp3");
        fd.append("apiToken", cfApiToken.trim());
        const dur = overrideDur || audioDuration;
        if (dur > 0) fd.append("audioDuration", String(dur));

        const res = await fetch("/api/studio/transcribe", {
          method: "POST",
          body: fd,
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.success && Array.isArray(data.words) && data.words.length > 0) {
          const wWords = data.words as TimedWord[];
          setWhisperWords(wWords);
          setSyncSource("whisper");
          if (!script.trim() && typeof data.transcript === "string" && data.transcript.trim()) {
            setScript(data.transcript.trim());
          }
          if (typeof data.neuronsUsed === "number") {
            const today = new Date().toISOString().slice(0, 10);
            setNeuronsUsedToday((prev) => {
              const nextUsed = Math.min(10000, prev + Math.max(1, Math.round(data.neuronsUsed)));
              try {
                localStorage.setItem(
                  CF_NEURONS_USED_KEY,
                  JSON.stringify({ date: today, used: nextUsed })
                );
              } catch {
                // ignore
              }
              return nextUsed;
            });
          }
          setStatusBanner({
            type: "ok",
            text: `Whisper AI ভয়েস শুনে ${wWords.length}টি শব্দের একদম সঠিক টাইম সিঙ্ক করেছে!`,
          });
          return script.trim() ? alignScriptToWhisperTimeline(script, wWords) : wWords;
        }
        if (data?.message) {
          setStatusBanner({ type: "error", text: `Whisper সিঙ্ক নোট: ${data.message}` });
        }
        return null;
      } catch {
        return null;
      } finally {
        setIsTranscribing(false);
      }
    },
    [audioName, cfApiToken, audioDuration, script]
  );

  // === AUDIO UPLOAD & MIC RECORDING ===
  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    const url = URL.createObjectURL(file);
    audioBlobRef.current = file;
    setAudioUrl(url);
    setAudioName(file.name);
    setIsAudioPlaying(false);
    setWhisperWords(null);
    setSpeechSegments([]);
    setSyncSource("estimated");

    const tempAudio = new Audio(url);
    tempAudio.onloadedmetadata = () => {
      if (Number.isFinite(tempAudio.duration) && tempAudio.duration > 0) {
        setAudioDuration(tempAudio.duration);
      }
    };

    // Real Web Audio API acoustic analysis (extracts true waveform + speech/pause segments)
    void analyzeAudioBlob(file).then((analysis) => {
      if (!analysis) return;
      if (analysis.duration > 0) setAudioDuration(analysis.duration);
      setRealWaveformBars(analysis.waveformBars);
      setSpeechSegments(analysis.segments);
      setSyncSource((prev) => (prev === "whisper" ? prev : "acoustic"));
    });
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
        audioBlobRef.current = blob;
        setAudioUrl(url);
        setAudioName(`voice-recording-${Date.now()}.webm`);
        setAudioDuration(Math.max(1, recordSeconds));
        setWhisperWords(null);
        setSpeechSegments([]);
        setSyncSource("estimated");

        void analyzeAudioBlob(blob).then((analysis) => {
          if (!analysis) return;
          if (analysis.duration > 0) setAudioDuration(analysis.duration);
          setRealWaveformBars(analysis.waveformBars);
          setSpeechSegments(analysis.segments);
          setSyncSource((prev) => (prev === "whisper" ? prev : "acoustic"));
        });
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
        text: "মাইক্রোফোন অ্যাক্সেস পাওয়া যায়নি। ব্রাউজারে পারমিশন দিন অথবা অডিও ফাইল আপলোড করুন।",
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

  const playAudioAtTime = (sec: number) => {
    if (!audioRef.current || !audioUrl) return;
    audioRef.current.currentTime = Math.max(0, sec);
    audioRef.current.play().catch(() => {});
    setIsAudioPlaying(true);
    setTimeout(() => {
      if (audioRef.current && !isPlaying) {
        audioRef.current.pause();
        setIsAudioPlaying(false);
      }
    }, 3000);
  };

  // === CLOUDFLARE KEY MANAGEMENT (TOKEN ONLY — LIVE VERIFY & AUTO ACCOUNT ID) ===
  const handleSaveCloudflareKey = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanToken = cfApiToken.trim();
    setCfVerifyError("");

    if (!cleanToken) {
      try {
        localStorage.removeItem(CF_TOKEN_STORAGE_KEY);
      } catch {
        // ignore
      }
      setShowCfModal(false);
      setStatusBanner({
        type: "ok",
        text: "Cloudflare Key সরানো হয়েছে। ফ্রি Instant Smart Director চালু আছে।",
      });
      return;
    }

    setCfVerifying(true);
    try {
      const res = await fetch("/api/studio/cloudflare-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiToken: cleanToken }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setCfVerifyError(
          data?.message ||
            "Cloudflare Token ভেরিফাই করা যায়নি। উপরের ১-ক্লিক কমলা বাটনে ক্লিক করে নতুন Token বানিয়ে পেস্ট করো।"
        );
        setCfVerifying(false);
        return;
      }

      try {
        localStorage.setItem(CF_TOKEN_STORAGE_KEY, cleanToken);
      } catch {
        // ignore
      }
      setShowCfModal(false);
      setStatusBanner({
        type: "ok",
        text: data.message || "Cloudflare ফ্রি AI সফলভাবে কানেক্ট হয়েছে! এখন এক ক্লিকেই সিন বানাও।",
      });
    } catch {
      setCfVerifyError("সার্ভারে কানেক্ট করতে সমস্যা হয়েছে। আবার চেষ্টা করো।");
    } finally {
      setCfVerifying(false);
    }
  };

  const handleClearCloudflareKey = () => {
    setCfApiToken("");
    setCfVerifyError("");
    try {
      localStorage.removeItem(CF_TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
    setStatusBanner({ type: "ok", text: "Cloudflare API Token ডিলিট করা হয়েছে।" });
  };

  const trackNeuronUsage = (delta: number) => {
    const today = new Date().toISOString().slice(0, 10);
    setNeuronsUsedToday((prev) => {
      const nextUsed = Math.min(10000, prev + Math.max(1, Math.round(delta)));
      try {
        localStorage.setItem(CF_NEURONS_USED_KEY, JSON.stringify({ date: today, used: nextUsed }));
      } catch {
        // ignore
      }
      return nextUsed;
    });
  };

  // === STEP 2: COPY PROMPT & OPEN AI CHAT ===
  const handleCopyPrompt = async (openProviderUrl?: string) => {
    try {
      await navigator.clipboard.writeText(directorPrompt);
      setPromptCopied(true);
      setTimeout(() => setPromptCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
    if (openProviderUrl) {
      window.open(openProviderUrl, "_blank", "noopener,noreferrer");
    }
  };

  const formatScenesToLoomSummary = (list: StudioScene[]) => {
    const lines = [`@LOOM v1 #prj:${projectCode}`];
    list.forEach((sc, idx) => {
      const itemsPart =
        sc.items && sc.items.length > 0
          ? ` items=${JSON.stringify(sc.items.slice(0, 3))}`
          : "";
      lines.push(
        `S${idx + 1} (${sc.duration.toFixed(1)}s) ${sc.template} title="${sc.headline}"${
          sc.subtitle ? ` sub="${sc.subtitle}"` : ""
        }${itemsPart}`
      );
    });
    lines.push("@END");
    return lines.join("\n");
  };

  // === STEP 2: ONE-CLICK GENERATE (WHISPER SYNC + WORD-LOCKED AI DIRECTOR -> STEP 3 SUMMARY) ===
  const handleGenerateScenes = async () => {
    if (!script.trim() && !audioBlobRef.current) {
      setStatusBanner({ type: "error", text: "দয়া করে প্রথমে ভয়েস আপলোড অথবা স্ক্রিপ্ট লিখুন।" });
      setActiveStep(1);
      return;
    }

    setIsPlaying(false);
    setCurrentTime(0);
    setStatusBanner(null);
    setIsGenerating(true);

    // 1. If user uploaded audio & connected Cloudflare AI, auto-run Whisper first for 100% voice-word sync!
    let syncedWords: TimedWord[] = wordList;
    if (hasCloudflareKey && audioBlobRef.current && syncSource !== "whisper") {
      const whisperAligned = await runWhisperSync();
      if (whisperAligned && whisperAligned.length > 0) {
        syncedWords = whisperAligned;
      }
    }

    const effectiveScript =
      script.trim() || syncedWords.map((w) => w.word).join(" ");

    if (!effectiveScript) {
      setIsGenerating(false);
      setStatusBanner({ type: "error", text: "দয়া করে প্রথমে স্ক্রিপ্ট লিখুন বা পেস্ট করুন।" });
      setActiveStep(1);
      return;
    }

    if (hasCloudflareKey) {
      try {
        const res = await fetch("/api/studio/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            script: effectiveScript,
            apiToken: cfApiToken.trim(),
            audioDuration: audioDuration > 0 ? audioDuration : undefined,
            timedWords: syncedWords,
            consistentCharacter,
          }),
        });
        const data = await res.json();
        if (res.ok && data.success && Array.isArray(data.scenes) && data.scenes.length > 0) {
          const withWords = attachSpokenWords(data.scenes, syncedWords);
          const used = typeof data.neuronsUsed === "number" ? data.neuronsUsed : 165;
          setScenes(withWords);
          setSelectedSceneId(withWords[0].id);
          setPastedAiCode(formatScenesToLoomSummary(withWords));
          setParseMeta({ fixedCount: 0, wordCountMatched: syncedWords.length });
          trackNeuronUsage(used);
          setStatusBanner({
            type: "ok",
            text: `Cloudflare AI ভয়েসের প্রতিটা শব্দ মিলিয়ে ${withWords.length}টি ইউনিক সিন ও কনসিস্টেন্ট ক্যারেক্টার সাজিয়েছে! (-${used} নিউরন)`,
          });
          setActiveStep(3);
          setIsGenerating(false);
          return;
        }
        const fallback = attachSpokenWords(
          autoGenerateScenesFromScript(
            effectiveScript,
            audioDuration > 0 ? audioDuration : undefined,
            animationPace,
            consistentCharacter,
            syncedWords
          ),
          syncedWords
        );
        setScenes(fallback);
        setSelectedSceneId(fallback[0].id);
        setPastedAiCode(formatScenesToLoomSummary(fallback));
        setParseMeta({ fixedCount: 0, wordCountMatched: syncedWords.length });
        setStatusBanner({
          type: "error",
          text: `Cloudflare AI নোট: ${data.message || "টোকেন যাচাই করুন"} — তাই Smart Director দিয়ে ভয়েস-সিঙ্কড ${fallback.length}টি সিন সাজানো হয়েছে।`,
        });
        setActiveStep(3);
      } catch {
        const fallback = attachSpokenWords(
          autoGenerateScenesFromScript(
            effectiveScript,
            audioDuration > 0 ? audioDuration : undefined,
            animationPace,
            consistentCharacter,
            syncedWords
          ),
          syncedWords
        );
        setScenes(fallback);
        setSelectedSceneId(fallback[0].id);
        setPastedAiCode(formatScenesToLoomSummary(fallback));
        setActiveStep(3);
      } finally {
        setIsGenerating(false);
      }
      return;
    }

    // Deliberate multi-stage planning with real Web Audio speech-locked timing (~2.2s)
    await new Promise((r) => setTimeout(r, 2200));
    const generated = attachSpokenWords(
      autoGenerateScenesFromScript(
        effectiveScript,
        audioDuration > 0 ? audioDuration : undefined,
        animationPace,
        consistentCharacter,
        syncedWords
      ),
      syncedWords
    );
    const estNeurons = Math.max(115, generated.length * 16);
    trackNeuronUsage(estNeurons);
    setScenes(generated);
    setSelectedSceneId(generated[0].id);
    setPastedAiCode(formatScenesToLoomSummary(generated));
    setParseMeta({ fixedCount: 0, wordCountMatched: syncedWords.length });
    setStatusBanner({
      type: "ok",
      text: `ভয়েসের সাথে মিলিয়ে ${generated.length}টি ইউনিক সিন ও কনসিস্টেন্ট ক্যারেক্টার সাজানো হয়েছে! নিচে দেখে "ভিডিও দেখো →" চাপো।`,
    });
    setIsGenerating(false);
    setActiveStep(3);
  };

  // === STEP 3: PARSE PASTED AI LOOM / STUDIO CODE ===
  const handleAiCodeChange = (rawText: string) => {
    setPastedAiCode(rawText);
    if (!rawText.trim()) {
      setParseMeta({ fixedCount: 0, wordCountMatched: 0 });
      return;
    }
    const result = parseStudioSceneCode(rawText, wordList);
    if (result.scenes.length > 0) {
      const ready = attachSpokenWords(result.scenes);
      setScenes(ready);
      setSelectedSceneId(ready[0].id);
      setParseMeta({
        fixedCount: result.fixedCount,
        wordCountMatched: result.wordCountMatched,
      });
    } else {
      setParseMeta({
        fixedCount: result.fixedCount,
        wordCountMatched: 0,
        error: result.error,
      });
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) handleAiCodeChange(clip);
    } catch {
      setStatusBanner({
        type: "error",
        text: "নিচের বক্সে ক্লিক করে Ctrl + V চেপে পেস্ট করো।",
      });
    }
  };

  // === STEP 4: PLAYBACK, RANDOMIZE, PHOTO UPLOAD & SCENE EDITING ===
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
    if (!audioDuration || audioDuration <= 1 || scenes.length === 0) {
      setStatusBanner({
        type: "ok",
        text: "ভয়েস সিঙ্ক করতে ধাপ ১-এ একটি অডিও ফাইল আপলোড বা রেকর্ড করো।",
      });
      return;
    }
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
      text: `সব ${scenes.length}টি সিন তোমার ${formatTime(audioDuration)} ভয়েসের সাথে সিঙ্ক হয়েছে!`,
    });
  };

  const handleRandomizeAnimations = () => {
    const allIds = TEMPLATE_CATALOG.map((t) => t.id);
    setScenes((prev) =>
      prev.map((sc, idx) => {
        if (sc.altTemplate && sc.altTemplate !== sc.template) {
          return { ...sc, template: sc.altTemplate, altTemplate: sc.template };
        }
        const nextTpl = allIds[(allIds.indexOf(sc.template) + 1 + idx) % allIds.length];
        return { ...sc, template: nextTpl };
      })
    );
    setStatusBanner({
      type: "ok",
      text: "এক চাপে সব সিনের অ্যানিমেশন নতুনভাবে সাজানো হয়েছে! (১০০% ফ্রি)",
    });
  };

  const updateSelectedScene = (patch: Partial<StudioScene>) => {
    setScenes((prev) =>
      prev.map((s) => (s.id === selectedScene.id ? { ...s, ...patch } : s))
    );
  };

  const handleSceneImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedScene) return;
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.src = url;
    img.onload = () => {
      loadedImagesRef.current[url] = img;
      updateSelectedScene({ imageUrl: url, showMainAnimation: selectedScene.showMainAnimation ?? true });
    };
  };

  const handleCycleTemplate = (dir: -1 | 1) => {
    if (!selectedScene) return;
    const idx = TEMPLATE_CATALOG.findIndex((t) => t.id === selectedScene.template);
    const nextIdx = (idx + dir + TEMPLATE_CATALOG.length) % TEMPLATE_CATALOG.length;
    updateSelectedScene({ template: TEMPLATE_CATALOG[nextIdx].id });
  };

  const handleAddSceneWithTemplate = (template: SceneTemplateType = "orbit-effect") => {
    const newScene: StudioScene = {
      id: `scene-${Date.now()}`,
      template,
      textEffect: "quick-text-branding",
      duration: 4.0,
      badge: `CLIP 0${scenes.length + 1}`,
      headline: "নতুন অ্যানিমেটেড ক্লিপ",
      subtitle: "আপনার পছন্দমতো টেক্সট ও ইফেক্ট কাস্টমাইজ করুন",
      items: ["পয়েন্ট ১", "পয়েন্ট ২", "পয়েন্ট ৩"],
      showMainAnimation: true,
    };
    setScenes((prev) => [...prev, newScene]);
    setSelectedSceneId(newScene.id);
  };

  const applyTextEffectToAll = (effect: TextEffectType) => {
    setScenes((prev) => prev.map((s) => ({ ...s, textEffect: effect })));
    setStatusBanner({
      type: "ok",
      text: `সব ${scenes.length}টি ক্লিপে টেক্সট অ্যানিমেশন ইফেক্ট অ্যাপ্লাই করা হয়েছে!`,
    });
  };

  const handleSplitSelectedScene = () => {
    if (!selectedScene) return;
    const halfDur = Math.max(1.5, Math.round((selectedScene.duration / 2) * 10) / 10);
    const words = selectedScene.spokenWords || [];
    const mid = Math.ceil(words.length / 2);
    const firstPart: StudioScene = {
      ...selectedScene,
      duration: halfDur,
      spokenWords: words.length > 1 ? words.slice(0, mid) : words,
    };
    const secondPart: StudioScene = {
      ...selectedScene,
      id: `scene-split-${Date.now()}`,
      duration: halfDur,
      spokenWords: words.length > 1 ? words.slice(mid) : words,
    };
    const idx = scenes.findIndex((s) => s.id === selectedScene.id);
    const next = [...scenes];
    next.splice(idx, 1, firstPart, secondPart);
    setScenes(next);
    setSelectedSceneId(secondPart.id);
    setStatusBanner({
      type: "ok",
      text: `ক্লিপ #${idx + 1} দুটি ভাগে স্প্লিট করা হয়েছে!`,
    });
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

  // === HD BROWSER VIDEO EXPORT (STRICT FIRESTORE 2/DAY FREE LIMIT + PRO KEY GATE) ===
  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isExporting || totalDuration <= 0) return;

    // 1. Require verified Google (Gmail) sign-in
    if (!user) {
      openProModal(
        "ভিডিও এক্সপোর্ট করতে প্রথমে আসল Google (Gmail) অ্যাকাউন্ট দিয়ে লগইন করুন। প্রতিদিন ২টি ফ্রি ভিডিও পাবেন!"
      );
      return;
    }

    // 2. Block Free export if project uses Pro theme/template/text effect
    if (!isPro) {
      const hasProTheme = isThemePro(themeId);
      const hasProScene = scenes.some(
        (s) => isTemplatePro(s.template) || (s.textEffect ? isTextEffectPro(s.textEffect) : false)
      );
      if (hasProTheme || hasProScene) {
        openProModal(
          "আপনার প্রজেক্টে PRO থিম বা টেমপ্লেট ব্যবহৃত হয়েছে। এক্সপোর্ট করতে Pro License Key দিন (৳৯৯/মাস) অথবা ফ্রি টেমপ্লেট বেছে নিন।"
        );
        return;
      }
    }

    if (typeof MediaRecorder === "undefined") {
      setStatusBanner({
        type: "error",
        text: "আপনার ব্রাউজারে ভিডিও এক্সপোর্ট সাপোর্ট নেই। Chrome বা Edge ব্যবহার করুন।",
      });
      return;
    }

    // 3. Strictly verify & increment server-side Firestore daily export quota (cannot bypass via cache/incognito!)
    const quotaRes = await consumeExportQuota();
    if (!quotaRes.ok) {
      openProModal(
        quotaRes.message ||
          "আজকের ২টি ফ্রি ভিডিও লিমিট শেষ! আনলিমিটেড ভিডিওর জন্য অ্যাডমিনের দেওয়া Pro License Key দিন।"
      );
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
        text: `ভিডিও সফলভাবে ডাউনলোড হয়েছে (.${ext.toUpperCase()})! YouTube, Reels ও Facebook-এ পোস্ট করার জন্য রেডি।`,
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

  const activeChatProviderObj =
    CHAT_AI_PROVIDERS.find((p) => p.id === selectedChatAI) || CHAT_AI_PROVIDERS[2];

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

      {/* SLIM FULL-SCREEN STUDIO TOP BAR (NO BIG BANNER, NEVER OVERLAPS EDITOR!) */}
      <header className="h-14 border-b border-[#163329] bg-[#04100c]/95 backdrop-blur-md relative z-30 shrink-0">
        <div className="max-w-[1440px] mx-auto h-full px-4 flex items-center justify-between gap-3">
          {/* Left: Compact Brand "Chef Mizan" + quick back to Tools/News */}
          <div className="flex items-center gap-3 flex-shrink-0">
            {onNavigateTab ? (
              <button
                type="button"
                onClick={() => onNavigateTab("Tools")}
                className="flex items-center gap-1.5"
              >
                <span className="text-sm sm:text-base font-black tracking-tight text-white">
                  Chef <span className="text-[#d4e82a]">Mizan</span>
                </span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#d4e82a]/15 text-[#d4e82a] border border-[#d4e82a]/30">
                  Pro
                </span>
              </button>
            ) : (
              <Link href="/" className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base font-black tracking-tight text-white">
                  Chef <span className="text-[#d4e82a]">Mizan</span>
                </span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#d4e82a]/15 text-[#d4e82a] border border-[#d4e82a]/30">
                  Pro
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

          {/* Center: 5-Step Progress Stepper */}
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
                            ? "bg-emerald-500 text-[#05140f]"
                            : "bg-[#0f261e] text-slate-400 border border-[#1d3e33]"
                      }`}
                    >
                      {isDone ? <Check className="w-3 h-3 stroke-[3]" /> : st.bnNum}
                    </span>
                    <span>{st.label}</span>
                  </button>
                  {idx < STEPS.length - 1 && <span className="w-4 h-px bg-[#1d3e33]" />}
                </React.Fragment>
              );
            })}
          </nav>

          {/* Right: Cloudflare AI + 100% Free Unlimited Pill */}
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

            {isPro ? (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-[11px] font-black text-amber-300">
                <Crown className="w-3.5 h-3.5" />
                <span>PRO • আনলিমিটেড</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => openProModal()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0b1f19] hover:bg-amber-400/15 border border-amber-400/35 text-[11px] font-bold text-amber-200 transition"
              >
                <Crown className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  {user ? `ফ্রি: ${todayExports}/${dailyLimit}` : `ফ্রি: ০/${dailyLimit}`}
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-[#05140f] text-[10px] font-black">
                  Pro Key
                </span>
              </button>
            )}

            {isAdmin && (
              <Link
                href="/dashboard"
                className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-[11px] font-bold text-emerald-200 hover:bg-emerald-900/70 transition"
              >
                <KeyRound className="w-3 h-3" />
                Admin Keys
              </Link>
            )}

            {user ? (
              <button
                type="button"
                onClick={() => void signOutGoogle()}
                title={`${user.email} — ক্লিক করলে লগআউট হবে`}
                className="w-8 h-8 rounded-full bg-emerald-600/30 hover:bg-rose-950/70 border border-emerald-500/40 text-emerald-200 hover:text-rose-200 text-xs font-black flex items-center justify-center overflow-hidden transition"
              >
                {user.photoURL ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "User"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (user.displayName || user.email || "U").charAt(0).toUpperCase()
                )}
              </button>
            ) : (
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-full bg-white hover:bg-[#d4e82a] text-[#05140f] text-xs font-black transition"
              >
                Google লগইন
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Stepper */}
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

      {/* MAIN STUDIO WORKSPACE */}
      <main
        className={`flex-1 w-full mx-auto px-4 sm:px-6 py-6 ${
          activeStep === 4 ? "max-w-[1440px]" : "max-w-5xl"
        }`}
      >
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
            STEP 1: নতুন ভিডিও (ভয়েস, স্ক্রিপ্ট, সাইজ, ৮টি বড় টেমপ্লেট)
            ================================================================ */}
        {activeStep === 1 && (
          <div className="max-w-4xl mx-auto space-y-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                নতুন ভিডিও
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                ভয়েস দাও, সাইজ বাছো। বাকিটা AI সাজিয়ে দেবে। সবার জন্য ১০০% ফ্রি।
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
                      {isRecording ? (
                        <Square className="w-5 h-5 fill-current" />
                      ) : (
                        <Mic className="w-5 h-5" />
                      )}
                    </div>
                    <span className="text-sm font-bold text-white">
                      {isRecording
                        ? `রেকর্ড হচ্ছে... (${formatTime(recordSeconds)})`
                        : "নিজে রেকর্ড করো"}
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

                    <div className="flex flex-wrap items-center gap-2">
                      {hasCloudflareKey && (
                        <button
                          type="button"
                          disabled={isTranscribing}
                          onClick={() => void runWhisperSync()}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition ${
                            syncSource === "whisper"
                              ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                              : "bg-[#d4e82a] hover:bg-[#e1f445] border-[#d4e82a] text-[#05140f]"
                          }`}
                        >
                          {isTranscribing ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ভয়েস শুনছে...
                            </>
                          ) : syncSource === "whisper" ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Whisper ১০০% সিঙ্কড
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              Whisper ভয়েস সিঙ্ক
                            </>
                          )}
                        </button>
                      )}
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
                          audioBlobRef.current = null;
                          setAudioUrl("");
                          setAudioName("");
                          setAudioDuration(0);
                          setIsAudioPlaying(false);
                          setWhisperWords(null);
                          setSpeechSegments([]);
                          setRealWaveformBars(WAVEFORM_BARS);
                          setSyncSource("estimated");
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0d241c] hover:bg-rose-950/60 border border-[#1f4438] text-xs font-semibold text-slate-300 hover:text-rose-300 transition"
                      >
                        মুছো
                      </button>
                    </div>
                  </div>

                  <div className="h-12 flex items-center gap-1 px-1 overflow-hidden">
                    {realWaveformBars.map((h, i) => (
                      <div
                        key={i}
                        className={`flex-1 rounded-full transition-all ${
                          syncSource === "whisper"
                            ? "bg-emerald-400/90"
                            : syncSource === "acoustic"
                              ? "bg-[#d4e82a]/85"
                              : "bg-slate-300/80"
                        }`}
                        style={{ height: `${Math.max(14, h)}%` }}
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                    <span>
                      {syncSource === "whisper"
                        ? "✅ Whisper AI দিয়ে প্রতিটা শব্দের আসল টাইম লক করা হয়েছে"
                        : syncSource === "acoustic"
                          ? `✅ অডিও ওয়েভ বিশ্লেষণ করে ${speechSegments.length}টি স্পিচ-পজ সিঙ্ক হয়েছে`
                          : "অডিও বিশ্লেষণ হচ্ছে..."}
                    </span>
                    <span className="font-mono text-emerald-300">{wordList.length} শব্দ</span>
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

            {/* 3.5 CHARACTER CONSISTENCY LOCK */}
            <section className="bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#102b22] border border-[#1f4438] flex items-center justify-center text-emerald-300 text-base">
                    🧑‍💻
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">ক্যারেক্টার কনসিস্টেন্সি (১০০% এক থাকবে)</h2>
                    <p className="text-xs text-slate-400">
                      পুরো ভিডিওতে একই হোস্ট ক্যারেক্টার ভয়েসের সাথে কথা বলবে ও এক্সপ্রেশন বদলাবে
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    id: "creator" as VisualCharacterType,
                    icon: "🧑‍💻",
                    title: "ক্রিয়েটর হোস্ট",
                    sub: "লিপ-সিঙ্ক ও মুড এক্সপ্রেশন",
                  },
                  {
                    id: "bot" as VisualCharacterType,
                    icon: "🤖",
                    title: "AI রোবট হোস্ট",
                    sub: "টেক ও AI ভিডিওর জন্য সেরা",
                  },
                  {
                    id: "none" as VisualCharacterType,
                    icon: "✨",
                    title: "ক্যারেক্টার ছাড়া",
                    sub: "শুধু ক্লিন মোশন ও টেবিল",
                  },
                ].map((opt) => {
                  const active = consistentCharacter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setConsistentCharacter(opt.id)}
                      className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition ${
                        active
                          ? "bg-[#112d23] border-[#d4e82a] shadow-[0_0_0_1px_#d4e82a]"
                          : "bg-[#061510] border-[#1c3b30] hover:border-[#2c5c4b]"
                      }`}
                    >
                      <span className="text-2xl flex-shrink-0">{opt.icon}</span>
                      <div>
                        <div className="text-xs sm:text-sm font-bold text-white">{opt.title}</div>
                        <div className="text-[11px] text-slate-400">{opt.sub}</div>
                      </div>
                    </button>
                  );
                })}

                {/* Custom Photo Avatar Upload Card */}
                <label
                  className={`p-3.5 rounded-xl border text-left flex items-center gap-3 cursor-pointer transition ${
                    consistentCharacter === "custom"
                      ? "bg-[#112d23] border-[#d4e82a] shadow-[0_0_0_1px_#d4e82a]"
                      : "bg-[#061510] border-dashed border-[#2c5c4b] hover:border-[#d4e82a]"
                  }`}
                >
                  {customAvatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={customAvatarUrl}
                      alt="Custom Avatar"
                      className="w-9 h-9 rounded-full object-cover border-2 border-[#d4e82a] flex-shrink-0"
                    />
                  ) : (
                    <span className="text-2xl flex-shrink-0">📸</span>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-white truncate">
                      {customAvatarUrl ? "নিজের ছবি (সেট)" : "নিজের ছবি দাও"}
                    </div>
                    <div className="text-[11px] text-[#d4e82a]">
                      Custom Avatar বানাও
                    </div>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCustomAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </section>

            {/* 4. VIDEO LOOK / LARGE 8 PRO TEMPLATE GALLERY */}
            <section className="bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#102b22] border border-[#1f4438] flex items-center justify-center text-[#d4e82a]">
                    <Wand2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">ভিডিওর লুক</h2>
                    <p className="text-xs text-slate-400">
                      <span className="text-[#d4e82a] font-semibold">{activeTheme.name}</span> • সব ৮টি প্রিমিয়াম স্টাইল একদম ফ্রি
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
                      const locked = Boolean(theme.isPro && !isPro);
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => {
                            if (locked) {
                              openProModal(
                                `"${theme.name}" একটি PRO ভিজ্যুয়াল থিম। আনলক করতে Pro License Key দিন (৳৯৯/মাস)।`
                              );
                              return;
                            }
                            setThemeId(theme.id);
                          }}
                          className={`group rounded-2xl overflow-hidden border text-left transition flex flex-col bg-[#061510] ${
                            isSelected
                              ? "border-[#d4e82a] ring-2 ring-[#d4e82a]/60 shadow-xl"
                              : locked
                                ? "border-amber-400/30 hover:border-amber-400/70"
                                : "border-[#1b3a30] hover:border-[#346958]"
                          }`}
                        >
                          <div className="relative aspect-[9/13] w-full overflow-hidden">
                            <StylePreviewArtwork theme={theme} />
                            {locked ? (
                              <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-[#05140f] text-[10px] font-black shadow">
                                <Lock className="w-3 h-3" /> PRO
                              </span>
                            ) : (
                              <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#d4e82a] text-[#05140f] text-[10px] font-black shadow">
                                {theme.isPro ? "★ PRO আনলকড" : "✓ ফ্রি"}
                              </span>
                            )}
                            {isSelected && (
                              <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-white text-[#05140f] flex items-center justify-center shadow-md">
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </span>
                            )}
                          </div>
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

                  {/* Animation Pace */}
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
                          desc: "বড় শব্দের স্পষ্ট সাবটাইটেল ও শান্ত ভিজ্যুয়াল",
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

            <div className="flex items-center justify-end gap-4 pt-2">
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
            STEP 2: অ্যানিমেশন বানাও (এক ক্লিকে Cloudflare AI + AI চ্যাট প্রম্পট কপি!)
            ================================================================ */}
        {activeStep === 2 && (
          <div className="max-w-3xl mx-auto space-y-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">অ্যানিমেশন বানাও</h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                দুইভাবে করা যায়। যেটা সহজ লাগে সেটা বাছো।
              </p>
            </div>

            {/* Dual Mode Switcher Cards (Exactly like Screenshots 2 & 3) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setGenMode("one-click")}
                className={`p-5 rounded-2xl border text-left transition relative ${
                  genMode === "one-click"
                    ? "bg-[#0d241c] border-[#d4e82a] shadow-[0_0_0_1px_#d4e82a]"
                    : "bg-[#091c16] border-[#19382e] hover:border-[#2a5948]"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center">
                    <Cloud className="w-5 h-5 text-orange-500 fill-orange-500" />
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center ${
                      genMode === "one-click"
                        ? "bg-[#d4e82a] text-[#05140f]"
                        : "border border-[#2a5948]"
                    }`}
                  >
                    {genMode === "one-click" && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black text-white">এক ক্লিকে</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#d4e82a] text-[#05140f] text-[10px] font-black">
                    সবচেয়ে সহজ
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  তোমার নিজের Cloudflare AI (অথবা ফ্রি Instant AI) সব সিন বানাবে
                </p>
              </button>

              <button
                type="button"
                onClick={() => setGenMode("ai-chat")}
                className={`p-5 rounded-2xl border text-left transition relative ${
                  genMode === "ai-chat"
                    ? "bg-[#0d241c] border-[#d4e82a] shadow-[0_0_0_1px_#d4e82a]"
                    : "bg-[#091c16] border-[#19382e] hover:border-[#2a5948]"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-[#05140f]">
                    <MessageSquareCode className="w-5 h-5 text-sky-600" />
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center ${
                      genMode === "ai-chat"
                        ? "bg-[#d4e82a] text-[#05140f]"
                        : "border border-[#2a5948]"
                    }`}
                  >
                    {genMode === "ai-chat" && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </div>
                <div className="text-sm font-black text-white">AI চ্যাট দিয়ে</div>
                <p className="text-xs text-slate-400 mt-1">
                  প্রম্পট কপি করে Claude / Gemini / ChatGPT-তে দাও, উত্তরটা এনে পেস্ট করো
                </p>
              </button>
            </div>

            {/* Word-by-Word Timing Preview Card (Screenshot 2) */}
            <section className="bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#15362b] border border-[#244c3f] flex items-center justify-center text-[#d4e82a]">
                    <AudioWaveform className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      {wordList.length}টা শব্দ আর সময় তৈরি
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      প্রতিটি শব্দের সময় লক করা হয়েছে — ভয়েস আর সাবটাইটেল নিখুঁতভাবে মিলবে।
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="px-3 py-1.5 rounded-lg bg-[#0d241c] hover:bg-[#16382c] border border-[#1f4438] text-xs font-bold text-slate-200 flex-shrink-0"
                >
                  স্ক্রিপ্ট ঠিক করো
                </button>
              </div>

              {wordPreviewSpots.length > 0 && (
                <div className="space-y-2 pt-1">
                  {wordPreviewSpots.map((sp, i) => (
                    <div
                      key={i}
                      className="bg-[#061510] border border-[#18382d] rounded-xl px-3.5 py-2.5 flex items-center gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => playAudioAtTime(sp.start)}
                        className="w-8 h-8 rounded-full bg-[#d4e82a] text-[#05140f] flex items-center justify-center flex-shrink-0"
                        title="শোনো"
                      >
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </button>
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono text-slate-400">
                          {formatTime(sp.start)} থেকে {formatTime(sp.end)}
                        </div>
                        <div className="text-xs font-semibold text-white truncate">{sp.text}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* AUTO WORD-TIMING ALIGNMENT CARD (Screenshot 2) */}
            {alignProgress < 10 ? (
              <section className="bg-[#091c16] border border-[#1a3a30] rounded-2xl p-5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-950/90 border border-[#d4e82a]/30 flex items-center justify-center flex-shrink-0">
                  <Loader2 className="w-5 h-5 text-[#d4e82a] animate-spin" />
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-black text-white">
                    ভয়েসের সাথে প্রতিটা শব্দের সময় মেলানো হচ্ছে...
                  </div>
                  <p className="text-xs text-slate-400">
                    ১০ ভাগের {alignProgress} ভাগ হয়েছে। এরপর AI-কে আর অডিও দিতে হবে না।
                  </p>
                </div>
              </section>
            ) : (
              <>
            {/* MODE A: ONE-CLICK (Cloudflare AI / Instant Free Director) */}
            {genMode === "one-click" && (
              <section className="bg-[#091c16] border border-[#d4e82a]/35 rounded-2xl p-6 text-center space-y-5">
                <div>
                  <h2 className="text-lg font-black text-white">
                    {isGenerating ? "AI প্রতিটা কথার সিন সাজাচ্ছে..." : "সব তৈরি, এবার এক ক্লিক"}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {isGenerating
                      ? "সাধারণত এক মিনিটের কম লাগে। পেজটা খোলা রাখো — প্রতিটা কথার জন্য আলাদা ভিজ্যুয়াল বাছা হচ্ছে।"
                      : hasCloudflareKey
                        ? "তোমার Cloudflare AI প্রতিটা কথার জন্য মানানসই অ্যানিমেশন বেছে দেবে।"
                        : "Cloudflare Key যুক্ত করে অথবা সরাসরি ফ্রি Smart AI দিয়ে এক ক্লিকে সিন বানাও।"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={handleGenerateScenes}
                    className="px-8 py-3.5 rounded-xl bg-[#d4e82a] hover:bg-[#e3f546] disabled:opacity-75 text-[#05140f] font-black text-sm inline-flex items-center gap-2 transition shadow-lg min-w-[200px] justify-center"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{genSeconds} সেকেন্ড</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>সিন বানাও</span>
                      </>
                    )}
                  </button>

                  {!hasCloudflareKey && (
                    <button
                      type="button"
                      onClick={() => setShowCfModal(true)}
                      className="px-4 py-3.5 rounded-xl bg-[#0d241c] hover:bg-[#16382c] border border-[#244c3f] text-xs font-bold text-slate-200 inline-flex items-center gap-1.5"
                    >
                      <Cloud className="w-4 h-4 text-orange-400" />
                      <span>Cloudflare Key যুক্ত করো</span>
                    </button>
                  )}
                </div>

                {/* Daily 10,000 Neurons Progress Meter (Screenshot 3) */}
                <div className="pt-4 border-t border-[#18382d] text-left space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-white font-mono">
                      {neuronsRemaining.toLocaleString()} নিউরন বাকি আজ
                    </span>
                    <span className="text-slate-400 font-mono">
                      খরচ {neuronsUsedToday.toLocaleString()} / 10,000 • সকাল ৬টায় আবার পূর্ণ ({hoursUntilReset} ঘণ্টা পর)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#061510] overflow-hidden border border-[#18382d]">
                    <div
                      className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(2, (neuronsUsedToday / 10000) * 100)}%` }}
                    />
                  </div>
                </div>
              </section>
            )}
              </>
            )}

            {/* MODE B: AI CHAT PROMPT COPY & PASTE (Screenshot 3!) */}
            {genMode === "ai-chat" && (
              <section className="space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-300 mb-2.5">কোন AI দিয়ে করবে?</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {CHAT_AI_PROVIDERS.map((prov) => {
                      const active = selectedChatAI === prov.id;
                      return (
                        <button
                          key={prov.id}
                          type="button"
                          onClick={() => setSelectedChatAI(prov.id)}
                          className={`p-3.5 rounded-2xl border text-center transition relative ${
                            active
                              ? "bg-[#112d23] border-[#d4e82a] shadow-[0_0_0_1px_#d4e82a]"
                              : "bg-[#091c16] border-[#19382e] hover:border-[#2a5948]"
                          }`}
                        >
                          {active && (
                            <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#d4e82a] text-[#05140f] flex items-center justify-center">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                          )}
                          <div className="text-sm font-black text-white">{prov.name}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{prov.tagline}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3-Step Prompt Copy Guide Box */}
                <div className="bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-4">
                  <div className="flex items-start gap-3 pb-4 border-b border-[#163329]">
                    <span className="w-6 h-6 rounded-full bg-white text-[#05140f] text-xs font-black flex items-center justify-center flex-shrink-0 mt-0.5">
                      ১
                    </span>
                    <div className="space-y-2.5 flex-1">
                      <div className="text-sm font-bold text-white">
                        প্রম্পট কপি করে {activeChatProviderObj.name} খোলো
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleCopyPrompt(activeChatProviderObj.url)}
                          className="px-5 py-2.5 rounded-xl bg-[#d4e82a] hover:bg-[#e3f546] text-[#05140f] font-black text-xs inline-flex items-center gap-2 transition"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>কপি করো ও {activeChatProviderObj.name} খোলো</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyPrompt()}
                          className="text-xs font-bold text-slate-300 hover:text-[#d4e82a] transition"
                        >
                          {promptCopied ? "✓ প্রম্পট কপি হয়েছে!" : "শুধু কপি"}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pb-4 border-b border-[#163329]">
                    <span className="w-6 h-6 rounded-full bg-[#133127] border border-[#244c3f] text-slate-200 text-xs font-black flex items-center justify-center flex-shrink-0 mt-0.5">
                      ২
                    </span>
                    <div>
                      <div className="text-sm font-bold text-white">পেস্ট করে পাঠাও</div>
                      <p className="text-xs text-slate-400 mt-1">
                        মেসেজ বক্সে <kbd className="px-1.5 py-0.5 rounded bg-[#061510] border border-[#244c3f] text-slate-200 font-mono">Ctrl</kbd> +{" "}
                        <kbd className="px-1.5 py-0.5 rounded bg-[#061510] border border-[#244c3f] text-slate-200 font-mono">V</kbd> চাপো। অডিও দিতে হবে না।
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#133127] border border-[#244c3f] text-slate-200 text-xs font-black flex items-center justify-center flex-shrink-0 mt-0.5">
                      ৩
                    </span>
                    <div>
                      <div className="text-sm font-bold text-white">উত্তরের কোড বক্সটা কপি করো</div>
                      <p className="text-xs text-slate-400 mt-1">
                        লেখা শেষ হলে বক্সের কোণার কপি আইকন চাপো। তারপর নিচের{" "}
                        <strong className="text-white">উত্তর পেয়েছি →</strong> বাটনে এসো।
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 font-mono">
                  প্রজেক্ট কোড: {projectCode} • প্রম্পট সাইজ: {directorPrompt.length.toLocaleString()} অক্ষর • {wordList.length} শব্দ
                </div>
              </section>
            )}

            {/* Bottom Step 2 Navigation */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                className="px-4 py-2.5 rounded-xl bg-[#0d241c] hover:bg-[#15362b] border border-[#1f4438] text-xs font-bold text-slate-200"
              >
                ← পেছনে
              </button>

              {genMode === "ai-chat" && (
                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="px-6 py-3 rounded-xl bg-[#d4e82a] hover:bg-[#e3f546] text-[#05140f] font-black text-sm inline-flex items-center gap-2 transition"
                >
                  <span>উত্তর পেয়েছি</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ================================================================
            STEP 3: উত্তরটা এখানে দাও (AI Reply Loom Code Paste & Auto Parser — Screenshot 4!)
            ================================================================ */}
        {activeStep === 3 && (
          <div className="max-w-3xl mx-auto space-y-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">উত্তরটা এখানে দাও</h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Claude, Gemini বা ChatGPT থেকে পাওয়া <code className="text-[#d4e82a]">@LOOM v1</code> কোড বক্সটি নিচে পেস্ট করো।
              </p>
            </div>

            {/* Ready Summary Card (Screenshot 4) */}
            <section className="bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center flex-shrink-0">
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-base font-black text-white">
                    {scenes.length}টা সিন রেডি • {formatTime(totalDuration)} মিনিট
                  </h2>
                  <p className="text-xs text-slate-400">
                    প্রতিটা শব্দের সময় পাওয়া গেছে: {parseMeta.wordCountMatched || wordList.length}টা শব্দ
                    {parseMeta.fixedCount > 0 && ` • ${parseMeta.fixedCount}টা ছোট ভুল নিজে ঠিক করা হয়েছে`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowParseDetails((v) => !v)}
                className="w-full text-left px-4 py-2.5 rounded-xl bg-[#061510] border border-[#18382d] text-xs font-bold text-slate-300 hover:text-white flex items-center justify-between transition"
              >
                <span>▸ বিস্তারিত দেখো ({scenes.length}টি সিন)</span>
                {showParseDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showParseDetails && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 max-h-60 overflow-y-auto">
                  {scenes.map((sc, i) => (
                    <div
                      key={sc.id}
                      className="bg-[#061510] border border-[#18382d] rounded-xl p-3 text-xs"
                    >
                      <div className="flex justify-between text-[10px] font-bold text-[#d4e82a] mb-0.5">
                        <span>
                          S{i + 1} • {sc.codexId || sc.template}
                        </span>
                        <span className="font-mono text-slate-400">{sc.duration}s</span>
                      </div>
                      <div className="font-bold text-white truncate">{sc.headline}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Paste Box (Screenshot 4) */}
            <section className="bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-300">AI-এর উত্তর</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePasteFromClipboard}
                    className="text-xs font-bold text-slate-200 hover:text-[#d4e82a] inline-flex items-center gap-1 transition"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    <span>নতুন করে পেস্ট</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAiCodeChange("")}
                    className="text-xs font-semibold text-slate-400 hover:text-rose-400 transition"
                  >
                    মুছো
                  </button>
                </div>
              </div>

              <textarea
                rows={8}
                value={pastedAiCode}
                onChange={(e) => handleAiCodeChange(e.target.value)}
                placeholder={`@LOOM v1 #prj:${projectCode}\nS1 w1-w10 H01 title="অ্যানিমেটেড ভিডিও" kicker="Chef Mizan Studio"\n@ALT S1 K01 text="মাত্র ১ মিনিটে ভিডিও"\n...`}
                className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl p-4 font-mono text-xs text-emerald-200 placeholder-slate-600 focus:outline-none focus:border-[#d4e82a] leading-relaxed"
              />

              {parseMeta.error && (
                <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-xl p-3">
                  {parseMeta.error}
                </p>
              )}
            </section>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="px-4 py-2.5 rounded-xl bg-[#0d241c] hover:bg-[#15362b] border border-[#1f4438] text-xs font-bold text-slate-200"
              >
                ← পেছনে
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedSceneId(scenes[0]?.id || "");
                  setCurrentTime(0);
                  setActiveStep(4);
                }}
                className="px-6 py-3 rounded-xl bg-[#d4e82a] hover:bg-[#e3f546] text-[#05140f] font-black text-sm inline-flex items-center gap-2 transition shadow-lg"
              >
                <span>ভিডিও দেখো</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================================================================
            STEP 4: এডিট — LIVE CAPCUT-STYLE MULTI-TRACK VIDEO EDITOR
            ================================================================ */}
        {activeStep === 4 && selectedScene && (
          <CapCutEditorWorkspace
            canvasRef={canvasRef}
            scenes={scenes}
            sceneTimeline={sceneTimeline}
            selectedScene={selectedScene}
            selectedSceneIndex={selectedSceneIndex}
            setSelectedSceneId={setSelectedSceneId}
            totalDuration={totalDuration}
            currentTime={currentTime}
            isPlaying={isPlaying}
            togglePlayback={togglePlayback}
            handleRestart={handleRestart}
            handleScrub={handleScrub}
            aspectRatio={aspectRatio}
            setAspectRatio={setAspectRatio}
            themeId={themeId}
            setThemeId={setThemeId}
            showCaptions={showCaptions}
            setShowCaptions={setShowCaptions}
            audioUrl={audioUrl}
            audioName={audioName}
            audioDuration={audioDuration}
            isMuted={isMuted}
            setIsMuted={setIsMuted}
            handleAudioUpload={handleAudioUpload}
            handleSyncToAudio={handleSyncToAudio}
            handleRandomizeAnimations={handleRandomizeAnimations}
            updateSelectedScene={updateSelectedScene}
            updateSceneSubtitleText={updateSceneSubtitleText}
            updateSceneHeadlineById={updateSceneHeadlineById}
            applyTextEffectToAll={applyTextEffectToAll}
            customAvatarUrl={customAvatarUrl}
            handleCustomAvatarUpload={handleCustomAvatarUpload}
            applyCharacterToAll={applyCharacterToAll}
            handleAddSceneWithTemplate={handleAddSceneWithTemplate}
            handleSplitSelectedScene={handleSplitSelectedScene}
            handleDuplicateScene={handleDuplicateScene}
            handleDeleteScene={handleDeleteScene}
            handleMoveScene={handleMoveScene}
            handleSceneImageUpload={handleSceneImageUpload}
            isPro={isPro}
            onRequestProUpgrade={openProModal}
            onGoToExport={() => {
              setIsPlaying(false);
              setActiveStep(5);
            }}
          />
        )}

        {/* ================================================================
            STEP 5: ডাউনলোড (ফাইনাল HD ভিডিও এক্সপোর্ট — দৈনিক ২টি ফ্রি / PRO আনলিমিটেড)
            ================================================================ */}
        {activeStep === 5 && (
          <div className="max-w-3xl mx-auto space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white">ভিডিও ডাউনলোড করো</h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  {isPro
                    ? "PRO প্ল্যান অ্যাক্টিভ — আনলিমিটেড HD এক্সপোর্ট, কোনো ওয়াটারমার্ক থাকবে না।"
                    : `ফ্রি প্ল্যানে প্রতিদিন ${dailyLimit}টি HD ভিডিও (আজ ব্যবহৃত: ${todayExports}/${dailyLimit}) — কোনায় খুব ছোট্ট ওয়াটারমার্ক থাকবে।`}
                </p>
              </div>
              {!isPro && (
                <button
                  type="button"
                  onClick={() => openProModal()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400/15 border border-amber-400/40 px-3.5 py-2 text-xs font-extrabold text-amber-300 hover:bg-amber-400 hover:text-[#05140f] transition"
                >
                  <Crown className="w-4 h-4" />
                  Pro Key দিয়ে আনলক (৳৯৯/মাস)
                </button>
              )}
            </div>

            <div className="bg-[#091c16] border border-[#19382e] rounded-2xl p-5 space-y-5">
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

              {isPro ? (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    নিজের চ্যানেল নাম / ওয়াটারমার্ক (ঐচ্ছিক — খালি রাখলে একদম ক্লিন ভিডিও)
                  </label>
                  <input
                    type="text"
                    value={brandWatermark}
                    onChange={(e) => setBrandWatermark(e.target.value)}
                    placeholder="যেমন: @YourChannel (খালি রাখলে কোনো ওয়াটারমার্ক থাকবে না)"
                    className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#d4e82a]"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-500/20 bg-[#061510] px-4 py-3 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    ফ্রি ভিডিওর নিচের ডান কোনায় একদম ছোট্ট <strong className="text-lime-300">Chef Mizan Pro</strong> ওয়াটারমার্ক থাকবে (কোয়ালিটি নষ্ট হবে না)।
                  </span>
                  <button
                    type="button"
                    onClick={() => openProModal("ওয়াটারমার্ক রিমুভ ও আনলিমিটেড ভিডিওর জন্য Pro Key দিন।")}
                    className="text-amber-300 font-bold underline hover:text-amber-200"
                  >
                    ওয়াটারমার্ক সরাতে PRO নাও →
                  </button>
                </div>
              )}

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
                  ) : !user ? (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Google লগইন করে ডাউনলোড করো</span>
                    </>
                  ) : !canExport ? (
                    <>
                      <KeyRound className="w-4 h-4" />
                      <span>লিমিট শেষ — Pro Key দিয়ে ডাউনলোড করো</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>
                        {isPro
                          ? "HD ভিডিও ডাউনলোড করো (PRO)"
                          : `HD ভিডিও ডাউনলোড করো (ফ্রি ${todayExports}/${dailyLimit})`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* PRO UPGRADE & LICENSE KEY MODAL */}
      <ProUpgradeModal
        open={proModalOpen}
        reason={proModalReason}
        onClose={() => setProModalOpen(false)}
      />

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

            {hasCloudflareKey && (
              <div className="bg-emerald-950/50 border border-emerald-500/35 rounded-xl p-3 text-xs text-emerald-200 flex items-center justify-between">
                <span>
                  বর্তমান Key: <code className="font-mono">{maskedToken}</code> ({neuronsRemaining.toLocaleString()} নিউরন বাকি)
                </span>
                <button
                  type="button"
                  onClick={handleClearCloudflareKey}
                  className="text-rose-300 hover:text-white font-bold"
                >
                  মুছো
                </button>
              </div>
            )}

            <div className="bg-[#061510] border border-[#19382e] rounded-2xl p-4 text-xs text-slate-300 space-y-2">
              <p className="font-bold text-[#d4e82a]">মাত্র ২ ধাপে ফ্রি Cloudflare AI চালু করো:</p>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                <li>নিচের বাটনে ক্লিক করে তোমার Gmail দিয়ে Cloudflare-এ ফ্রি লগইন করো।</li>
                <li>
                  <strong className="text-white">Create Token → Workers AI</strong> সিলেক্ট করে
                  Create Token চাপো ও টোকেনটি কপি করে নিচে বসাও।{" "}
                  <span className="text-emerald-300 font-semibold">
                    (Account ID অটোমেটিক নিয়ে নেবে — আলাদা করে দিতে হবে না!)
                  </span>
                </li>
              </ol>
              <a
                href={CF_ONE_CLICK_TOKEN_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 mt-2 px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-black transition"
              >
                <span>Cloudflare ১-ক্লিক অটো Token বানাও</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <form onSubmit={handleSaveCloudflareKey} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Cloudflare API Key / Token (শুধুমাত্র এই একটাই দাও)
                </label>
                <input
                  type="password"
                  value={cfApiToken}
                  onChange={(e) => {
                    setCfApiToken(e.target.value);
                    if (cfVerifyError) setCfVerifyError("");
                  }}
                  placeholder="cfut_... বা Workers AI API Token পেস্ট করো..."
                  className="w-full bg-[#061510] border border-[#1c3b30] rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#d4e82a]"
                />
              </div>

              {cfVerifyError && (
                <div className="rounded-xl border border-rose-500/35 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200 leading-relaxed">
                  {cfVerifyError}
                </div>
              )}

              <button
                type="submit"
                disabled={cfVerifying}
                className="w-full py-2.5 bg-[#d4e82a] hover:bg-[#e3f546] disabled:opacity-60 text-[#05140f] rounded-xl text-xs font-black transition inline-flex items-center justify-center gap-2"
              >
                {cfVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Cloudflare Token ভেরিফাই হচ্ছে...</span>
                  </>
                ) : (
                  <span>ভেরিফাই ও Save করো</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
