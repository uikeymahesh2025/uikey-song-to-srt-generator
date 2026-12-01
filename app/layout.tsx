import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://uikeysrt.vercel.app"),
  title: {
    default: "UIKEY SRT | Free Online SRT Subtitle Generator, Editor & Converter",
    template: "%s | UIKEY SRT",
  },
  description:
    "100% browser-based Song to SRT Generator, Subtitle Editor, Time Sync (+/- ms), Overlap Fixer & SRT to VTT/TXT/LRC Converter with full Hindi Devanagari UTF-8 support. Zero server uploads.",
  keywords: [
    "SRT generator",
    "song to SRT",
    "subtitle editor online",
    "SRT to VTT converter",
    "SRT time shift",
    "Hindi lyrics to SRT",
    "SRT to LRC",
    "UIKEY LABS",
  ],
  authors: [{ name: "UIKEY LABS", url: "https://uikeylabs.com/" }],
  creator: "UIKEY LABS",
  publisher: "UIKEY LABS",
  alternates: {
    canonical: "https://uikeysrt.vercel.app/",
    languages: {
      en: "https://uikeysrt.vercel.app/",
      es: "https://uikeysrt.vercel.app/es",
      de: "https://uikeysrt.vercel.app/de",
      hi: "https://uikeysrt.vercel.app/hi",
      "x-default": "https://uikeysrt.vercel.app/",
    },
  },
  openGraph: {
    type: "website",
    url: "https://uikeysrt.vercel.app/",
    siteName: "UIKEY SRT Studio",
    title: "UIKEY SRT | Free Online SRT Subtitle Generator, Editor & Converter",
    description:
      "Generate, edit, sync (+/- ms), clean, and convert .SRT, .VTT, .TXT & .LRC subtitles 100% locally in your browser with zero server uploads.",
  },
  twitter: {
    card: "summary_large_image",
    title: "UIKEY SRT | Online SRT Subtitle Generator, Editor & Converter",
    description:
      "100% private client-side SRT generator, time sync tool, and VTT/TXT/LRC converter.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#06080d",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#06080d] text-gray-100 selection:bg-emerald-500/20 selection:text-emerald-300 antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
