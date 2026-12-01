import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UIKEY SRT Studio — Song to SRT & Subtitle Toolkit",
    short_name: "UIKEY SRT",
    description:
      "100% private in-browser Song to SRT Generator, Subtitle Editor, Time Sync & VTT/TXT/LRC Converter by UIKEY LABS.",
    start_url: "/",
    display: "standalone",
    background_color: "#06080d",
    theme_color: "#10b981",
    orientation: "any",
    categories: ["utilities", "productivity", "multimedia"],
  };
}
