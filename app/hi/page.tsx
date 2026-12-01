import type { Metadata } from "next";
import { StudioWorkspace } from "@/components/StudioWorkspace";

export const metadata: Metadata = {
  title: "UIKEY SRT | ऑनलाइन SRT सबटाइटल जनरेटर, एडिटर और कन्वर्टर",
  description:
    "100% प्राइवेट ब्राउज़र सबटाइटल टूल: गाने के बोल से SRT बनाएं, टाइमिंग सिंक करें और हिंदी देवनागरी UTF-8 के साथ .SRT, .VTT, .TXT, .LRC एक्सपोर्ट करें।",
  alternates: {
    canonical: "https://uikeysrt.vercel.app/hi",
    languages: {
      en: "https://uikeysrt.vercel.app/",
      es: "https://uikeysrt.vercel.app/es",
      de: "https://uikeysrt.vercel.app/de",
      hi: "https://uikeysrt.vercel.app/hi",
      "x-default": "https://uikeysrt.vercel.app/",
    },
  },
};

export default function HindiPage() {
  return <StudioWorkspace locale="hi" />;
}
