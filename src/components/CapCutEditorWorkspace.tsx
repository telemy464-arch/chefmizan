"use client";

import React, { useState, useMemo } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  Copy,
  ChevronLeft,
  ChevronRight,
  Scissors,
  Shuffle,
  AudioWaveform,
  Volume2,
  VolumeX,
  Subtitles,
  Sparkles,
  Type,
  Palette,
  Image as ImageIcon,
  Search,
  Check,
  ArrowRight,
  Film,
  Layers,
  Crown,
  Lock,
} from "lucide-react";
import {
  StudioScene,
  SceneTemplateType,
  TextEffectType,
  VisualCharacterType,
  AspectRatio,
  STUDIO_THEMES,
  TEMPLATE_CATALOG,
  TEXT_EFFECT_CATALOG,
  ASPECT_DIMENSIONS,
  EMOJI_PRESETS,
  VISUAL_CHARACTERS,
  isTemplatePro,
  isTextEffectPro,
} from "@/data/studioTemplates";

function formatTime(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = Math.floor(s % 60);
  return `${mins}:${rem.toString().padStart(2, "0")}`;
}

export interface CapCutEditorWorkspaceProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  scenes: StudioScene[];
  sceneTimeline: { scene: StudioScene; start: number; end: number }[];
  selectedScene: StudioScene;
  selectedSceneIndex: number;
  setSelectedSceneId: (id: string) => void;
  totalDuration: number;
  currentTime: number;
  isPlaying: boolean;
  togglePlayback: () => void;
  handleRestart: () => void;
  handleScrub: (val: number) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (ar: AspectRatio) => void;
  themeId: string;
  setThemeId: (id: string) => void;
  showCaptions: boolean;
  setShowCaptions: React.Dispatch<React.SetStateAction<boolean>>;
  audioUrl: string;
  audioName: string;
  audioDuration: number;
  isMuted: boolean;
  setIsMuted: React.Dispatch<React.SetStateAction<boolean>>;
  handleAudioUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSyncToAudio: () => void;
  handleRandomizeAnimations: () => void;
  updateSelectedScene: (patch: Partial<StudioScene>) => void;
  updateSceneSubtitleText: (sceneId: string, newText: string) => void;
  updateSceneHeadlineById: (sceneId: string, newHeadline: string) => void;
  applyTextEffectToAll: (effect: TextEffectType) => void;
  customAvatarUrl: string;
  handleCustomAvatarUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  applyCharacterToAll: (char: VisualCharacterType) => void;
  handleAddSceneWithTemplate: (template?: SceneTemplateType) => void;
  handleSplitSelectedScene: () => void;
  handleDuplicateScene: () => void;
  handleDeleteScene: (id?: string) => void;
  handleMoveScene: (dir: -1 | 1) => void;
  handleSceneImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onGoToExport: () => void;
  isPro: boolean;
  onRequestProUpgrade: (reason: string) => void;
}

