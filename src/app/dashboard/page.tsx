"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  PlusCircle,
  CheckCircle2,
  Sparkles,
  Lock,
  KeyRound,
  Edit,
  Trash2,
  Wrench,
  Newspaper,
  UploadCloud,
  Copy,
  Check,
  ExternalLink,
  Info,
  Video,
} from "lucide-react";
import AdminProKeysPanel from "@/components/AdminProKeysPanel";
import {
  DigitalTool,
  ToolCategory,
  ToolMode,
  TOOLS_STORAGE_KEY,
  TOOL_CATEGORIES,
  formatBytes,
  normalizeDownloadUrl,
  parseTutorialVideo,
} from "@/data/tools";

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
  comments: unknown[];
  isLead?: boolean;
  isBreaking?: boolean;
}

const DEFAULT_TOOL_THUMBNAIL =
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80";

const UPLOAD_CATEGORIES = TOOL_CATEGORIES.filter((c) => c !== "All") as ToolCategory[];

export default function DashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [activeTab, setActiveTab] = useState<"stories" | "tools" | "pro-keys">("stories");

  // === STORIES STATE ===
  const [articles, setArticles] = useState<Article[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Border Anomalies");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [youtubeId, setYoutubeId] = useState("");
  const [isLead, setIsLead] = useState(false);
  const [isBreaking, setIsBreaking] = useState(false);
  const [success, setSuccess] = useState(false);

  // === DIGITAL TOOLS STATE ===
  const [customTools, setCustomTools] = useState<DigitalTool[]>([]);
  const [editingToolId, setEditingToolId] = useState<string | null>(null);
  const [toolName, setToolName] = useState("");
  const [toolTagline, setToolTagline] = useState("");
  const [toolDescription, setToolDescription] = useState("");
  const [toolCategory, setToolCategory] = useState<ToolCategory>("Software & Apps");
  const [toolMode, setToolMode] = useState<ToolMode>("download");
  const [toolVersion, setToolVersion] = useState("v1.0");
  const [toolFileFormat, setToolFileFormat] = useState("ZIP");
  const [toolFileSize, setToolFileSize] = useState("");
  const [toolPlatform, setToolPlatform] = useState("Windows / Mac / Mobile");
  const [toolDownloadUrl, setToolDownloadUrl] = useState("");
  const [toolDownloadFileName, setToolDownloadFileName] = useState("");
  const [toolExternalUrl, setToolExternalUrl] = useState("");
  const [toolTutorialVideoUrl, setToolTutorialVideoUrl] = useState("");
  const [toolPricing, setToolPricing] = useState<"free" | "paid">("free");
  const [toolPriceLabel, setToolPriceLabel] = useState("");
  const [toolBuyUrl, setToolBuyUrl] = useState("");
  const [toolThumbnail, setToolThumbnail] = useState("");
  const [toolHighlightsText, setToolHighlightsText] = useState("");
  const [fileUploadNotice, setFileUploadNotice] = useState("");
  const [toolSuccess, setToolSuccess] = useState("");
  const [copiedToolJsonId, setCopiedToolJsonId] = useState<string | null>(null);

  useEffect(() => {
    // Check URL ?tab=tools
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "tools") {
        setActiveTab("tools");
      }
    }
    loadArticles();
    loadCustomTools();
  }, []);

  const loadArticles = () => {
    const existing = localStorage.getItem("portal_articles");
    if (existing) {
      try {
        setArticles(JSON.parse(existing));
      } catch {
        // ignore invalid json
      }
    }
  };

  const loadCustomTools = () => {
    const existing = localStorage.getItem(TOOLS_STORAGE_KEY);
    if (existing) {
      try {
        setCustomTools(JSON.parse(existing));
      } catch {
        // ignore invalid json
      }
    }
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pinInput.trim();
    if (clean === "6492" || clean === "Mizanur@@@777") {
      setIsAuthenticated(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  // === STORY HANDLERS ===
  const handleEditClick = (article: Article) => {
    setEditingId(article.id);
    setTitle(article.title);
    setCategory(article.category);
    setSummary(article.summary);
    setContent(article.content);
    setImageUrl(article.image);
    setYoutubeId(article.youtubeId || "");
    setIsLead(!!article.isLead);
    setIsBreaking(!!article.isBreaking);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteClick = (id: string) => {
    if (confirm("Are you sure you want to delete this story?")) {
      const updated = articles.filter((a) => a.id !== id);
      setArticles(updated);
      localStorage.setItem("portal_articles", JSON.stringify(updated));
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setSummary("");
    setContent("");
    setImageUrl("");
    setYoutubeId("");
    setIsLead(false);
    setIsBreaking(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingId) {
      const updated = articles.map((a) => {
        if (a.id === editingId) {
          return {
            ...a,
            title,
            category,
            summary,
            content,
            image: imageUrl || a.image,
            youtubeId: youtubeId.trim() || undefined,
            isLead,
            isBreaking,
          };
        }
        return a;
      });
      setArticles(updated);
      localStorage.setItem("portal_articles", JSON.stringify(updated));
      setEditingId(null);
    } else {
      const newPost: Article = {
        id: "post-" + Date.now(),
        title,
        category,
        summary,
        content,
        image:
          imageUrl ||
          "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=800&q=80",
        youtubeId: youtubeId.trim() || undefined,
        publishedAt: "Just now",
        reads: 1,
        likes: 0,
        comments: [],
        isLead,
        isBreaking,
      };
      const updated = [newPost, ...articles];
      setArticles(updated);
      localStorage.setItem("portal_articles", JSON.stringify(updated));
    }

    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      handleCancelEdit();
      window.location.href = "/";
    }, 1200);
  };

  // === DIGITAL TOOL HANDLERS ===
  const resetToolForm = () => {
    setEditingToolId(null);
    setToolName("");
    setToolTagline("");
    setToolDescription("");
    setToolCategory("Software & Apps");
    setToolMode("download");
    setToolVersion("v1.0");
    setToolFileFormat("ZIP");
    setToolFileSize("");
    setToolPlatform("Windows / Mac / Mobile");
    setToolDownloadUrl("");
    setToolDownloadFileName("");
    setToolExternalUrl("");
    setToolTutorialVideoUrl("");
    setToolPricing("free");
    setToolPriceLabel("");
    setToolBuyUrl("");
    setToolThumbnail("");
    setToolHighlightsText("");
    setFileUploadNotice("");
  };

  const handleLocalFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.includes(".") ? file.name.split(".").pop()?.toUpperCase() || "FILE" : "FILE";
    setToolFileFormat(ext);
    setToolFileSize(formatBytes(file.size));
    setToolDownloadFileName(file.name);

    // Browser localStorage supports ~5MB total (base64 adds +33% overhead), so direct embedding is safe up to 2MB
    if (file.size <= 2 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        setToolDownloadUrl(reader.result as string);
        setFileUploadNotice(
          `Attached "${file.name}" (${formatBytes(file.size)}) for instant browser download!`
        );
      };
      reader.readAsDataURL(file);
    } else {
      setToolDownloadUrl("");
      setFileUploadNotice(
        `Warning: "${file.name}" is ${formatBytes(file.size)} (over 2 MB). Browser storage cannot hold large files directly — please upload it to Google Drive (set access to "Anyone with the link"), MediaFire, or GitHub Releases and paste the link in the box below!`
      );
    }
  };

  const handleToolSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toolName.trim()) return;

    const slug = toolName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const highlights = toolHighlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const normalizedDownload = toolDownloadUrl.startsWith("data:")
      ? toolDownloadUrl
      : normalizeDownloadUrl(toolDownloadUrl);

    const newTool: DigitalTool = {
      id: editingToolId || `custom-tool-${Date.now()}`,
      slug: slug || `tool-${Date.now()}`,
      name: toolName.trim(),
      tagline: toolTagline.trim() || toolDescription.trim().slice(0, 110),
      description: toolDescription.trim() || toolTagline.trim(),
      mode: toolMode,
      category: toolCategory,
      version: toolVersion.trim() || "v1.0",
      fileSize: toolFileSize.trim() || (toolMode === "online" ? "Online • Instant" : "Download"),
      fileFormat: toolFileFormat.trim() || (toolMode === "online" ? "Web App" : "ZIP"),
      platform: toolPlatform.trim() || "All Platforms",
      downloadUrl: normalizedDownload || undefined,
      downloadFileName: toolDownloadFileName.trim() || undefined,
      externalUrl: toolExternalUrl.trim() || undefined,
      tutorialVideoUrl: toolTutorialVideoUrl.trim() || undefined,
      pricing: toolPricing,
      priceLabel: toolPricing === "paid" ? toolPriceLabel.trim() || "Paid" : "Free",
      buyUrl: toolPricing === "paid" ? toolBuyUrl.trim() || undefined : undefined,
      thumbnail: toolThumbnail.trim() || DEFAULT_TOOL_THUMBNAIL,
      downloads: 1,
      publishedAt: "Just added",
      highlights:
        highlights.length > 0 ? highlights : ["Verified digital tool from Chef Mizan Hub"],
      isCustom: true,
    };

    try {
      const updated = editingToolId
        ? customTools.map((t) => (t.id === editingToolId ? { ...newTool, downloads: t.downloads } : t))
        : [newTool, ...customTools];

      localStorage.setItem(TOOLS_STORAGE_KEY, JSON.stringify(updated));
      setCustomTools(updated);
      setToolSuccess(
        editingToolId
          ? "Digital tool updated! Visit /tools to preview it."
          : "Digital tool uploaded! Visit /tools to test it live."
      );
      resetToolForm();
      setTimeout(() => setToolSuccess(""), 4000);
    } catch {
      alert(
        "Browser storage limit reached for embedded binary files. Please paste a Google Drive, Dropbox, GitHub Release, or MediaFire download link instead!"
      );
    }
  };

  const handleEditTool = (tool: DigitalTool) => {
    setEditingToolId(tool.id);
    setToolName(tool.name);
    setToolTagline(tool.tagline);
    setToolDescription(tool.description);
    setToolCategory(tool.category);
    setToolMode(tool.mode);
    setToolVersion(tool.version);
    setToolFileFormat(tool.fileFormat || "ZIP");
    setToolFileSize(tool.fileSize || "");
    setToolPlatform(tool.platform);
    setToolDownloadUrl(tool.downloadUrl || "");
    setToolDownloadFileName(tool.downloadFileName || "");
    setToolExternalUrl(tool.externalUrl || "");
    setToolTutorialVideoUrl(tool.tutorialVideoUrl || "");
    setToolPricing(tool.pricing);
    setToolPriceLabel(tool.priceLabel || "");
    setToolBuyUrl(tool.buyUrl || "");
    setToolThumbnail(tool.thumbnail);
    setToolHighlightsText(tool.highlights.join("\n"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteTool = (id: string) => {
    if (confirm("Delete this digital tool from your uploaded list?")) {
      const updated = customTools.filter((t) => t.id !== id);
      setCustomTools(updated);
      localStorage.setItem(TOOLS_STORAGE_KEY, JSON.stringify(updated));
    }
  };

  const handleCopyToolJson = async (tool: DigitalTool) => {
    const cleanForRepo = {
      ...tool,
      downloadUrl: tool.downloadUrl?.startsWith("data:")
        ? `/downloads/${tool.downloadFileName || tool.slug}`
        : tool.downloadUrl,
      isCustom: false,
    };
    await navigator.clipboard.writeText(JSON.stringify(cleanForRepo, null, 2));
    setCopiedToolJsonId(tool.id);
    setTimeout(() => setCopiedToolJsonId(null), 2000);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#070b14] text-slate-100 flex items-center justify-center p-4 selection:bg-rose-600">
        <div className="bg-[#0f172a] border border-slate-800 rounded-3xl max-w-sm w-full p-8 shadow-2xl text-center">
          <div className="w-16 h-16 rounded-2xl bg-rose-600/20 text-rose-500 flex items-center justify-center mx-auto mb-4 border border-rose-500/30">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white font-serif mb-1">Editor Gatekeeper</h2>
          <p className="text-xs text-slate-400 mb-6">
            Enter authorized security PIN to access the dispatch desk & digital tools uploader.
          </p>

          <form onSubmit={handleUnlock} className="space-y-4">
            <input
              type="password"
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-center text-white text-xl tracking-widest font-mono focus:outline-none focus:border-rose-500 transition shadow-inner"
            />

            {pinError && (
              <p className="text-xs text-rose-400 font-semibold bg-rose-950/40 border border-rose-900/50 py-2 rounded-xl">
                Access Denied. Incorrect Security Key.
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition shadow-lg shadow-rose-950 flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" /> Unlock Dashboard
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-center gap-4">
            <Link href="/" className="text-xs text-slate-500 hover:text-slate-300 transition">
              ← Frontpage
            </Link>
            <Link href="/tools" className="text-xs text-rose-400 hover:text-rose-300 transition">
              Digital Tools Hub →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100 py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-rose-400 hover:text-white transition text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" /> News Portal
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 text-sky-400 hover:text-white transition text-sm font-semibold"
            >
              <ExternalLink className="w-3.5 h-3.5" /> View /tools Live
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs bg-rose-600/20 text-rose-400 border border-rose-500/30 px-3 py-1 rounded-full font-bold">
              Chef Mizan Dispatch Desk
            </span>
            <button
              onClick={() => setIsAuthenticated(false)}
              className="text-xs text-slate-500 hover:text-rose-400 transition"
            >
              Lock
            </button>
          </div>
        </div>

        {/* Section Switcher Tabs */}
        <div className="flex gap-2 mb-8 bg-slate-950 border border-slate-800 p-1.5 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab("stories")}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition ${
              activeTab === "stories"
                ? "bg-rose-600 text-white shadow-md"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Newspaper className="w-4 h-4" />
            News & Stories ({articles.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("tools")}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition ${
              activeTab === "tools"
                ? "bg-rose-600 text-white shadow-md"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Wrench className="w-4 h-4" />
            Digital Tools Uploader ({customTools.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("pro-keys")}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition ${
              activeTab === "pro-keys"
                ? "bg-amber-400 text-slate-950 shadow-md"
                : "text-amber-300/80 hover:text-amber-200"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Pro Keys & Users (৳99)
          </button>
        </div>

        {/* ==================== TAB 1: STORIES ==================== */}
        {activeTab === "stories" && (
          <>
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl mb-12">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-white flex items-center gap-2 font-serif">
                    <PlusCircle className="w-6 h-6 text-rose-500" />
                    {editingId ? "Edit Existing Story" : "Create & Publish New Story"}
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">
                    {editingId
                      ? "Modify your headline, video ID, or story content and save."
                      : "Fill out details to publish a new investigation live on the frontpage."}
                  </p>
                </div>

                {editingId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {success && (
                <div className="mb-6 p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  {editingId ? "Story updated successfully!" : "Article published successfully!"}{" "}
                  Redirecting to frontpage...
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Headline / Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Trapped Inside France: The Curious Spanish Enclave of Llívia..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                    >
                      <option value="Border Anomalies">Border Anomalies</option>
                      <option value="Geopolitics">Geopolitics</option>
                      <option value="Global News">Global News</option>
                      <option value="Technology">Technology</option>
                      <option value="Historical Treaties">Historical Treaties</option>
                      <option value="Videos & Shorts">Videos & Shorts</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      YouTube Video ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={youtubeId}
                      onChange={(e) => setYoutubeId(e.target.value)}
                      placeholder="e.g. UpHUF-MFQFg or ebWgF6fctmA"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Cover Image URL
                  </label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Brief Summary
                  </label>
                  <textarea
                    rows={2}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="2-3 sentences teaser displayed on the frontpage grid..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Full Story / Investigation Text
                  </label>
                  <textarea
                    rows={6}
                    required
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write the full report, historical facts, and analysis here..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="flex flex-wrap gap-6 pt-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isLead}
                      onChange={(e) => setIsLead(e.target.checked)}
                      className="rounded border-slate-800 bg-slate-950 text-rose-600 focus:ring-rose-500"
                    />
                    Feature as Lead Banner Story
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isBreaking}
                      onChange={(e) => setIsBreaking(e.target.checked)}
                      className="rounded border-slate-800 bg-slate-950 text-rose-600 focus:ring-rose-500"
                    />
                    Display in Breaking Ticker Ribbon
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-rose-950 transition flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {editingId ? "Save & Update Story" : "Publish Story Instantly"}
                </button>
              </form>
            </div>

            {articles.length > 0 && (
              <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  Manage Published Stories ({articles.length})
                </h2>

                <div className="divide-y divide-slate-800/80">
                  {articles.map((article) => (
                    <div
                      key={article.id}
                      className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div className="flex gap-3 items-center">
                        <img
                          src={article.image}
                          alt={article.title}
                          className="w-16 h-16 rounded-xl object-cover bg-slate-950 border border-slate-800 flex-shrink-0"
                        />
                        <div>
                          <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                            {article.category}
                          </span>
                          <h4 className="text-sm font-bold text-white line-clamp-1">
                            {article.title}
                          </h4>
                          <span className="text-[11px] text-slate-500">{article.publishedAt}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          onClick={() => handleEditClick(article)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteClick(article.id)}
                          className="px-3 py-1.5 bg-rose-950/40 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-rose-900/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* ==================== TAB 2: DIGITAL TOOLS UPLOADER ==================== */}
        {activeTab === "tools" && (
          <>
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl mb-10">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-white flex items-center gap-2 font-serif">
                    <UploadCloud className="w-6 h-6 text-rose-500" />
                    {editingToolId ? "Edit Digital Tool" : "Upload New Digital Tool"}
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">
                    Add downloadable software, templates, PDFs, APKs, or online web apps to{" "}
                    <code className="text-rose-400">/tools</code>.
                  </p>
                </div>

                {editingToolId && (
                  <button
                    type="button"
                    onClick={resetToolForm}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {toolSuccess && (
                <div className="mb-6 p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-sm flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <span>{toolSuccess}</span>
                  </div>
                  <Link
                    href="/tools"
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex-shrink-0"
                  >
                    Open /tools →
                  </Link>
                </div>
              )}

              <form onSubmit={handleToolSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Tool Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={toolName}
                      onChange={(e) => setToolName(e.target.value)}
                      placeholder="e.g. Video Editing Preset Pack / PDF Toolkit"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Category
                    </label>
                    <select
                      value={toolCategory}
                      onChange={(e) => setToolCategory(e.target.value as ToolCategory)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                    >
                      {UPLOAD_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Short Tagline
                  </label>
                  <input
                    type="text"
                    required
                    value={toolTagline}
                    onChange={(e) => setToolTagline(e.target.value)}
                    placeholder="One crisp sentence explaining what this tool does..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Tool Type
                    </label>
                    <select
                      value={toolMode}
                      onChange={(e) => setToolMode(e.target.value as ToolMode)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                    >
                      <option value="download">Downloadable File</option>
                      <option value="online">Online Tool / Web Link</option>
                      <option value="both">Both (Online + Download)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Pricing
                    </label>
                    <select
                      value={toolPricing}
                      onChange={(e) => setToolPricing(e.target.value as "free" | "paid")}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                    >
                      <option value="free">Free</option>
                      <option value="paid">Paid / Premium</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Version
                    </label>
                    <input
                      type="text"
                      value={toolVersion}
                      onChange={(e) => setToolVersion(e.target.value)}
                      placeholder="v1.0"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                {toolPricing === "paid" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-amber-950/20 border border-amber-500/30 rounded-2xl p-4">
                    <div>
                      <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider mb-2">
                        Price Label
                      </label>
                      <input
                        type="text"
                        value={toolPriceLabel}
                        onChange={(e) => setToolPriceLabel(e.target.value)}
                        placeholder="e.g. ৳299 or $9"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider mb-2">
                        Checkout / WhatsApp Order Link
                      </label>
                      <input
                        type="url"
                        value={toolBuyUrl}
                        onChange={(e) => setToolBuyUrl(e.target.value)}
                        placeholder="https://wa.me/8801... or payment link"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                )}

                {/* Download File Attachment OR Cloud Link */}
                {(toolMode === "download" || toolMode === "both") && (
                  <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                        Attach File Directly OR Paste Download Link
                      </label>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-rose-400 hover:text-white cursor-pointer transition w-fit">
                        <UploadCloud className="w-3.5 h-3.5" />
                        Choose Local File
                        <input type="file" onChange={handleLocalFileAttach} className="hidden" />
                      </label>
                    </div>

                    {fileUploadNotice && (
                      <p
                        className={`text-xs rounded-xl p-2.5 border ${
                          fileUploadNotice.startsWith("Warning:")
                            ? "text-amber-300 bg-amber-950/40 border-amber-500/40"
                            : "text-emerald-300 bg-emerald-950/40 border-emerald-500/30"
                        }`}
                      >
                        {fileUploadNotice}
                      </p>
                    )}

                    <div>
                      <input
                        type="text"
                        value={toolDownloadUrl.startsWith("data:") ? `[Embedded File: ${toolDownloadFileName}]` : toolDownloadUrl}
                        onChange={(e) => {
                          setToolDownloadUrl(e.target.value);
                          setFileUploadNotice("");
                        }}
                        placeholder="Paste Google Drive, Dropbox, GitHub Release, MediaFire, or /downloads/file.zip"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                      {toolDownloadUrl.includes("drive.google.com") && (
                        <p className="text-[11px] text-sky-400 mt-1.5">
                          Google Drive link detected — automatically converted to a direct download link!
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={toolFileFormat}
                        onChange={(e) => setToolFileFormat(e.target.value)}
                        placeholder="Format (ZIP, PDF, APK, EXE)"
                        className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                      <input
                        type="text"
                        value={toolFileSize}
                        onChange={(e) => setToolFileSize(e.target.value)}
                        placeholder="File Size (e.g. 4.5 MB)"
                        className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                      <input
                        type="text"
                        value={toolPlatform}
                        onChange={(e) => setToolPlatform(e.target.value)}
                        placeholder="Platform (Windows / Android)"
                        className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>
                )}

                {(toolMode === "online" || toolMode === "both") && (
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Online Tool URL
                    </label>
                    <input
                      type="url"
                      value={toolExternalUrl}
                      onChange={(e) => setToolExternalUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5 text-rose-400" />
                    How-To Video / Tutorial Link (YouTube or Facebook — Optional)
                  </label>
                  <input
                    type="url"
                    value={toolTutorialVideoUrl}
                    onChange={(e) => setToolTutorialVideoUrl(e.target.value)}
                    placeholder="https://youtube.com/watch?v=... or https://facebook.com/.../videos/..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                  {toolTutorialVideoUrl.trim() && (() => {
                    const parsed = parseTutorialVideo(toolTutorialVideoUrl);
                    if (!parsed) return null;
                    if (parsed.platform === "youtube") {
                      return (
                        <p className="text-[11px] text-emerald-400 mt-1.5">
                          YouTube tutorial detected — an interactive video player will appear directly inside this tool!
                        </p>
                      );
                    }
                    if (parsed.platform === "facebook") {
                      return (
                        <p className="text-[11px] text-sky-400 mt-1.5">
                          Facebook video/reel detected — an embedded player + direct Watch button will appear for users!
                        </p>
                      );
                    }
                    return (
                      <p className="text-[11px] text-slate-400 mt-1.5">
                        External tutorial link detected — users will see a &quot;Watch Tutorial&quot; button.
                      </p>
                    );
                  })()}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Cover Image URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={toolThumbnail}
                    onChange={(e) => setToolThumbnail(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Full Description
                  </label>
                  <textarea
                    rows={3}
                    value={toolDescription}
                    onChange={(e) => setToolDescription(e.target.value)}
                    placeholder="Describe features, installation instructions, or how to use this tool..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Key Highlights (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={toolHighlightsText}
                    onChange={(e) => setToolHighlightsText(e.target.value)}
                    placeholder={"Fast 1-click setup\nWorks on Mobile & PC\nLifetime free updates"}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-rose-950 transition flex items-center justify-center gap-2"
                >
                  <UploadCloud className="w-4 h-4" />
                  {editingToolId ? "Save Digital Tool Changes" : "Publish Digital Tool to /tools"}
                </button>
              </form>

              <div className="mt-6 p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-400 flex items-start gap-3">
                <Info className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-200 font-semibold">Global Publishing Tip:</span> Tools
                  added here appear immediately on <code className="text-rose-400">/tools</code> in
                  this browser for instant preview. To make a new tool permanently visible to every
                  visitor worldwide, click <strong>Copy JSON</strong> below and add it to{" "}
                  <code className="text-slate-300">src/data/tools.ts</code> (or ask your AI coding
                  assistant to publish it & push to GitHub/Vercel).
                </div>
              </div>
            </div>

            {customTools.length > 0 && (
              <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8">
                <h2 className="text-lg font-bold text-white mb-4">
                  Your Uploaded Digital Tools ({customTools.length})
                </h2>

                <div className="divide-y divide-slate-800/80">
                  {customTools.map((tool) => (
                    <div
                      key={tool.id}
                      className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div className="flex gap-3 items-center">
                        <img
                          src={tool.thumbnail}
                          alt={tool.name}
                          className="w-16 h-16 rounded-xl object-cover bg-slate-950 border border-slate-800 flex-shrink-0"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                              {tool.category}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                              {tool.mode} • {tool.pricing === "paid" ? tool.priceLabel : "Free"}
                            </span>
                            {tool.tutorialVideoUrl && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-950/70 border border-sky-500/30 text-sky-300 font-semibold inline-flex items-center gap-1">
                                <Video className="w-2.5 h-2.5" /> Tutorial
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-bold text-white line-clamp-1 mt-0.5">
                            {tool.name}
                          </h4>
                          <span className="text-[11px] text-slate-500">
                            {tool.version} • {tool.fileFormat} • {tool.fileSize}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleCopyToolJson(tool)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                        >
                          {copiedToolJsonId === tool.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Copied JSON
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> Copy JSON
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditTool(tool)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTool(tool.id)}
                          className="px-3 py-1.5 bg-rose-950/40 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-rose-900/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* ==================== TAB 3: PRO KEYS & USERS ==================== */}
        {activeTab === "pro-keys" && <AdminProKeysPanel />}
      </div>
    </div>
  );
}
