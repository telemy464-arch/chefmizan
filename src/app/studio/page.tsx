import type { Metadata } from "next";
import VideoStudioClient from "@/components/VideoStudioClient";

export const metadata: Metadata = {
  title: "AI Video SaaS Studio — Free Script to Animated Motion Graphics",
  description:
    "Create SaaS-style animated motion graphics videos in Bengali and English from your script and voiceover. 10 premium templates, Cloudflare Free AI integration, and browser HD export — 100% Free on chefmizan.cyou.",
  openGraph: {
    title: "AI Video SaaS Studio | Chef Mizan",
    description:
      "Turn any script and voiceover into animated motion graphics videos with 10+ premium SaaS templates — 100% Free.",
    url: "https://chefmizan.cyou/studio",
    type: "website",
  },
};

export default function StudioPage() {
  return <VideoStudioClient />;
}
