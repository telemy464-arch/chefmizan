"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  Download,
  Play,
  ExternalLink,
  CheckCircle2,
  X,
  HardDrive,
  Globe,
  Layers,
  Tag,
  Share2,
  Check,
  ShoppingBag,
  Wrench,
  Video,
} from "lucide-react";
import {
  DigitalTool,
  INITIAL_DIGITAL_TOOLS,
  TOOL_CATEGORIES,
  ToolCategory,
  loadMergedTools,
  incrementToolDownloadCount,
  normalizeDownloadUrl,
  parseTutorialVideo,
} from "@/data/tools";
import OnlineToolRunner, { getOnlineToolIcon } from "@/components/OnlineToolRunner";

export default function ToolsHubClient({ embedded = false }: { embedded?: boolean }) {
  const [tools, setTools] = useState<DigitalTool[]>(INITIAL_DIGITAL_TOOLS);
  const [searchQuery, setSearchQuery] = useState("");
  const [modeFilter, setModeFilter] = useState<"all" | "online" | "download">("all");
  const [pricingFilter, setPricingFilter] = useState<"all" | "free" | "paid">("all");
  const [selectedCategory, setSelectedCategory] = useState<"All" | ToolCategory>("All");

  const [activeOnlineTool, setActiveOnlineTool] = useState<DigitalTool | null>(null);
  const [activeDetailTool, setActiveDetailTool] = useState<DigitalTool | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setTools(loadMergedTools());
  }, []);

  const onlineToolsList = useMemo(
    () => tools.filter((t) => t.onlineToolKey),
    [tools]
  );

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tools.filter((tool) => {
      if (modeFilter === "online" && tool.mode !== "online" && tool.mode !== "both") return false;
      if (modeFilter === "download" && tool.mode !== "download" && tool.mode !== "both") return false;
      if (pricingFilter !== "all" && tool.pricing !== pricingFilter) return false;
      if (selectedCategory !== "All" && tool.category !== selectedCategory) return false;
      if (q) {
        const hay = `${tool.name} ${tool.tagline} ${tool.description} ${tool.category} ${tool.fileFormat || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tools, searchQuery, modeFilter, pricingFilter, selectedCategory]);

  const stats = useMemo(() => {
    const onlineCount = tools.filter((t) => t.mode === "online" || t.mode === "both").length;
    const downloadCount = tools.filter((t) => t.mode === "download" || t.mode === "both").length;
    return { total: tools.length, onlineCount, downloadCount };
  }, [tools]);

  const handleTrackAndOpenTool = (tool: DigitalTool) => {
    incrementToolDownloadCount(tool.id);
    setTools((prev) =>
      prev.map((t) => (t.id === tool.id ? { ...t, downloads: t.downloads + 1 } : t))
    );

    if (tool.onlineToolKey) {
      setActiveOnlineTool(tool);
    } else if (tool.externalUrl) {
      window.open(tool.externalUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleDownloadTool = async (tool: DigitalTool) => {
    incrementToolDownloadCount(tool.id);
    setTools((prev) =>
      prev.map((t) => (t.id === tool.id ? { ...t, downloads: t.downloads + 1 } : t))
    );

    if (tool.pricing === "paid" && tool.buyUrl) {
      window.open(tool.buyUrl, "_blank", "noopener,noreferrer");
      return;
    }

    if (!tool.downloadUrl) {
      alert("No download link is attached to this tool yet.");
      return;
    }
    const finalUrl = normalizeDownloadUrl(tool.downloadUrl);
    const fileName = tool.downloadFileName || `${tool.slug}.${(tool.fileFormat || "bin").toLowerCase()}`;

    // Convert base64 data: URLs into real Blob URLs so Chrome/Edge never hits the 2MB data-URL download error
    if (finalUrl.startsWith("data:")) {
      try {
        const res = await fetch(finalUrl);
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
      } catch {
        alert("Unable to prepare this embedded file for download. Please re-upload it using a Google Drive or cloud download link.");
      }
      return;
    }

    // Verify site-hosted relative paths exist before triggering download so Chrome does not show "Couldn't download - No file"
    if (finalUrl.startsWith("/")) {
      try {
        const check = await fetch(finalUrl, { method: "HEAD" });
        if (!check.ok) {
          alert(
            "This file is not hosted on the server yet. Please edit this tool in the Dashboard and paste a public Google Drive, Dropbox, GitHub Release, or MediaFire download link."
          );
          return;
        }
      } catch {
        // proceed to normal anchor download if HEAD is blocked
      }
      const a = document.createElement("a");
      a.href = finalUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    window.open(finalUrl, "_blank", "noopener,noreferrer");
  };

  const handleShareTool = async (tool: DigitalTool) => {
    const shareUrl = `${window.location.origin}/tools#${tool.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(tool.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors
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
      {/* Top Navigation (only on standalone /tools route) */}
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
                <Wrench className="w-4 h-4 text-rose-500" />
                Digital Tools Hub
              </span>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <div
        className={
          embedded
            ? "w-full"
            : "flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
        }
      >
        {/* Editorial Hero Header */}
        <section className="pb-8 border-b border-slate-800/90">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-rose-400 mb-2">
                Chef Mizan • Digital Utility Suite
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-white font-serif tracking-tight">
                Online & Downloadable Digital Tools
              </h1>
              <p className="text-sm sm:text-base text-slate-400 mt-3 leading-relaxed">
                Launch fast browser-based utilities with zero installation, or download curated
                templates, software packs, and creator kits directly to your device.
              </p>
            </div>

            {/* Compact Live Telemetry */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-2.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Online Apps
                </div>
                <div className="text-xl font-bold text-white font-mono">{stats.onlineCount}</div>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-2.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Downloads
                </div>
                <div className="text-xl font-bold text-white font-mono">
                  {stats.downloadCount}
                </div>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-2.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Total Tools
                </div>
                <div className="text-xl font-bold text-rose-400 font-mono">{stats.total}</div>
              </div>
            </div>
          </div>

          {/* Search & Mode Controls */}
          <div className="mt-8 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="tools-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools, formats (WebP, QR, PDF, CSV)..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Mode Filter */}
              <div className="inline-flex bg-slate-950 border border-slate-800 rounded-xl p-1">
                {[
                  { id: "all", label: "All Tools", icon: Layers },
                  { id: "online", label: "Online Apps", icon: Globe },
                  { id: "download", label: "Downloadable", icon: HardDrive },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = modeFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setModeFilter(item.id as "all" | "online" | "download")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                        active
                          ? "bg-rose-600 text-white shadow-sm"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Pricing Filter */}
              <select
                aria-label="Filter by pricing"
                value={pricingFilter}
                onChange={(e) => setPricingFilter(e.target.value as "all" | "free" | "paid")}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:border-rose-500"
              >
                <option value="all">All Pricing</option>
                <option value="free">Free Only</option>
                <option value="paid">Premium / Paid</option>
              </select>
            </div>
          </div>

          {/* Category Strip */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {TOOL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? "bg-slate-100 text-slate-950"
                    : "bg-slate-900/70 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Tools Grid */}
        <section className="py-8">
          {tools.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 text-rose-400 flex items-center justify-center mx-auto mb-3">
                <Wrench className="w-6 h-6" />
              </div>
              <p className="text-base font-bold text-white">No Digital Tools Published Yet</p>
              <p className="text-xs text-slate-400 mt-1.5 max-w-md mx-auto">
                New online utilities and downloadable digital tools will appear here soon. Check back shortly!
              </p>
            </div>
          ) : filteredTools.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center">
              <p className="text-base font-bold text-white">No tools matched your filters</p>
              <p className="text-xs text-slate-400 mt-1">
                Try clearing your search or switching category tabs.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setModeFilter("all");
                  setPricingFilter("all");
                  setSelectedCategory("All");
                }}
                className="mt-4 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTools.map((tool) => {
                const isOnline = tool.mode === "online" || tool.mode === "both";
                const isDownloadable = tool.mode === "download" || tool.mode === "both";

                return (
                  <article
                    key={tool.id}
                    id={tool.slug}
                    className="group bg-[#0f172a] border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden flex flex-col justify-between transition duration-200 shadow-lg"
                  >
                    <div>
                      {/* Thumbnail */}
                      <div className="relative aspect-[16/9] bg-slate-950 overflow-hidden">
                        <img
                          src={tool.thumbnail}
                          alt={tool.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/35 to-transparent" />

                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
                              tool.mode === "online"
                                ? "bg-sky-950/85 text-sky-300 border border-sky-500/30"
                                : tool.mode === "download"
                                  ? "bg-emerald-950/85 text-emerald-300 border border-emerald-500/30"
                                  : "bg-amber-950/85 text-amber-300 border border-amber-500/30"
                            }`}
                          >
                            {tool.mode === "online"
                              ? "Online App"
                              : tool.mode === "download"
                                ? "Downloadable"
                                : "Online + File"}
                          </span>
                          {tool.isCustom && (
                            <span className="px-2 py-1 rounded-lg text-[10px] font-bold bg-rose-600 text-white">
                              New Upload
                            </span>
                          )}
                        </div>

                        <div className="absolute top-3 right-3">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold backdrop-blur-md ${
                              tool.pricing === "paid"
                                ? "bg-amber-500 text-slate-950"
                                : "bg-slate-950/85 text-slate-100 border border-slate-700"
                            }`}
                          >
                            {tool.pricing === "paid" ? tool.priceLabel || "Paid" : "Free"}
                          </span>
                        </div>

                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-slate-300">
                          <span className="font-semibold text-rose-400">{tool.category}</span>
                          <span className="font-mono text-slate-300">
                            {tool.version} • {tool.fileFormat || "Tool"}
                          </span>
                        </div>
                      </div>

                      {/* Body */}
                      <div className="p-5">
                        <h2 className="text-lg font-bold text-white leading-snug group-hover:text-rose-400 transition">
                          {tool.name}
                        </h2>
                        <p className="text-xs text-slate-400 mt-2 leading-relaxed line-clamp-2">
                          {tool.tagline}
                        </p>

                        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                          <span>{tool.platform}</span>
                          <span className="font-mono text-slate-300">
                            {tool.downloads.toLocaleString()}{" "}
                            {tool.mode === "online" ? "uses" : "downloads"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="px-5 pb-5 flex items-center gap-2">
                      {isOnline && (
                        <button
                          type="button"
                          onClick={() => handleTrackAndOpenTool(tool)}
                          className="flex-1 py-2.5 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
                        >
                          {tool.onlineToolKey ? (
                            <>
                              <Play className="w-3.5 h-3.5 fill-current" /> Launch Tool
                            </>
                          ) : (
                            <>
                              <ExternalLink className="w-3.5 h-3.5" /> Open Online
                            </>
                          )}
                        </button>
                      )}

                      {isDownloadable && (
                        <button
                          type="button"
                          onClick={() => handleDownloadTool(tool)}
                          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                            tool.pricing === "paid"
                              ? "bg-amber-500 hover:bg-amber-400 text-slate-950"
                              : isOnline
                                ? "bg-slate-800 hover:bg-slate-700 text-white"
                                : "bg-rose-600 hover:bg-rose-700 text-white"
                          }`}
                        >
                          {tool.pricing === "paid" ? (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5" /> Get ({tool.priceLabel || "Paid"})
                            </>
                          ) : (
                            <>
                              <Download className="w-3.5 h-3.5" /> Download
                            </>
                          )}
                        </button>
                      )}

                      {tool.tutorialVideoUrl && (
                        <button
                          type="button"
                          onClick={() => setActiveDetailTool(tool)}
                          title="Watch How-To Video Tutorial"
                          className="px-3 py-2.5 bg-sky-950/70 hover:bg-sky-600 border border-sky-500/30 text-sky-300 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Tutorial</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveDetailTool(tool)}
                        className="px-3 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition"
                      >
                        Details
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* INTERACTIVE ONLINE TOOL WORKSPACE MODAL */}
      {activeOnlineTool && activeOnlineTool.onlineToolKey && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-[#0f172a] border border-slate-700 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4 bg-slate-950/60">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-rose-600/20 text-rose-400 border border-rose-500/30 flex items-center justify-center flex-shrink-0">
                  {getOnlineToolIcon(activeOnlineTool.onlineToolKey)}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold text-white truncate">
                    {activeOnlineTool.name}
                  </h2>
                  <p className="text-xs text-slate-400 truncate">{activeOnlineTool.tagline}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveOnlineTool(null)}
                aria-label="Close tool workspace"
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Tool Switcher Bar */}
            <div className="px-5 sm:px-6 py-2.5 border-b border-slate-800/80 bg-slate-950/30 flex items-center gap-2 overflow-x-auto scrollbar-none">
              {onlineToolsList.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveOnlineTool(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition ${
                    activeOnlineTool.id === t.id
                      ? "bg-rose-600 text-white"
                      : "bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {getOnlineToolIcon(t.onlineToolKey)}
                  <span>{t.name.split(" ")[0]} {t.name.split(" ")[1]}</span>
                </button>
              ))}
            </div>

            {/* Live Tool Body */}
            <div className="p-5 sm:p-6 overflow-y-auto">
              <OnlineToolRunner toolKey={activeOnlineTool.onlineToolKey} />
            </div>
          </div>
        </div>
      )}

      {/* TOOL DETAILS MODAL */}
      {activeDetailTool && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0f172a] border border-slate-700 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl my-auto">
            <div className="relative h-48 bg-slate-950">
              <img
                src={activeDetailTool.thumbnail}
                alt={activeDetailTool.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/50 to-transparent" />
              <button
                type="button"
                onClick={() => setActiveDetailTool(null)}
                aria-label="Close details"
                className="absolute top-4 right-4 p-2 rounded-xl bg-slate-950/80 hover:bg-slate-900 text-slate-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-6 right-6">
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                  {activeDetailTool.category} • {activeDetailTool.version}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-white font-serif mt-0.5">
                  {activeDetailTool.name}
                </h2>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-sm text-slate-300 leading-relaxed">
                {activeDetailTool.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] uppercase text-slate-500">Format</div>
                  <div className="text-xs font-bold text-white mt-0.5">
                    {activeDetailTool.fileFormat || "Digital Tool"}
                  </div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] uppercase text-slate-500">Size</div>
                  <div className="text-xs font-bold text-white mt-0.5">
                    {activeDetailTool.fileSize || "Instant"}
                  </div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] uppercase text-slate-500">Platform</div>
                  <div className="text-xs font-bold text-white mt-0.5 truncate">
                    {activeDetailTool.platform}
                  </div>
                </div>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="text-[10px] uppercase text-slate-500">Pricing</div>
                  <div className="text-xs font-bold text-emerald-400 mt-0.5 flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    {activeDetailTool.pricing === "paid"
                      ? activeDetailTool.priceLabel || "Paid"
                      : "Free"}
                  </div>
                </div>
              </div>

              {activeDetailTool.tutorialVideoUrl && (() => {
                const parsed = parseTutorialVideo(activeDetailTool.tutorialVideoUrl);
                if (!parsed) return null;
                return (
                  <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                        <Video className="w-4 h-4" />
                        How to Use — Video Tutorial
                      </h3>
                      <a
                        href={parsed.originalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-semibold text-sky-400 hover:text-white inline-flex items-center gap-1 transition"
                      >
                        <span>
                          Open on{" "}
                          {parsed.platform === "youtube"
                            ? "YouTube"
                            : parsed.platform === "facebook"
                              ? "Facebook"
                              : "Tutorial Page"}
                        </span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    {parsed.embedUrl ? (
                      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-slate-800">
                        <iframe
                          src={parsed.embedUrl}
                          title={`${activeDetailTool.name} Tutorial Video`}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <a
                        href={parsed.originalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2.5 px-4 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" /> Watch / Open Tutorial
                      </a>
                    )}
                  </div>
                );
              })()}

              {activeDetailTool.highlights.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                    Key Highlights
                  </h3>
                  <ul className="space-y-2">
                    {activeDetailTool.highlights.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-3">
                {(activeDetailTool.mode === "online" || activeDetailTool.mode === "both") && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = activeDetailTool;
                      setActiveDetailTool(null);
                      handleTrackAndOpenTool(target);
                    }}
                    className="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition"
                  >
                    <Play className="w-4 h-4 fill-current" /> Launch Online Tool
                  </button>
                )}

                {(activeDetailTool.mode === "download" || activeDetailTool.mode === "both") && (
                  <button
                    type="button"
                    onClick={() => handleDownloadTool(activeDetailTool)}
                    className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
                      activeDetailTool.pricing === "paid"
                        ? "bg-amber-500 hover:bg-amber-400 text-slate-950"
                        : "bg-rose-600 hover:bg-rose-700 text-white"
                    }`}
                  >
                    {activeDetailTool.pricing === "paid" ? (
                      <>
                        <ShoppingBag className="w-4 h-4" /> Get Tool ({activeDetailTool.priceLabel || "Paid"})
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" /> Download Now
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleShareTool(activeDetailTool)}
                  className="px-4 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  {copiedId === activeDetailTool.id ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" /> Link Copied
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" /> Share
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer (only on standalone /tools route) */}
      {!embedded && (
        <footer className="border-t border-slate-800 bg-[#080c16] py-8 text-xs text-slate-400">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p>© 2026 Chef Mizan • Digital Tools Hub (chefmizan.cyou/tools)</p>
            <div className="flex items-center gap-4">
              <Link href="/" className="hover:text-white transition">
                Home
              </Link>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
