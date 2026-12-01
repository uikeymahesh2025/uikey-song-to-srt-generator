import type { Metadata } from "next";
import { StudioWorkspace } from "@/components/StudioWorkspace";

export const metadata: Metadata = {
  title: "UIKEY SRT | Online SRT Untertitel Generator, Editor & Konverter",
  description:
    "SRT-Untertitel 100% lokal im Browser erstellen, synchronisieren (+/- ms), bereinigen und in VTT, TXT und LRC konvertieren.",
  alternates: {
    canonical: "https://uikeysrt.vercel.app/de",
    languages: {
      en: "https://uikeysrt.vercel.app/",
      es: "https://uikeysrt.vercel.app/es",
      de: "https://uikeysrt.vercel.app/de",
      hi: "https://uikeysrt.vercel.app/hi",
      "x-default": "https://uikeysrt.vercel.app/",
    },
  },
};

export default function GermanPage() {
  return <StudioWorkspace locale="de" />;
}
