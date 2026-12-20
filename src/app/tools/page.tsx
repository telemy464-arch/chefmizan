import type { Metadata } from "next";
import ToolsHubClient from "@/components/ToolsHubClient";

export const metadata: Metadata = {
  title: "Digital Tools Hub — Free Online & Downloadable Tools",
  description:
    "Use fast online browser tools (Image Compressor, YouTube Thumbnail Grabber, QR Code Studio, Word & SEO Counter, Password Generator, JSON Toolkit) and download curated digital tool kits on chefmizan.cyou.",
  openGraph: {
    title: "Digital Tools Hub | Chef Mizan",
    description:
      "Free browser-based online utilities and downloadable creator kits, prompts, templates, and digital software.",
    url: "https://chefmizan.cyou/tools",
    type: "website",
  },
};

export default function ToolsPage() {
  return <ToolsHubClient />;
}
