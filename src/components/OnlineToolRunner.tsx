"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import QRCode from "qrcode";
import {
  Download,
  Copy,
  Check,
  RefreshCw,
  Upload,
  Image as ImageIcon,
  Video,
  QrCode,
  FileText,
  KeyRound,
  Code2,
  Trash2,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import { OnlineToolKey, formatBytes } from "@/data/tools";

interface OnlineToolRunnerProps {
  toolKey: OnlineToolKey;
}

/* ============================================================================
   1. IMAGE COMPRESSOR & CONVERTER
   ============================================================================ */
function ImageCompressorTool() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string>("");
  const [outputUrl, setOutputUrl] = useState<string>("");
  const [outputSize, setOutputSize] = useState<number>(0);
  const [quality, setQuality] = useState<number>(80);
  const [maxWidth, setMaxWidth] = useState<number>(1920);
  const [format, setFormat] = useState<"image/webp" | "image/jpeg" | "image/png">("image/webp");
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const processImage = useCallback(
    (file: File, q: number, mw: number, fmt: "image/webp" | "image/jpeg" | "image/png") => {
      setIsProcessing(true);
      const reader = new FileReader();
      reader.onload = () => {
        const img = new window.Image();
        img.onload = () => {
          let targetW = img.naturalWidth;
          let targetH = img.naturalHeight;
          if (mw > 0 && targetW > mw) {
            const ratio = mw / targetW;
            targetW = Math.round(mw);
            targetH = Math.round(targetH * ratio);
          }

          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            setIsProcessing(false);
            return;
          }

          if (fmt === "image/jpeg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, targetW, targetH);
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                setIsProcessing(false);
                return;
              }
              setOutputUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return URL.createObjectURL(blob);
              });
              setOutputSize(blob.size);
              setDimensions({ w: targetW, h: targetH });
              setIsProcessing(false);
            },
            fmt,
            fmt === "image/png" ? undefined : q / 100
          );
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    setSourceFile(file);
    setSourceUrl(URL.createObjectURL(file));
    processImage(file, quality, maxWidth, format);
  };

  useEffect(() => {
    if (sourceFile) {
      processImage(sourceFile, quality, maxWidth, format);
    }
  }, [sourceFile, quality, maxWidth, format, processImage]);

  const savedPercent =
    sourceFile && outputSize > 0
      ? Math.round(((sourceFile.size - outputSize) / sourceFile.size) * 100)
      : 0;

  const extension = format === "image/webp" ? "webp" : format === "image/jpeg" ? "jpg" : "png";

  return (
    <div className="space-y-6">
      <label
        htmlFor="img-compressor-upload"
        className="flex flex-col items-center justify-center border-2 border-dashed border-slate-700 hover:border-rose-500/70 bg-slate-950/70 rounded-2xl p-8 text-center cursor-pointer transition"
      >
        <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center mb-3 text-rose-400">
          <Upload className="w-6 h-6" />
        </div>
        <p className="text-sm font-semibold text-white">
          {sourceFile ? sourceFile.name : "Click to select an image (JPG, PNG, WebP)"}
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Processed 100% locally in your browser — nothing leaves your device.
        </p>
        <input
          id="img-compressor-upload"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950/80 border border-slate-800 rounded-2xl p-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Output Format
          </label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as "image/webp" | "image/jpeg" | "image/png")}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
          >
            <option value="image/webp">WebP (Smallest Size)</option>
            <option value="image/jpeg">JPEG (Universal)</option>
            <option value="image/png">PNG (Lossless)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Quality: <span className="text-rose-400 font-mono">{quality}%</span>
          </label>
          <input
            type="range"
            min={15}
            max={100}
            value={quality}
            disabled={format === "image/png"}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-rose-600 cursor-pointer disabled:opacity-40"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Max Width (px)
          </label>
          <select
            value={maxWidth}
            onChange={(e) => setMaxWidth(Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
          >
            <option value={0}>Keep Original Width</option>
            <option value={1920}>1920 px (Full HD)</option>
            <option value={1280}>1280 px (YouTube / Web)</option>
            <option value={800}>800 px (Blog Card)</option>
          </select>
        </div>
      </div>

      {sourceFile && outputUrl && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Original</div>
              <div className="text-lg font-bold text-white font-mono mt-0.5">
                {formatBytes(sourceFile.size)}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Compressed</div>
              <div className="text-lg font-bold text-emerald-400 font-mono mt-0.5">
                {isProcessing ? "Working..." : formatBytes(outputSize)}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Savings</div>
              <div className="text-lg font-bold text-rose-400 font-mono mt-0.5">
                {savedPercent >= 0 ? `-${savedPercent}%` : `+${Math.abs(savedPercent)}%`}
              </div>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 p-3 flex flex-col items-center">
            <img
              src={outputUrl}
              alt="Compressed preview"
              className="max-h-72 w-auto rounded-xl object-contain"
            />
            {dimensions && (
              <p className="text-[11px] text-slate-400 mt-2 font-mono">
                Output Resolution: {dimensions.w} × {dimensions.h} px • {extension.toUpperCase()}
              </p>
            )}
          </div>

          <a
            href={outputUrl}
            download={`${sourceFile.name.replace(/\.[^.]+$/, "")}-compressed.${extension}`}
            className="w-full py-3.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition shadow-lg shadow-rose-950/40"
          >
            <Download className="w-4 h-4" /> Download Compressed .{extension.toUpperCase()}
          </a>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   2. YOUTUBE THUMBNAIL GRABBER
   ============================================================================ */
function extractYouTubeId(input: string): string | null {
  const clean = input.trim();
  if (!clean) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(clean)) return clean;

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const regex of patterns) {
    const match = clean.match(regex);
    if (match && match[1]) return match[1];
  }
  return null;
}

function YouTubeThumbnailTool() {
  const [urlInput, setUrlInput] = useState("https://www.youtube.com/watch?v=UpHUF-MFQFg");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const videoId = extractYouTubeId(urlInput);

  const variants = videoId
    ? [
        {
          key: "maxres",
          label: "MaxRes HD (1280×720)",
          url: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        },
        {
          key: "sd",
          label: "Standard Definition (640×480)",
          url: `https://img.youtube.com/vi/${videoId}/sddefault.jpg`,
        },
        {
          key: "hq",
          label: "High Quality (480×360)",
          url: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        },
      ]
    : [];

  const copyLink = async (key: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-2">
          Paste YouTube Video URL, Shorts Link, or Video ID
        </label>
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=... or youtube.com/shorts/..."
          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
        />
      </div>

      {!videoId ? (
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          Enter a valid YouTube URL or 11-character Video ID to extract thumbnails.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {variants.map((v) => (
            <div
              key={v.key}
              className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-video bg-slate-900 overflow-hidden">
                  <img src={v.url} alt={v.label} className="w-full h-full object-cover" />
                </div>
                <div className="p-3">
                  <div className="text-xs font-bold text-white">{v.label}</div>
                  <div className="text-[11px] text-slate-500 font-mono truncate mt-0.5">
                    ID: {videoId}
                  </div>
                </div>
              </div>
              <div className="p-3 pt-0 flex gap-2">
                <a
                  href={v.url}
                  target="_blank"
                  rel="noreferrer"
                  download={`yt-${videoId}-${v.key}.jpg`}
                  className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open / Save
                </a>
                <button
                  type="button"
                  onClick={() => copyLink(v.key, v.url)}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                >
                  {copiedKey === v.key ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. CUSTOM QR CODE STUDIO
   ============================================================================ */
function QrCodeGeneratorTool() {
  const [text, setText] = useState("https://chefmizan.cyou/tools");
  const [fgColor, setFgColor] = useState("#0f172a");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [size, setSize] = useState<number>(512);
  const [errorMsg, setErrorMsg] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const content = text.trim() || "https://chefmizan.cyou";
    QRCode.toCanvas(
      canvas,
      content,
      {
        width: size,
        margin: 2,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      },
      (err) => {
        if (err) {
          setErrorMsg("Unable to encode this input. Try shortening the text.");
        } else {
          setErrorMsg("");
        }
      }
    );
  }, [text, fgColor, bgColor, size]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `qr-code-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      <div className="md:col-span-7 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            URL, Text, Email, or WhatsApp Link
          </label>
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="https://chefmizan.cyou or any text..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              QR Color
            </label>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-full h-10 bg-slate-950 border border-slate-700 rounded-xl p-1 cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Background
            </label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-full h-10 bg-slate-950 border border-slate-700 rounded-xl p-1 cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Export Size
            </label>
            <select
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full h-10 bg-slate-950 border border-slate-700 rounded-xl px-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
            >
              <option value={256}>256 × 256 px</option>
              <option value={512}>512 × 512 px</option>
              <option value={1024}>1024 × 1024 px</option>
            </select>
          </div>
        </div>

        {errorMsg && (
          <p className="text-xs text-rose-400 bg-rose-950/40 border border-rose-900/50 rounded-xl p-3">
            {errorMsg}
          </p>
        )}

        <button
          type="button"
          onClick={handleDownloadPng}
          className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition"
        >
          <Download className="w-4 h-4" /> Download High-Res PNG
        </button>
      </div>

      <div className="md:col-span-5 flex flex-col items-center justify-center bg-slate-950 border border-slate-800 rounded-2xl p-6">
        <canvas
          ref={canvasRef}
          className="max-w-[220px] max-h-[220px] w-full h-auto rounded-xl shadow-lg"
        />
        <span className="text-[11px] text-slate-400 mt-3 font-mono">
          Live Scannable Preview ({size}px)
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
   4. WORD, SEO & CASE STUDIO
   ============================================================================ */
function WordCounterTool() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const chars = text.length;
  const charsNoSpace = text.replace(/\s/g, "").length;
  const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
  const paragraphs = trimmed ? trimmed.split(/\n+/).filter((p) => p.trim().length > 0).length : 0;
  const readMins = Math.max(words > 0 ? 1 : 0, Math.ceil(words / 225));
  const speakSecs = Math.round((words / 145) * 60);

  const toTitleCase = (str: string) =>
    str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase());

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
        {[
          { label: "Words", val: words },
          { label: "Characters", val: chars },
          { label: "No Spaces", val: charsNoSpace },
          { label: "Sentences", val: sentences },
          { label: "Paragraphs", val: paragraphs },
          {
            label: "Voiceover",
            val: speakSecs < 60 ? `${speakSecs}s` : `${Math.floor(speakSecs / 60)}m ${speakSecs % 60}s`,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-center"
          >
            <div className="text-[10px] uppercase tracking-wider text-slate-400">{stat.label}</div>
            <div className="text-base font-bold text-white font-mono mt-0.5">{stat.val}</div>
          </div>
        ))}
      </div>

      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste your YouTube script, article, or social caption here..."
        className="w-full bg-slate-950 border border-slate-700 rounded-2xl p-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setText(text.toUpperCase())}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded-lg font-semibold transition"
          >
            UPPERCASE
          </button>
          <button
            type="button"
            onClick={() => setText(text.toLowerCase())}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded-lg font-semibold transition"
          >
            lowercase
          </button>
          <button
            type="button"
            onClick={() => setText(toTitleCase(text))}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded-lg font-semibold transition"
          >
            Title Case
          </button>
          <button
            type="button"
            onClick={() => setText(text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim())}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded-lg font-semibold transition"
          >
            Clean Spaces
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400 mr-1">Read time: ~{readMins} min</span>
          <button
            type="button"
            onClick={handleCopy}
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={() => setText("")}
            className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white rounded-lg text-xs transition"
            title="Clear text"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   5. CRYPTOGRAPHIC PASSWORD & KEY GENERATOR
   ============================================================================ */
function generateSecurePassword(
  length: number,
  opts: { upper: boolean; lower: boolean; numbers: boolean; symbols: boolean }
): string {
  let charset = "";
  if (opts.upper) charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (opts.lower) charset += "abcdefghijklmnopqrstuvwxyz";
  if (opts.numbers) charset += "0123456789";
  if (opts.symbols) charset += "!@#$%^&*()-_=+[]{}?";
  if (!charset) charset = "abcdefghijklmnopqrstuvwxyz0123456789";

  const array = new Uint32Array(length);
  crypto.getRandomValues(array);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += charset[array[i] % charset.length];
  }
  return out;
}

function PasswordGeneratorTool() {
  const [length, setLength] = useState(18);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const regenerate = useCallback(() => {
    const batch = Array.from({ length: 5 }, () =>
      generateSecurePassword(length, { upper, lower, numbers, symbols })
    );
    setPasswords(batch);
  }, [length, upper, lower, numbers, symbols]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const strengthLabel =
    length >= 16 && upper && lower && numbers && symbols
      ? { text: "Ultra Strong", color: "text-emerald-400" }
      : length >= 12 && (numbers || symbols)
        ? { text: "Strong", color: "text-sky-400" }
        : { text: "Moderate", color: "text-amber-400" };

  const copyPw = async (pw: string, idx: number) => {
    await navigator.clipboard.writeText(pw);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  return (
    <div className="space-y-5">
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-300">
            Length: <span className="text-rose-400 font-mono text-sm">{length}</span> characters
          </label>
          <span className={`text-xs font-bold ${strengthLabel.color}`}>
            Security: {strengthLabel.text}
          </span>
        </div>
        <input
          type="range"
          min={8}
          max={64}
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full accent-rose-600 cursor-pointer"
        />

        <div className="flex flex-wrap gap-4 pt-1">
          {[
            { label: "Uppercase (A-Z)", val: upper, set: setUpper },
            { label: "Lowercase (a-z)", val: lower, set: setLower },
            { label: "Numbers (0-9)", val: numbers, set: setNumbers },
            { label: "Symbols (!@#)", val: symbols, set: setSymbols },
          ].map((opt) => (
            <label
              key={opt.label}
              className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={opt.val}
                onChange={(e) => opt.set(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 accent-rose-600"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {passwords.map((pw, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-3 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3"
          >
            <code className="text-xs sm:text-sm font-mono text-slate-100 break-all">{pw}</code>
            <button
              type="button"
              onClick={() => copyPw(pw, idx)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 flex-shrink-0 transition"
            >
              {copiedIdx === idx ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy
                </>
              )}
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={regenerate}
        className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition"
      >
        <RefreshCw className="w-4 h-4" /> Regenerate 5 Fresh Keys
      </button>
    </div>
  );
}

/* ============================================================================
   6. JSON FORMATTER & BASE64 / URL TOOLKIT
   ============================================================================ */
function JsonEncoderTool() {
  const [subTab, setSubTab] = useState<"json" | "base64" | "url">("json");
  const [input, setInput] = useState('{"site":"chefmizan.cyou","tools":["online","downloadable"],"free":true}');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const runAction = (action: string) => {
    setError("");
    try {
      if (subTab === "json") {
        const parsed = JSON.parse(input);
        setOutput(action === "minify" ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2));
      } else if (subTab === "base64") {
        if (action === "encode") {
          const bytes = new TextEncoder().encode(input);
          let bin = "";
          bytes.forEach((b) => (bin += String.fromCharCode(b)));
          setOutput(btoa(bin));
        } else {
          const bin = atob(input.trim());
          const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
          setOutput(new TextDecoder().decode(bytes));
        }
      } else {
        setOutput(action === "encode" ? encodeURIComponent(input) : decodeURIComponent(input));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid input format.");
    }
  };

  const copyOut = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {[
          { id: "json", label: "JSON Formatter" },
          { id: "base64", label: "Base64 Encode/Decode" },
          { id: "url", label: "URL Encode/Decode" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setSubTab(t.id as "json" | "base64" | "url");
              setOutput("");
              setError("");
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              subTab === t.id
                ? "bg-rose-600 text-white"
                : "bg-slate-950 border border-slate-800 text-slate-300 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5">Input</label>
          <textarea
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 font-mono text-xs text-slate-100 focus:outline-none focus:border-rose-500"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-400">Output</label>
            {output && (
              <button
                type="button"
                onClick={copyOut}
                className="text-[11px] text-rose-400 hover:text-white flex items-center gap-1"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? "Copied" : "Copy"}
              </button>
            )}
          </div>
          <textarea
            rows={8}
            readOnly
            value={output}
            placeholder="Processed result appears here..."
            className="w-full bg-slate-950/70 border border-slate-800 rounded-xl p-3 font-mono text-xs text-emerald-300 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800/60 text-xs text-rose-300 font-mono">
          Error: {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {subTab === "json" ? (
          <>
            <button
              type="button"
              onClick={() => runAction("format")}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition"
            >
              Beautify & Validate JSON
            </button>
            <button
              type="button"
              onClick={() => runAction("minify")}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition"
            >
              Minify JSON
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => runAction("encode")}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition"
            >
              Encode
            </button>
            <button
              type="button"
              onClick={() => runAction("decode")}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition"
            >
              Decode
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function getOnlineToolIcon(toolKey?: OnlineToolKey) {
  switch (toolKey) {
    case "image-compressor":
      return <ImageIcon className="w-4 h-4" />;
    case "youtube-thumbnail":
      return <Video className="w-4 h-4" />;
    case "qr-generator":
      return <QrCode className="w-4 h-4" />;
    case "word-counter":
      return <FileText className="w-4 h-4" />;
    case "password-generator":
      return <KeyRound className="w-4 h-4" />;
    case "json-encoder":
      return <Code2 className="w-4 h-4" />;
    default:
      return null;
  }
}

export default function OnlineToolRunner({ toolKey }: OnlineToolRunnerProps) {
  switch (toolKey) {
    case "image-compressor":
      return <ImageCompressorTool />;
    case "youtube-thumbnail":
      return <YouTubeThumbnailTool />;
    case "qr-generator":
      return <QrCodeGeneratorTool />;
    case "word-counter":
      return <WordCounterTool />;
    case "password-generator":
      return <PasswordGeneratorTool />;
    case "json-encoder":
      return <JsonEncoderTool />;
    default:
      return null;
  }
}
