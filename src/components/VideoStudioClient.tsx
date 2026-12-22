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
  Plus,
  Trash2,
  Copy,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  ExternalLink,
  Volume2,
  VolumeX,
  Film,
  Layers,
  Wand2,
  ArrowLeft,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  StudioScene,
  SceneTemplateType,
  AspectRatio,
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

function formatTime(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = Math.floor(s % 60);
  const tenths = Math.floor((s % 1) * 10);
  return `${mins}:${rem.toString().padStart(2, "0")}.${tenths}`;
}

export default function VideoStudioClient({ embedded = false }: { embedded?: boolean }) {
  // Script & scenes state
  const [script, setScript] = useState(SAMPLE_SCRIPTS.bn);
  const [scenes, setScenes] = useState<StudioScene[]>(DEFAULT_INITIAL_SCENES);
  const [selectedSceneId, setSelectedSceneId] = useState<string>(DEFAULT_INITIAL_SCENES[0].id);

  // Appearance state
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [themeId, setThemeId] = useState<string>(STUDIO_THEMES[0].id);
  const [brandWatermark, setBrandWatermark] = useState<string>("");

  // Voiceover audio state
  const [audioUrl, setAudioUrl] = useState<string>("");
  const [audioName, setAudioName] = useState<string>("");
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Playback & export state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [statusBanner, setStatusBanner] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  // Cloudflare BYOK modal state
  const [showCfModal, setShowCfModal] = useState<boolean>(false);
  const [cfAccountId, setCfAccountId] = useState<string>("");
  const [cfApiToken, setCfApiToken] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);

  // Load saved Cloudflare credentials from localStorage
  useEffect(() => {
    try {
      const savedAcc = localStorage.getItem(CF_ACCOUNT_STORAGE_KEY) || "";
      const savedTok = localStorage.getItem(CF_TOKEN_STORAGE_KEY) || "";
      setCfAccountId(savedAcc);
      setCfApiToken(savedTok);
    } catch {
      // ignore storage errors
    }
  }, []);

  const hasCloudflareKey = Boolean(cfAccountId.trim() && cfApiToken.trim());

  const activeTheme = useMemo(
    () => STUDIO_THEMES.find((t) => t.id === themeId) || STUDIO_THEMES[0],
    [themeId]
  );

  const dimensions = ASPECT_DIMENSIONS[aspectRatio];

  // Compute scene start/end timeline offsets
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

  // Find active scene for a given timestamp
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

  // Render current frame onto canvas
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

  // Redraw whenever static state or scrub time changes
  useEffect(() => {
    drawAtTime(currentTime);
  }, [drawAtTime, currentTime]);

  // Playback loop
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

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setAudioName(file.name);

    const tempAudio = new Audio(url);
    tempAudio.onloadedmetadata = () => {
      if (Number.isFinite(tempAudio.duration) && tempAudio.duration > 0) {
        setAudioDuration(tempAudio.duration);
        setStatusBanner({
          type: "ok",
          text: `Voiceover loaded (${formatTime(tempAudio.duration)}). Click "Sync to Audio" or "Generate Scenes" to match timings!`,
        });
      }
    };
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
      text: `All ${scenes.length} scenes synced to your ${formatTime(audioDuration)} voiceover!`,
    });
  };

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
      text: hasCloudflareKey
        ? "Cloudflare Workers AI connected! Click 'Generate Scenes' for 1-click AI direction."
        : "Cloudflare Key cleared. Built-in Instant Auto-Director is active.",
    });
  };

  const handleGenerateScenes = async () => {
    if (!script.trim()) {
      setStatusBanner({ type: "error", text: "Please enter a script first." });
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
          setStatusBanner({
            type: "ok",
            text: `Cloudflare Workers AI generated ${data.scenes.length} animated scenes! Press Play to preview.`,
          });
          setIsGenerating(false);
          return;
        }
        // Fallback to built-in engine on CF API error
        const fallback = autoGenerateScenesFromScript(
          script,
          audioDuration > 0 ? audioDuration : undefined
        );
        setScenes(fallback);
        setSelectedSceneId(fallback[0].id);
        setStatusBanner({
          type: "error",
          text: `Cloudflare AI note: ${data.message || "Request failed"} — generated ${fallback.length} scenes using Instant Auto-Director instead.`,
        });
      } catch {
        const fallback = autoGenerateScenesFromScript(
          script,
          audioDuration > 0 ? audioDuration : undefined
        );
        setScenes(fallback);
        setSelectedSceneId(fallback[0].id);
        setStatusBanner({
          type: "ok",
          text: `Generated ${fallback.length} animated scenes via Instant Auto-Director!`,
        });
      } finally {
        setIsGenerating(false);
      }
      return;
    }

    // Zero-key Instant Auto-Director
    const generated = autoGenerateScenesFromScript(
      script,
      audioDuration > 0 ? audioDuration : undefined
    );
    setScenes(generated);
    setSelectedSceneId(generated[0].id);
    setStatusBanner({
      type: "ok",
      text: `Instant Auto-Director created ${generated.length} animated scenes! Press Play or connect your free Cloudflare Key for AI scripting.`,
    });
  };

  // === SCENE CRUD HELPERS ===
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
      subtitle: "কাস্টমাইজ করুন আপনার পছন্দমতো",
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

  const handleDeleteScene = () => {
    if (scenes.length <= 1) return;
    const idx = scenes.findIndex((s) => s.id === selectedScene.id);
    const next = scenes.filter((s) => s.id !== selectedScene.id);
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

  // === REAL-TIME BROWSER VIDEO EXPORT (Canvas + Optional Voiceover Audio) ===
  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isExporting || totalDuration <= 0) return;

    if (typeof MediaRecorder === "undefined") {
      setStatusBanner({
        type: "error",
        text: "Your browser does not support video recording export. Please use Chrome or Edge.",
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
      a.download = `ai-motion-video-${aspectRatio.replace(":", "x")}-${Date.now()}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 15000);

      setStatusBanner({
        type: "ok",
        text: `Video exported successfully (.${ext.toUpperCase()})! Ready for YouTube, Reels & Facebook.`,
      });
    } catch (err) {
      setStatusBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Export failed. Please try again.",
      });
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  return (
    <div
      className={
        embedded
          ? "text-slate-100"
          : "min-h-screen bg-[#0b1120] text-slate-100 flex flex-col selection:bg-rose-600 selection:text-white"
      }
    >
      {/* Hidden Audio Element for Live Preview Sync */}
      {audioUrl && <audio ref={audioRef} src={audioUrl} muted={isMuted} preload="auto" />}

      {/* Standalone Top Nav */}
      {!embedded && (
        <header className="border-b border-slate-800 bg-[#090e1a]/95 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition"
              >
                <ArrowLeft className="w-4 h-4 text-rose-500" />
                <span>Home</span>
              </Link>
              <span className="text-slate-700">/</span>
              <span className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                <Film className="w-4 h-4 text-rose-500" />
                AI Video Studio
              </span>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-500/30">
              100% Free • Unlimited
            </span>
          </div>
        </header>
      )}

      <div
        className={
          embedded
            ? "w-full space-y-6"
            : "flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6"
        }
      >
        {/* Studio Header & Quick Controls */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-800/90">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-rose-400 mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Chef Mizan • Video Making SaaS Agent (100% Free)
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white font-serif tracking-tight">
              Script & Voice to Animated Motion Graphics Studio
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1.5 max-w-2xl">
              বাংলা বা ইংরেজি স্ক্রিপ্ট ও ভয়েস দিন — ১০টি প্রিমিয়াম অ্যানিমেটেড SaaS টেমপ্লেট দিয়ে
              সরাসরি ব্রাউজারেই প্রফেশনাল মোশন গ্রাফিক্স ভিডিও বানিয়ে ফ্রি ডাউনলোড করুন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Aspect Ratio Selector */}
            <div className="inline-flex bg-slate-950 border border-slate-800 rounded-xl p-1">
              {(["16:9", "9:16", "1:1"] as AspectRatio[]).map((ar) => (
                <button
                  key={ar}
                  type="button"
                  onClick={() => setAspectRatio(ar)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    aspectRatio === ar
                      ? "bg-rose-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {ar}
                </button>
              ))}
            </div>

            {/* Cloudflare Free AI Key Setup Button */}
            <button
              type="button"
              onClick={() => setShowCfModal(true)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition ${
                hasCloudflareKey
                  ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60"
                  : "bg-slate-900 border-slate-700 text-slate-200 hover:border-rose-500 hover:text-white"
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{hasCloudflareKey ? "Cloudflare AI Connected" : "Cloudflare Free AI Key"}</span>
            </button>
          </div>
        </section>

        {/* Status Notification */}
        {statusBanner && (
          <div
            className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
              statusBanner.type === "ok"
                ? "bg-emerald-950/50 border-emerald-500/35 text-emerald-200"
                : "bg-rose-950/50 border-rose-500/35 text-rose-200"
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

        {/* MAIN 2-COLUMN WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: SCRIPT, VOICEOVER & THEME CONTROLS */}
          <div className="lg:col-span-5 bg-[#0f172a] border border-slate-800 rounded-3xl p-5 space-y-5 shadow-xl">
            {/* Script Box */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  1. Video Script (বাংলা / English)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setScript(SAMPLE_SCRIPTS.bn)}
                    className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-300 hover:text-white transition"
                  >
                    বাংলা স্যাম্পল
                  </button>
                  <button
                    type="button"
                    onClick={() => setScript(SAMPLE_SCRIPTS.en)}
                    className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-300 hover:text-white transition"
                  >
                    EN Sample
                  </button>
                </div>
              </div>
              <textarea
                rows={6}
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="প্রতি লাইনে একটি করে আইডিয়া বা পয়েন্ট লিখুন..."
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 leading-relaxed"
              />
            </div>

            {/* Voiceover Audio Upload */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  2. Voiceover Audio (Optional)
                </span>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-xs font-semibold text-slate-200 hover:text-white cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{audioName ? "Change Audio" : "Upload MP3/WAV"}</span>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {audioName ? (
                <div className="flex items-center justify-between gap-2 text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 rounded-xl px-3 py-2">
                  <span className="truncate">
                    {audioName} ({formatTime(audioDuration)})
                  </span>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={handleSyncToAudio}
                      className="px-2 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold"
                    >
                      Sync Scenes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAudioUrl("");
                        setAudioName("");
                        setAudioDuration(0);
                      }}
                      className="text-slate-400 hover:text-rose-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500">
                  ভয়েসওভার আপলোড করলে ভিডিওর সব সিন অডিওর সাথে সিঙ্ক হয়ে MP4/WebM-এ এক্সপোর্ট হবে।
                </p>
              )}
            </div>

            {/* Visual Theme Picker */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                3. Motion Visual Theme
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {STUDIO_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className={`p-2 rounded-xl border text-left transition flex items-center gap-2 ${
                      themeId === t.id
                        ? "border-rose-500 bg-slate-900"
                        : "border-slate-800 bg-slate-950 hover:border-slate-700"
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-md flex-shrink-0 border border-white/15"
                      style={{
                        background: `linear-gradient(135deg, ${t.bgStart} 45%, ${t.primary} 100%)`,
                      }}
                    />
                    <span className="text-[11px] font-semibold text-slate-200 truncate">
                      {t.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Custom Brand Tag */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Channel / Brand Watermark (Optional — Blank = No Watermark)
              </label>
              <input
                type="text"
                value={brandWatermark}
                onChange={(e) => setBrandWatermark(e.target.value)}
                placeholder="e.g. @YourChannel (Leave empty for 100% clean video)"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Primary Generate Button */}
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerateScenes}
              className="w-full py-3.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white rounded-2xl text-sm font-bold shadow-lg shadow-rose-950/50 transition flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Cloudflare AI Directing Scenes...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>
                    {hasCloudflareKey
                      ? "Generate All Scenes with Cloudflare AI"
                      : "Generate All Scenes (1-Click Free)"}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* RIGHT: LIVE HD CANVAS STAGE + EXPORT */}
          <div className="lg:col-span-7 bg-[#0f172a] border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <Film className="w-4 h-4 text-rose-500" />
                <span>Live HD Preview ({ASPECT_DIMENSIONS[aspectRatio].label})</span>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {formatTime(currentTime)} / {formatTime(totalDuration)}
              </span>
            </div>

            {/* Canvas Stage */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 flex items-center justify-center overflow-hidden">
              <canvas
                ref={canvasRef}
                width={dimensions.width}
                height={dimensions.height}
                className={`rounded-xl shadow-2xl bg-black ${
                  aspectRatio === "9:16"
                    ? "max-h-[460px] w-auto"
                    : aspectRatio === "1:1"
                      ? "max-h-[440px] w-auto"
                      : "w-full h-auto max-h-[430px]"
                }`}
              />
            </div>

            {/* Scrubber */}
            <input
              type="range"
              min={0}
              max={Math.max(0.1, totalDuration)}
              step={0.05}
              value={Math.min(currentTime, totalDuration)}
              onChange={(e) => handleScrub(parseFloat(e.target.value))}
              className="w-full accent-rose-600 cursor-pointer"
            />

            {/* Playback + Export Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlayback}
                  disabled={isExporting}
                  className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" /> Play Preview
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  disabled={isExporting}
                  title="Restart from 0:00"
                  className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white rounded-xl transition"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                {audioUrl && (
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    title={isMuted ? "Unmute Audio" : "Mute Audio"}
                    className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white rounded-xl transition"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={isExporting}
                onClick={handleExportVideo}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-70 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-lg shadow-emerald-950/40"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Rendering Video ({exportProgress}%)...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Export HD Video (Free)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* BOTTOM: INTERACTIVE TIMELINE + SCENE INSPECTOR */}
        <section className="bg-[#0f172a] border border-slate-800 rounded-3xl p-5 space-y-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-rose-500" />
              Scene Timeline ({scenes.length} Scenes • {formatTime(totalDuration)})
            </h2>
            <button
              type="button"
              onClick={handleAddScene}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-rose-600 border border-slate-700 hover:border-rose-600 text-xs font-bold text-slate-200 hover:text-white rounded-xl flex items-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Scene
            </button>
          </div>

          {/* Horizontal Timeline Track */}
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
            {sceneTimeline.map(({ scene, start }, idx) => {
              const isSelected = scene.id === selectedScene?.id;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => {
                    setSelectedSceneId(scene.id);
                    handleScrub(start + 0.65);
                  }}
                  className={`min-w-[210px] max-w-[230px] text-left p-3 rounded-2xl border transition flex-shrink-0 ${
                    isSelected
                      ? "bg-rose-950/40 border-rose-500 shadow-md"
                      : "bg-slate-950 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                    <span className="text-rose-400 uppercase">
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

          {/* Selected Scene Live Editor */}
          {selectedScene && (
            <div className="pt-4 border-t border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Edit Selected Scene
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleMoveScene(-1)}
                    title="Move Earlier"
                    className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg text-slate-300"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveScene(1)}
                    title="Move Later"
                    className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg text-slate-300"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDuplicateScene}
                    className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg text-[11px] font-semibold text-slate-300 flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Duplicate
                  </button>
                  <button
                    type="button"
                    disabled={scenes.length <= 1}
                    onClick={handleDeleteScene}
                    className="px-2.5 py-1.5 bg-rose-950/40 hover:bg-rose-600 disabled:opacity-40 border border-rose-900/50 rounded-lg text-[11px] font-semibold text-rose-300 hover:text-white flex items-center gap-1 transition"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Template Selector (10 Templates) */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                    Motion Template (10 Premium)
                  </label>
                  <select
                    value={selectedScene.template}
                    onChange={(e) =>
                      updateSelectedScene({ template: e.target.value as SceneTemplateType })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
                  >
                    {TEMPLATE_CATALOG.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.label} — {tpl.shortDesc}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Duration Slider */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                    Scene Duration: <span className="text-rose-400 font-mono">{selectedScene.duration}s</span>
                  </label>
                  <input
                    type="range"
                    min={1.5}
                    max={15}
                    step={0.5}
                    value={selectedScene.duration}
                    onChange={(e) => updateSelectedScene({ duration: parseFloat(e.target.value) })}
                    className="w-full accent-rose-600 cursor-pointer mt-2"
                  />
                </div>

                {/* Badge */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                    Top Badge Label
                  </label>
                  <input
                    type="text"
                    value={selectedScene.badge || ""}
                    onChange={(e) => updateSelectedScene({ badge: e.target.value })}
                    placeholder="e.g. PRO FEATURE"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                    Main Headline
                  </label>
                  <input
                    type="text"
                    value={selectedScene.headline}
                    onChange={(e) => updateSelectedScene({ headline: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                    Subtitle / Supporting Line
                  </label>
                  <input
                    type="text"
                    value={selectedScene.subtitle || ""}
                    onChange={(e) => updateSelectedScene({ subtitle: e.target.value })}
                    placeholder="Optional subtitle..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              {/* Template-specific extra fields */}
              {selectedScene.template === "stat-counter" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                      Big Metric Value (e.g. 10x, 99%, 50K+)
                    </label>
                    <input
                      type="text"
                      value={selectedScene.statValue || ""}
                      onChange={(e) => updateSelectedScene({ statValue: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white font-mono focus:outline-none focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                      Metric Caption
                    </label>
                    <input
                      type="text"
                      value={selectedScene.statLabel || ""}
                      onChange={(e) => updateSelectedScene({ statLabel: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              )}

              {(selectedScene.template === "feature-cards" ||
                selectedScene.template === "checklist" ||
                selectedScene.template === "timeline-steps" ||
                selectedScene.template === "comparison") && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                    {selectedScene.template === "comparison"
                      ? "Before (Line 1) vs After (Line 2)"
                      : "Cards / Steps / Checklist Items (One per line)"}
                  </label>
                  <textarea
                    rows={3}
                    value={(selectedScene.items || []).join("\n")}
                    onChange={(e) =>
                      updateSelectedScene({
                        items: e.target.value.split("\n"),
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              )}

              {selectedScene.template === "cta-outro" && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                    CTA Button Text / Channel URL
                  </label>
                  <input
                    type="text"
                    value={selectedScene.ctaText || ""}
                    onChange={(e) => updateSelectedScene({ ctaText: e.target.value })}
                    placeholder="e.g. Subscribe Now • chefmizan.cyou"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* CLOUDFLARE FREE AI KEY SETUP MODAL (BYOK) */}
      {showCfModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0f172a] border border-slate-700 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 my-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-rose-500" />
                  Cloudflare Free AI Key Setup
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Connect your own free Cloudflare Workers AI account (10,000 free AI neurons/day) for
                  1-click AI scene direction. Your key is stored only in your browser.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCfModal(false)}
                className="p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 space-y-2">
              <p className="font-bold text-white">কীভাবে ২ মিনিটে ফ্রি Cloudflare Key পাবেন:</p>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-400">
                <li>
                  নিচের বাটনে ক্লিক করে আপনার Gmail দিয়ে{" "}
                  <strong className="text-slate-200">Cloudflare</strong>-এ ফ্রি লগইন করুন।
                </li>
                <li>
                  <strong className="text-slate-200">Create Token → Workers AI</strong> টেমপ্লেট
                  সিলেক্ট করে Token তৈরি করুন ও কপি করুন।
                </li>
                <li>
                  Cloudflare ড্যাশবোর্ডের ডানপাশ (বা URL) থেকে আপনার{" "}
                  <strong className="text-slate-200">Account ID</strong> কপি করে নিচে বসান।
                </li>
              </ol>
              <a
                href="https://dash.cloudflare.com/profile/api-tokens"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 mt-2 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold transition"
              >
                <span>Open Cloudflare API Tokens</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <form onSubmit={handleSaveCloudflareKey} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                  Cloudflare Account ID
                </label>
                <input
                  type="text"
                  value={cfAccountId}
                  onChange={(e) => setCfAccountId(e.target.value)}
                  placeholder="32-character Account ID..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">
                  Cloudflare Workers AI API Token
                </label>
                <input
                  type="password"
                  value={cfApiToken}
                  onChange={(e) => setCfApiToken(e.target.value)}
                  placeholder="Paste your Workers AI API Token..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition"
                >
                  Save Key & Activate AI
                </button>
                {hasCloudflareKey && (
                  <button
                    type="button"
                    onClick={() => {
                      setCfAccountId("");
                      setCfApiToken("");
                      localStorage.removeItem(CF_ACCOUNT_STORAGE_KEY);
                      localStorage.removeItem(CF_TOKEN_STORAGE_KEY);
                    }}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                  >
                    Clear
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