export default function CapCutEditorWorkspace({
  canvasRef,
  scenes,
  sceneTimeline,
  selectedScene,
  selectedSceneIndex,
  setSelectedSceneId,
  totalDuration,
  currentTime,
  isPlaying,
  togglePlayback,
  handleRestart,
  handleScrub,
  aspectRatio,
  setAspectRatio,
  themeId,
  setThemeId,
  showCaptions,
  setShowCaptions,
  audioUrl,
  audioName,
  audioDuration,
  isMuted,
  setIsMuted,
  handleAudioUpload,
  handleSyncToAudio,
  handleRandomizeAnimations,
  updateSelectedScene,
  updateSceneSubtitleText,
  updateSceneHeadlineById,
  applyTextEffectToAll,
  customAvatarUrl,
  handleCustomAvatarUpload,
  applyCharacterToAll,
  handleAddSceneWithTemplate,
  handleSplitSelectedScene,
  handleDuplicateScene,
  handleDeleteScene,
  handleMoveScene,
  handleSceneImageUpload,
  onGoToExport,
  isPro,
  onRequestProUpgrade,
}: CapCutEditorWorkspaceProps) {
  const [leftTab, setLeftTab] = useState<"effects" | "text" | "styles" | "media">("effects");
  const [effectSearch, setEffectSearch] = useState("");
  const [effectCategory, setEffectCategory] = useState<string>("All");
  const [editingSubSceneId, setEditingSubSceneId] = useState<string | null>(null);
  const [editingSubDraft, setEditingSubDraft] = useState<string>("");
  const [editingClipSceneId, setEditingClipSceneId] = useState<string | null>(null);
  const [editingClipDraft, setEditingClipDraft] = useState<string>("");
  const [monitorEditOpen, setMonitorEditOpen] = useState<boolean>(false);

  const dimensions = ASPECT_DIMENSIONS[aspectRatio];

  const filteredTemplates = useMemo(() => {
    const q = effectSearch.trim().toLowerCase();
    return TEMPLATE_CATALOG.filter((tpl) => {
      if (effectCategory !== "All" && tpl.category !== effectCategory) return false;
      if (q && !`${tpl.label} ${tpl.shortDesc} ${tpl.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [effectSearch, effectCategory]);

  // Ruler ticks every 2 seconds
  const rulerTicks = useMemo(() => {
    const maxSec = Math.max(10, Math.ceil(totalDuration));
    const step = maxSec > 40 ? 5 : 2;
    const ticks: number[] = [];
    for (let s = 0; s <= maxSec; s += step) ticks.push(s);
    return ticks;
  }, [totalDuration]);

  const playheadPercent = totalDuration > 0 ? Math.min(100, (currentTime / totalDuration) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* ==================== TOP 3-COLUMN CAPCUT WORKSPACE ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT PANEL: EFFECTS (19+ TEMPLATES) / TEXT (6 EFFECTS) / STYLES (8) / MEDIA */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-[#081914] border border-[#17352b] rounded-2xl p-3 flex flex-col max-h-[540px]">
          {/* Library Tabs */}
          <div className="grid grid-cols-4 gap-1 bg-[#05120e] p-1 rounded-xl border border-[#163329] mb-3">
            {[
              { id: "effects", label: "ইফেক্ট", icon: Sparkles },
              { id: "text", label: "টেক্সট", icon: Type },
              { id: "styles", label: "স্টাইল", icon: Palette },
              { id: "media", label: "মিডিয়া", icon: ImageIcon },
            ].map((t) => {
              const Icon = t.icon;
              const active = leftTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setLeftTab(t.id as "effects" | "text" | "styles" | "media")}
                  className={`py-2 px-1 rounded-lg text-[11px] font-bold flex flex-col items-center gap-1 transition ${
                    active
                      ? "bg-[#d4e82a] text-[#05140f]"
                      : "text-slate-400 hover:text-white hover:bg-[#0d241c]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: 19 PRO EFFECTS + 10 CORE TEMPLATES */}
          {leftTab === "effects" && (
            <div className="flex-1 flex flex-col min-h-0 space-y-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={effectSearch}
                  onChange={(e) => setEffectSearch(e.target.value)}
                  placeholder="Orbit, Chat, Zoom, Phone..."
                  className="w-full bg-[#05120e] border border-[#1c3b30] rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#d4e82a]"
                />
              </div>

              <div className="flex gap-1 overflow-x-auto pb-0.5 scrollbar-none">
                {["All", "Pro Effects", "Camera & Zoom", "Editorial & UI", "Core SaaS"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setEffectCategory(cat)}
                    className={`px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap transition ${
                      effectCategory === cat
                        ? "bg-white text-[#05140f]"
                        : "bg-[#05120e] text-slate-400 hover:text-white border border-[#18382d]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto grid grid-cols-2 gap-2 pr-0.5">
                {filteredTemplates.map((tpl) => {
                  const isActive = selectedScene?.template === tpl.id;
                  const locked = Boolean(tpl.isPro && !isPro);
                  return (
                    <div
                      key={tpl.id}
                      className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 transition ${
                        isActive
                          ? "bg-[#123025] border-[#d4e82a]"
                          : locked
                            ? "bg-[#05120e] border-amber-400/25 hover:border-amber-400/60"
                            : "bg-[#05120e] border-[#18382d] hover:border-[#2c5c4b]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (locked) {
                            onRequestProUpgrade(
                              `"${tpl.label}" একটি PRO ইফেক্ট। আনলক করতে Pro License Key দিন (৳৯৯/মাস)।`
                            );
                            return;
                          }
                          updateSelectedScene({ template: tpl.id });
                        }}
                        className="text-left space-y-1"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold text-white leading-tight line-clamp-1">
                            {tpl.label}
                          </span>
                          {locked ? (
                            <span className="inline-flex items-center gap-0.5 rounded bg-amber-400/20 px-1 py-0.5 text-[8px] font-black text-amber-300 flex-shrink-0">
                              <Lock className="w-2.5 h-2.5" /> PRO
                            </span>
                          ) : (
                            isActive && <Check className="w-3 h-3 text-[#d4e82a] flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-[9px] text-slate-400 line-clamp-2 leading-snug">
                          {tpl.shortDesc}
                        </p>
                      </button>

                      <div className="flex items-center justify-between pt-1 border-t border-[#143026]">
                        <span
                          className={`text-[9px] font-semibold ${
                            tpl.isPro ? "text-amber-300" : "text-emerald-400"
                          }`}
                        >
                          {tpl.isPro ? "★ PRO" : "ফ্রি"}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (locked) {
                              onRequestProUpgrade(
                                `"${tpl.label}" ক্লিপ যোগ করতে Pro License Key দিন (৳৯৯/মাস)।`
                              );
                              return;
                            }
                            handleAddSceneWithTemplate(tpl.id);
                          }}
                          title="টাইমলাইনে নতুন ক্লিপ হিসেবে যোগ করো"
                          className={`px-1.5 py-0.5 rounded text-[9px] font-black inline-flex items-center gap-0.5 transition ${
                            locked
                              ? "bg-amber-400/15 text-amber-300 hover:bg-amber-400 hover:text-[#05140f]"
                              : "bg-[#0f2920] hover:bg-[#d4e82a] text-[#d4e82a] hover:text-[#05140f]"
                          }`}
                        >
                          {locked ? <Crown className="w-2.5 h-2.5" /> : <Plus className="w-2.5 h-2.5" />}{" "}
                          ক্লিপ
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: 6 MANUAL TEXT ANIMATION EFFECTS */}
          {leftTab === "text" && (
            <div className="flex-1 overflow-y-auto space-y-2 pr-0.5">
              <p className="text-[11px] text-slate-400 px-0.5">
                যেকোনো ক্লিপে ম্যানুয়ালি টেক্সট অ্যানিমেশন বসাও (ফ্রি + PRO প্রিসেট):
              </p>
              {TEXT_EFFECT_CATALOG.map((fx) => {
                const isActive = (selectedScene?.textEffect || "none") === fx.id;
                const locked = Boolean(fx.isPro && !isPro);
                return (
                  <div
                    key={fx.id}
                    className={`rounded-xl border p-3 transition space-y-2 ${
                      isActive
                        ? "bg-[#123025] border-[#d4e82a]"
                        : locked
                          ? "bg-[#05120e] border-amber-400/25 hover:border-amber-400/60"
                          : "bg-[#05120e] border-[#18382d] hover:border-[#2c5c4b]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (locked) {
                          onRequestProUpgrade(
                            `"${fx.name}" একটি PRO টেক্সট ইফেক্ট। আনলক করতে Pro Key দিন।`
                          );
                          return;
                        }
                        updateSelectedScene({ textEffect: fx.id });
                      }}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">{fx.name}</span>
                        {locked ? (
                          <span className="inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 font-black">
                            <Lock className="w-2.5 h-2.5" /> PRO
                          </span>
                        ) : (
                          isActive && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#d4e82a] text-[#05140f] font-black">
                              চালু
                            </span>
                          )
                        )}
                      </div>
                      <div className="text-[10px] text-[#d4e82a] font-semibold mt-0.5">
                        {fx.bnLabel}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">{fx.desc}</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (locked) {
                          onRequestProUpgrade(
                            `"${fx.name}" সব ক্লিপে বসাতে Pro License Key দিন।`
                          );
                          return;
                        }
                        applyTextEffectToAll(fx.id);
                      }}
                      className="w-full py-1 rounded-lg bg-[#0d241c] hover:bg-[#173c30] border border-[#1f4438] text-[10px] font-bold text-slate-300 hover:text-white transition"
                    >
                      {locked ? "PRO আনলক করে ব্যবহার করো" : "সব ক্লিপে এই টেক্সট ইফেক্ট দাও"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: 8 VISUAL STYLES */}
          {leftTab === "styles" && (
            <div className="flex-1 overflow-y-auto grid grid-cols-2 gap-2 pr-0.5">
              {STUDIO_THEMES.map((t) => {
                const isSel = t.id === themeId;
                const locked = Boolean(t.isPro && !isPro);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      if (locked) {
                        onRequestProUpgrade(
                          `"${t.name}" একটি PRO ভিজ্যুয়াল থিম। আনলক করতে Pro License Key দিন।`
                        );
                        return;
                      }
                      setThemeId(t.id);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between gap-2 ${
                      isSel
                        ? "bg-[#123025] border-[#d4e82a]"
                        : locked
                          ? "bg-[#05120e] border-amber-400/25 hover:border-amber-400/60"
                          : "bg-[#05120e] border-[#18382d] hover:border-[#2c5c4b]"
                    }`}
                  >
                    <div
                      className="relative h-14 w-full rounded-lg border border-white/15 flex items-center justify-center text-xs font-black"
                      style={{
                        background: `linear-gradient(135deg, ${t.bgStart}, ${t.bgEnd})`,
                        color: t.primary,
                      }}
                    >
                      {t.previewStat || "Aa"}
                      {locked && (
                        <span className="absolute top-1 right-1 inline-flex items-center gap-0.5 rounded bg-amber-400 px-1 py-0.5 text-[8px] font-black text-[#05140f]">
                          <Lock className="w-2 h-2" /> PRO
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-bold text-white truncate">{t.name}</div>
                  </button>
                );
              })}
            </div>
          )}

          {/* TAB 4: MEDIA (B-ROLL IMAGE & VOICEOVER) */}
          {leftTab === "media" && (
            <div className="flex-1 overflow-y-auto space-y-3 pr-0.5">
              <div className="bg-[#05120e] border border-[#1c3b30] rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-white">
                  <span>ক্লিপ #{selectedSceneIndex + 1}-এ ছবি / B-Roll</span>
                  {selectedScene?.imageUrl && (
                    <button
                      type="button"
                      onClick={() => updateSelectedScene({ imageUrl: undefined })}
                      className="text-rose-400 text-[10px] hover:underline"
                    >
                      সরাও
                    </button>
                  )}
                </div>
                <label className="block border border-dashed border-[#244c3f] hover:border-[#d4e82a] rounded-xl p-4 text-center cursor-pointer transition">
                  <ImageIcon className="w-5 h-5 text-[#d4e82a] mx-auto mb-1" />
                  <span className="text-xs font-bold text-white block">ছবি আপলোড করো</span>
                  <span className="text-[10px] text-slate-400">JPG / PNG / WebP</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSceneImageUpload}
                    className="hidden"
                  />
                </label>
                {selectedScene?.imageUrl && (
                  <label className="flex items-center justify-between text-[11px] text-slate-300 cursor-pointer">
                    <span>মূল অ্যানিমেশন দেখাও</span>
                    <input
                      type="checkbox"
                      checked={selectedScene.showMainAnimation !== false}
                      onChange={(e) =>
                        updateSelectedScene({ showMainAnimation: e.target.checked })
                      }
                      className="accent-[#d4e82a] w-4 h-4"
                    />
                  </label>
                )}
              </div>

              <div className="bg-[#05120e] border border-[#1c3b30] rounded-xl p-3 space-y-2">
                <div className="text-xs font-bold text-white">অডিও / ভয়েসওভার ট্র্যাক</div>
                <p className="text-[10px] text-slate-400 truncate">
                  {audioName ? `${audioName} (${formatTime(audioDuration)})` : "কোনো অডিও যুক্ত নেই"}
                </p>
                <label className="block py-2 rounded-lg bg-[#0f2920] hover:bg-[#d4e82a] text-[#d4e82a] hover:text-[#05140f] text-center text-xs font-bold cursor-pointer transition">
                  {audioUrl ? "নতুন অডিও বদলাও" : "+ অডিও আপলোড করো"}
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}
        </aside>

        {/* CENTER PANEL: LIVE HD VIDEO MONITOR */}
        <section className="lg:col-span-5 xl:col-span-6 bg-[#081914] border border-[#17352b] rounded-2xl p-3.5 flex flex-col justify-between gap-3">
          {/* Monitor Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Film className="w-4 h-4 text-[#d4e82a]" />
              <span>CapCut-Style Live Monitor</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#0f2920] text-[#d4e82a] font-mono">
                {dimensions.width}×{dimensions.height}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {(["9:16", "16:9", "1:1"] as AspectRatio[]).map((ar) => (
                <button
                  key={ar}
                  type="button"
                  onClick={() => setAspectRatio(ar)}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold transition ${
                    aspectRatio === ar
                      ? "bg-[#d4e82a] text-[#05140f]"
                      : "bg-[#05120e] text-slate-400 hover:text-white border border-[#18382d]"
                  }`}
                >
                  {ar}
                </button>
              ))}
            </div>
          </div>

          {/* Cinema Canvas Viewport (Double-click to edit text & subtitle inline like CapCut!) */}
          <div className="flex-1 bg-[#030a08] border border-[#143026] rounded-xl p-2 flex items-center justify-center relative min-h-[340px]">
            <canvas
              ref={canvasRef}
              width={dimensions.width}
              height={dimensions.height}
              onClick={togglePlayback}
              onDoubleClick={(e) => {
                e.stopPropagation();
                if (isPlaying) togglePlayback();
                setMonitorEditOpen(true);
              }}
              title="সিঙ্গেল ক্লিক = প্লে/পজ • ডাবল-ক্লিক = টেক্সট ও সাবটাইটেল এডিট"
              className={`rounded-xl shadow-2xl bg-black cursor-pointer ${
                aspectRatio === "9:16"
                  ? "max-h-[410px] w-auto"
                  : aspectRatio === "1:1"
                    ? "max-h-[390px] w-auto"
                    : "w-full h-auto max-h-[390px]"
              }`}
            />
            {!isPlaying && !monitorEditOpen && (
              <button
                type="button"
                onClick={togglePlayback}
                aria-label="Play preview"
                className="absolute w-12 h-12 rounded-full bg-white/90 hover:bg-[#d4e82a] text-[#05140f] flex items-center justify-center shadow-2xl transition hover:scale-105"
              >
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </button>
            )}

            {/* Quick CapCut-style Double-Click Inline Editor Overlay */}
            {monitorEditOpen && selectedScene && (
              <div className="absolute inset-x-3 bottom-3 bg-[#071812]/95 backdrop-blur-md border border-[#d4e82a]/70 rounded-xl p-3 space-y-2 shadow-2xl z-20">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-[#d4e82a]">
                    ✏️ ক্লিপ #{selectedSceneIndex + 1} ইনলাইন এডিট (CapCut মোড)
                  </span>
                  <button
                    type="button"
                    onClick={() => setMonitorEditOpen(false)}
                    className="px-2 py-0.5 rounded bg-[#d4e82a] text-[#05140f] text-[10px] font-black"
                  >
                    সেভ / বন্ধ
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-0.5">
                      স্ক্রিন হেডলাইন (Text Frame)
                    </label>
                    <input
                      type="text"
                      value={selectedScene.headline}
                      onChange={(e) => updateSelectedScene({ headline: e.target.value })}
                      className="w-full bg-[#040e0b] border border-[#1f4438] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#d4e82a]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-sky-300 mb-0.5">
                      নিচের সাবটাইটেল (Word-by-Word)
                    </label>
                    <input
                      type="text"
                      value={
                        selectedScene.spokenWords && selectedScene.spokenWords.length > 0
                          ? selectedScene.spokenWords.map((w) => w.word).join(" ")
                          : selectedScene.headline
                      }
                      onChange={(e) => updateSceneSubtitleText(selectedScene.id, e.target.value)}
                      className="w-full bg-[#040e0b] border border-sky-500/40 rounded-lg px-2.5 py-1.5 text-xs text-sky-100 focus:outline-none focus:border-sky-400"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Monitor Transport Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlayback}
                className="px-3.5 py-2 rounded-xl bg-[#d4e82a] hover:bg-[#e3f546] text-[#05140f] font-black text-xs inline-flex items-center gap-1.5 transition"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" /> পজ
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" /> প্লে
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                title="শুরু থেকে"
                className="p-2 rounded-xl bg-[#0d241c] hover:bg-[#16382c] border border-[#1f4438] text-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-mono text-slate-300 px-1">
                {formatTime(currentTime)} / {formatTime(totalDuration)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowCaptions((v) => !v)}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 transition ${
                  showCaptions
                    ? "bg-emerald-950/70 border-emerald-500/40 text-emerald-300"
                    : "bg-[#05120e] border-[#1c3b30] text-slate-400"
                }`}
              >
                <Subtitles className="w-3.5 h-3.5" />
                <span>ক্যাপশন</span>
              </button>

              {audioUrl && (
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className="p-2 rounded-lg bg-[#0d241c] border border-[#1f4438] text-slate-200"
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              )}

              <button
                type="button"
                onClick={onGoToExport}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140f] font-black text-xs inline-flex items-center gap-1.5 transition"
              >
                <span>রেন্ডার ও ডাউনলোড</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT PANEL: CLIP INSPECTOR */}
        <aside className="lg:col-span-3 bg-[#081914] border border-[#17352b] rounded-2xl p-3.5 flex flex-col justify-between gap-3 max-h-[540px]">
          <div className="flex items-center justify-between pb-2 border-b border-[#163329]">
            <span className="text-xs font-black text-white">
              ক্লিপ #{selectedSceneIndex + 1} প্রোপার্টিজ
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleMoveScene(-1)}
                title="বামে সরাও"
                className="p-1 rounded bg-[#0d241c] text-slate-300 hover:text-white"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMoveScene(1)}
                title="ডানে সরাও"
                className="p-1 rounded bg-[#0d241c] text-slate-300 hover:text-white"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleDuplicateScene}
                title="ডুপ্লিকেট"
                className="p-1 rounded bg-[#0d241c] text-slate-300 hover:text-white"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={scenes.length <= 1}
                onClick={() => handleDeleteScene()}
                title="ডিলিট"
                className="p-1 rounded bg-rose-950/60 text-rose-300 hover:bg-rose-600 hover:text-white disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {selectedScene && (
            <div className="flex-1 overflow-y-auto space-y-3 pr-0.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  শিরোনাম (Text Frame Headline)
                </label>
                <input
                  type="text"
                  value={selectedScene.headline}
                  onChange={(e) => updateSelectedScene({ headline: e.target.value })}
                  className="w-full bg-[#05120e] border border-[#1c3b30] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4e82a]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-sky-300 uppercase mb-1">
                  💬 নিচের সাবটাইটেল (Word-by-Word এডিট)
                </label>
                <textarea
                  rows={2}
                  value={
                    selectedScene.spokenWords && selectedScene.spokenWords.length > 0
                      ? selectedScene.spokenWords.map((w) => w.word).join(" ")
                      : selectedScene.headline
                  }
                  onChange={(e) => updateSceneSubtitleText(selectedScene.id, e.target.value)}
                  placeholder="ভুল বানান থাকলে এখানে অথবা টাইমলাইনে ডাবল-ক্লিক করে ঠিক করো..."
                  className="w-full bg-[#05120e] border border-sky-500/40 rounded-xl px-3 py-2 text-xs text-sky-100 focus:outline-none focus:border-sky-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  উপরের ব্যাজ (Badge / Tag)
                </label>
                <input
                  type="text"
                  value={selectedScene.badge || ""}
                  onChange={(e) => updateSelectedScene({ badge: e.target.value })}
                  className="w-full bg-[#05120e] border border-[#1c3b30] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4e82a]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  সাবটাইটেল / নিচের লাইন
                </label>
                <input
                  type="text"
                  value={selectedScene.subtitle || ""}
                  onChange={(e) => updateSelectedScene({ subtitle: e.target.value })}
                  className="w-full bg-[#05120e] border border-[#1c3b30] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4e82a]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  টেক্সট ইফেক্ট (৬টি ম্যানুয়াল প্রিসেট)
                </label>
                <select
                  value={selectedScene.textEffect || "none"}
                  onChange={(e) => {
                    const nextFx = e.target.value as TextEffectType;
                    if (!isPro && isTextEffectPro(nextFx)) {
                      onRequestProUpgrade(
                        "এটি একটি PRO টেক্সট ইফেক্ট। আনলক করতে Pro License Key দিন (৳৯৯/মাস)।"
                      );
                      return;
                    }
                    updateSelectedScene({ textEffect: nextFx });
                  }}
                  className="w-full bg-[#05120e] border border-[#1c3b30] rounded-xl px-2.5 py-2 text-xs text-[#d4e82a] font-bold focus:outline-none focus:border-[#d4e82a]"
                >
                  {TEXT_EFFECT_CATALOG.map((fx) => (
                    <option key={fx.id} value={fx.id}>
                      {fx.isPro && !isPro ? "🔒 [PRO] " : ""}
                      {fx.name} ({fx.bnLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  মোশন টেমপ্লেট (২৯টি অপশন)
                </label>
                <select
                  value={selectedScene.template}
                  onChange={(e) => {
                    const nextTpl = e.target.value as SceneTemplateType;
                    if (!isPro && isTemplatePro(nextTpl)) {
                      onRequestProUpgrade(
                        "এটি একটি PRO মোশন টেমপ্লেট। আনলক করতে Pro License Key দিন (৳৯৯/মাস)।"
                      );
                      return;
                    }
                    updateSelectedScene({ template: nextTpl });
                  }}
                  className="w-full bg-[#05120e] border border-[#1c3b30] rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#d4e82a]"
                >
                  {TEMPLATE_CATALOG.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.isPro && !isPro ? "🔒 [PRO] " : ""}
                      {tpl.label} — {tpl.category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Visual Character & Custom Photo Avatar Picker */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">
                    ভিজ্যুয়াল অ্যাভাটার / ক্যারেক্টার
                  </label>
                  <button
                    type="button"
                    onClick={() => applyCharacterToAll(selectedScene.character || "creator")}
                    className="text-[9px] font-bold text-[#d4e82a] hover:underline"
                  >
                    সব ক্লিপে বসাও
                  </button>
                </div>

                {/* Custom Photo Avatar Upload Box */}
                <label className="flex items-center gap-2.5 p-2 rounded-xl bg-[#05120e] border border-dashed border-[#2c5c4b] hover:border-[#d4e82a] cursor-pointer transition">
                  {customAvatarUrl ? (
                    // eslint-disable-next-line @next/next/next/no-img-element, @next/next/no-img-element
                    <img
                      src={customAvatarUrl}
                      alt="Custom Avatar"
                      className="w-8 h-8 rounded-full object-cover border border-[#d4e82a] flex-shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#0d241c] border border-[#1f4438] flex items-center justify-center text-sm flex-shrink-0">
                      📸
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-white truncate">
                      {customAvatarUrl ? "নিজের ছবি বদলাও (Custom Avatar)" : "নিজের ছবি দিয়ে Custom Avatar"}
                    </div>
                    <div className="text-[9px] text-slate-400">
                      যেকোনো ছবি দিলে অটো গোল অ্যাভাটার হবে
                    </div>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCustomAvatarUpload}
                    className="hidden"
                  />
                </label>

                <div className="grid grid-cols-3 gap-1.5">
                  {VISUAL_CHARACTERS.map((ch) => {
                    const active = (selectedScene.character || "creator") === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => updateSelectedScene({ character: ch.id })}
                        className={`px-2 py-1.5 rounded-lg border text-[10px] font-bold flex items-center justify-center gap-1 transition ${
                          active
                            ? "bg-[#123025] border-[#d4e82a] text-[#d4e82a]"
                            : "bg-[#05120e] border-[#1c3b30] text-slate-300 hover:border-[#2c5c4b]"
                        }`}
                      >
                        <span>{ch.icon}</span>
                        <span className="truncate">{ch.label.split(" ")[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Expressive Emoji Reaction Picker */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                  ইমোজি ব্যাজ (১ ক্লিকে বসাও)
                </label>
                <div className="grid grid-cols-8 gap-1">
                  {EMOJI_PRESETS.map((em) => {
                    const active = selectedScene.emoji === em;
                    return (
                      <button
                        key={em}
                        type="button"
                        onClick={() => updateSelectedScene({ emoji: em })}
                        className={`h-7 rounded-lg border text-sm flex items-center justify-center transition ${
                          active
                            ? "bg-[#123025] border-[#d4e82a] scale-105"
                            : "bg-[#05120e] border-[#1c3b30] hover:border-[#2c5c4b]"
                        }`}
                      >
                        {em}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  ক্লিপের সময়:{" "}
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

              {(selectedScene.template === "stat-counter" ||
                selectedScene.template === "growth-curve") && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    বড় সংখ্যা / মেট্রিক (যেমন ৯৫%, +10x)
                  </label>
                  <input
                    type="text"
                    value={selectedScene.statValue || ""}
                    onChange={(e) => updateSelectedScene({ statValue: e.target.value })}
                    className="w-full bg-[#05120e] border border-[#1c3b30] rounded-xl px-3 py-1.5 text-xs text-white font-mono"
                  />
                </div>
              )}

              {(selectedScene.template === "checklist-pop" ||
                selectedScene.template === "checklist" ||
                selectedScene.template === "feature-cards" ||
                selectedScene.template === "timeline-steps" ||
                selectedScene.template === "chat-takeover" ||
                selectedScene.template === "comparison") && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    পয়েন্ট / চ্যাট লাইন (প্রতি লাইনে একটি)
                  </label>
                  <textarea
                    rows={3}
                    value={(selectedScene.items || []).join("\n")}
                    onChange={(e) =>
                      updateSelectedScene({ items: e.target.value.split("\n") })
                    }
                    className="w-full bg-[#05120e] border border-[#1c3b30] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#d4e82a]"
                  />
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* ==================== BOTTOM FULL-WIDTH CAPCUT MULTI-TRACK TIMELINE ==================== */}
      <section className="bg-[#081914] border border-[#17352b] rounded-2xl p-3.5 space-y-3 shadow-2xl">
        {/* Timeline Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#163329]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black text-white inline-flex items-center gap-1.5 mr-1">
              <Layers className="w-4 h-4 text-[#d4e82a]" />
              মাল্টি-ট্র্যাক টাইমলাইন
            </span>

            <button
              type="button"
              onClick={handleSplitSelectedScene}
              className="px-2.5 py-1.5 rounded-lg bg-[#0d241c] hover:bg-[#173c30] border border-[#1f4438] text-[11px] font-bold text-slate-200 inline-flex items-center gap-1 transition"
            >
              <Scissors className="w-3.5 h-3.5 text-[#d4e82a]" />
              <span>স্প্লিট ক্লিপ</span>
            </button>

            <button
              type="button"
              onClick={() => handleAddSceneWithTemplate()}
              className="px-2.5 py-1.5 rounded-lg bg-[#0d241c] hover:bg-[#d4e82a] border border-[#1f4438] text-[11px] font-bold text-slate-200 hover:text-[#05140f] inline-flex items-center gap-1 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>নতুন ক্লিপ</span>
            </button>

            <button
              type="button"
              onClick={handleRandomizeAnimations}
              className="px-2.5 py-1.5 rounded-lg bg-[#0d241c] hover:bg-[#173c30] border border-[#1f4438] text-[11px] font-bold text-slate-200 inline-flex items-center gap-1 transition"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#d4e82a]" />
              <span>র‍্যান্ডমাইজ</span>
            </button>

            <button
              type="button"
              onClick={handleSyncToAudio}
              className="px-2.5 py-1.5 rounded-lg bg-[#0d241c] hover:bg-[#173c30] border border-[#1f4438] text-[11px] font-bold text-slate-200 inline-flex items-center gap-1 transition"
            >
              <AudioWaveform className="w-3.5 h-3.5 text-emerald-400" />
              <span>ভয়েস সিঙ্ক</span>
            </button>
          </div>

          <span className="text-[11px] font-mono text-slate-400">
            মোট {scenes.length} ক্লিপ • {formatTime(totalDuration)}
          </span>
        </div>

        {/* Multi-Track Scrubber & Tracks Grid */}
        <div className="space-y-2 relative">
          {/* Interactive Time Ruler */}
          <div className="flex items-center gap-2">
            <div className="w-24 flex-shrink-0 text-[10px] font-mono text-slate-500">
              TIMECODE
            </div>
            <div className="flex-1 relative">
              <div className="flex justify-between text-[10px] font-mono text-slate-500 px-1 mb-1">
                {rulerTicks.map((t) => (
                  <span key={t}>{formatTime(t)}</span>
                ))}
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0.1, totalDuration)}
                step={0.05}
                value={Math.min(currentTime, totalDuration)}
                onChange={(e) => handleScrub(parseFloat(e.target.value))}
                className="w-full accent-[#d4e82a] cursor-pointer h-1.5"
              />
            </div>
          </div>

          {/* Track Container with Live Vertical Playhead Line */}
          <div className="space-y-1.5 relative">
            {/* TRACK 1: VIDEO / SCENE CLIPS (Double-click to edit headline inline) */}
            <div className="flex items-center gap-2">
              <div className="w-24 flex-shrink-0 text-[10px] font-bold text-slate-300 bg-[#05120e] border border-[#163329] rounded-lg px-2 py-2.5 truncate">
                🎬 ভিডিও ({scenes.length})
              </div>
              <div className="flex-1 flex gap-1 bg-[#040d0a] border border-[#143026] rounded-xl p-1 overflow-x-auto relative min-h-[54px]">
                {sceneTimeline.map(({ scene, start }, idx) => {
                  const pct = totalDuration > 0 ? Math.max(8, (scene.duration / totalDuration) * 100) : 25;
                  const isSel = scene.id === selectedScene?.id;
                  const isEditingThis = editingClipSceneId === scene.id;
                  const tplMeta = TEMPLATE_CATALOG.find((t) => t.id === scene.template);
                  return (
                    <div
                      key={scene.id}
                      style={{ flexBasis: `${pct}%`, minWidth: "104px" }}
                      onClick={() => {
                        setSelectedSceneId(scene.id);
                        handleScrub(start + 0.45);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        setSelectedSceneId(scene.id);
                        setEditingClipSceneId(scene.id);
                        setEditingClipDraft(scene.headline);
                      }}
                      title="ডাবল-ক্লিক করে হেডলাইন এডিট করো"
                      className={`text-left px-2.5 py-1.5 rounded-lg border transition overflow-hidden cursor-pointer ${
                        isSel
                          ? "bg-[#194032] border-[#d4e82a] shadow-[0_0_0_1px_#d4e82a]"
                          : "bg-[#0d241c] border-[#1f4438] hover:border-[#346958]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[9px] font-bold">
                        <span className="text-[#d4e82a] truncate">
                          #{idx + 1} {tplMeta?.label || scene.template}
                        </span>
                        <span className="font-mono text-slate-400">{scene.duration}s</span>
                      </div>
                      {isEditingThis ? (
                        <input
                          type="text"
                          autoFocus
                          value={editingClipDraft}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => setEditingClipDraft(e.target.value)}
                          onBlur={() => {
                            if (editingClipDraft.trim()) {
                              updateSceneHeadlineById(scene.id, editingClipDraft.trim());
                            }
                            setEditingClipSceneId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              if (editingClipDraft.trim()) {
                                updateSceneHeadlineById(scene.id, editingClipDraft.trim());
                              }
                              setEditingClipSceneId(null);
                            } else if (e.key === "Escape") {
                              setEditingClipSceneId(null);
                            }
                          }}
                          className="w-full mt-0.5 bg-[#040d0a] border border-[#d4e82a] rounded px-1.5 py-0.5 text-[10px] font-bold text-white focus:outline-none"
                        />
                      ) : (
                        <div className="text-[10px] font-semibold text-white truncate mt-0.5">
                          {scene.headline}
                        </div>
                      )}
                    </div>
                  );
                })}
                {/* Playhead Needle */}
                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#d4e82a] shadow-[0_0_8px_#d4e82a] z-10"
                  style={{ left: `${playheadPercent}%` }}
                />
              </div>
            </div>

            {/* TRACK 2: TEXT EFFECTS TRACK */}
            <div className="flex items-center gap-2">
              <div className="w-24 flex-shrink-0 text-[10px] font-bold text-amber-300 bg-[#05120e] border border-[#163329] rounded-lg px-2 py-2 truncate">
                ✨ টেক্সট FX
              </div>
              <div className="flex-1 flex gap-1 bg-[#040d0a] border border-[#143026] rounded-xl p-1 overflow-x-auto relative">
                {sceneTimeline.map(({ scene, start }) => {
                  const pct = totalDuration > 0 ? Math.max(8, (scene.duration / totalDuration) * 100) : 25;
                  const fxObj = TEXT_EFFECT_CATALOG.find(
                    (f) => f.id === (scene.textEffect || "none")
                  );
                  return (
                    <button
                      key={`fx-${scene.id}`}
                      type="button"
                      style={{ flexBasis: `${pct}%`, minWidth: "104px" }}
                      onClick={() => {
                        setSelectedSceneId(scene.id);
                        setLeftTab("text");
                        handleScrub(start + 0.45);
                      }}
                      className={`px-2 py-1 rounded-md text-[10px] font-bold truncate border text-left transition ${
                        scene.textEffect && scene.textEffect !== "none"
                          ? "bg-amber-950/50 border-amber-500/40 text-amber-200"
                          : "bg-[#081914] border-[#163329] text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      {fxObj?.name || "Default"}
                    </button>
                  );
                })}
                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#d4e82a]/80 z-10"
                  style={{ left: `${playheadPercent}%` }}
                />
              </div>
            </div>

            {/* TRACK 3: CAPTIONS / SUBTITLES TRACK (Double-click ANY clip to edit subtitle text!) */}
            <div className="flex items-center gap-2">
              <div className="w-24 flex-shrink-0 text-[10px] font-bold text-sky-300 bg-[#05120e] border border-[#163329] rounded-lg px-2 py-2 truncate">
                💬 সাবটাইটেল
              </div>
              <div
                className={`flex-1 flex gap-1 bg-[#040d0a] border border-[#143026] rounded-xl p-1 overflow-x-auto relative transition ${
                  showCaptions ? "opacity-100" : "opacity-35"
                }`}
              >
                {sceneTimeline.map(({ scene, start }) => {
                  const pct = totalDuration > 0 ? Math.max(8, (scene.duration / totalDuration) * 100) : 25;
                  const txt =
                    scene.spokenWords && scene.spokenWords.length > 0
                      ? scene.spokenWords.map((w) => w.word).join(" ")
                      : scene.headline;
                  const isEditingSub = editingSubSceneId === scene.id;
                  return (
                    <div
                      key={`cap-${scene.id}`}
                      style={{ flexBasis: `${pct}%`, minWidth: "104px" }}
                      onClick={() => {
                        setSelectedSceneId(scene.id);
                        handleScrub(start + 0.45);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        setSelectedSceneId(scene.id);
                        setEditingSubSceneId(scene.id);
                        setEditingSubDraft(txt);
                      }}
                      title="ডাবল-ক্লিক করে সাবটাইটেল এডিট করো (Enter = সেভ)"
                      className={`px-2 py-1 rounded-md border text-[10px] text-left cursor-text transition ${
                        isEditingSub
                          ? "bg-sky-900/70 border-[#d4e82a] text-white"
                          : "bg-sky-950/40 hover:bg-sky-950/70 border-sky-500/30 hover:border-sky-400/70 text-sky-200 truncate"
                      }`}
                    >
                      {isEditingSub ? (
                        <input
                          type="text"
                          autoFocus
                          value={editingSubDraft}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => setEditingSubDraft(e.target.value)}
                          onBlur={() => {
                            updateSceneSubtitleText(scene.id, editingSubDraft);
                            setEditingSubSceneId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              updateSceneSubtitleText(scene.id, editingSubDraft);
                              setEditingSubSceneId(null);
                            } else if (e.key === "Escape") {
                              setEditingSubSceneId(null);
                            }
                          }}
                          className="w-full bg-[#040d0a] border border-sky-400 rounded px-1.5 py-0.5 text-[10px] text-white focus:outline-none"
                        />
                      ) : (
                        txt
                      )}
                    </div>
                  );
                })}
                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#d4e82a]/80 z-10"
                  style={{ left: `${playheadPercent}%` }}
                />
              </div>
            </div>

            {/* TRACK 4: AUDIO / VOICEOVER WAVEFORM TRACK */}
            <div className="flex items-center gap-2">
              <div className="w-24 flex-shrink-0 text-[10px] font-bold text-emerald-300 bg-[#05120e] border border-[#163329] rounded-lg px-2 py-2 truncate">
                🔊 ভয়েস
              </div>
              <div className="flex-1 bg-[#040d0a] border border-[#143026] rounded-xl p-1 relative overflow-hidden">
                {audioUrl ? (
                  <div className="h-7 rounded-md bg-emerald-950/60 border border-emerald-500/40 px-3 flex items-center justify-between text-[10px] font-bold text-emerald-200">
                    <span className="truncate">{audioName}</span>
                    <span className="font-mono text-emerald-300">{formatTime(audioDuration)}</span>
                  </div>
                ) : (
                  <label className="h-7 rounded-md border border-dashed border-[#1f4438] hover:border-[#d4e82a] flex items-center justify-center text-[10px] text-slate-400 hover:text-[#d4e82a] cursor-pointer transition">
                    + এখানে ক্লিক করে ভয়েসওভার অডিও (MP3/WAV) যোগ করো
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioUpload}
                      className="hidden"
                    />
                  </label>
                )}
                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#d4e82a]/80 z-10"
                  style={{ left: `${playheadPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
