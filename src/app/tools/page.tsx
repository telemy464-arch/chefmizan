import type { Metadata } from "next";
import ToolsHubClient from "@/components/ToolsHubClient";

export const metadata: Metadata = {
  title: "Digital Tools Hub — Online & Downloadable Tools",
  description:
    "Explore online digital tools, software, templates, and downloadable resources published on chefmizan.cyou.",
  openGraph: {
    title: "Digital Tools Hub | Chef Mizan",
    description:
      "Curated online utilities and downloadable digital tools, software, and resources on chefmizan.cyou.",
    url: "https://chefmizan.cyou/tools",
    type: "website",
  },
};

export default function ToolsPage() {
  return <ToolsHubClient />;
}
