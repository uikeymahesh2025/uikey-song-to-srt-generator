"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Music2,
  Sparkles,
  ShieldCheck,
  Globe,
  ChevronDown,
  LayoutGrid,
  ExternalLink,
} from "lucide-react";
import { Locale, LOCALES } from "@/lib/i18n";

interface HeaderProps {
  onLoadDemo?: () => void;
  locale?: Locale;
}

const MORE_TOOLS = [
  {
    name: "UIKEY LABS Home",
    desc: "Parent Brand & All Creator Tools",
    href: "https://uikeylabs.com/",
  },
  {
    name: "Uikey PDF Suite",
    desc: "Merge, Split & Compress PDFs Locally",
    href: "https://pdf.uikeylabs.com/",
  },
  {
    name: "Uikey SRT Studio",
    desc: "Song to SRT, Editor & Converter",
    href: "https://uikeysrt.vercel.app/",
  },
];

export const Header: React.FC<HeaderProps> = ({ onLoadDemo, locale = "en" }) => {
  const [toolsOpen, setToolsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setToolsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setToolsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header className="border-b border-white/[0.08] bg-[#090d14]/90 backdrop-blur-xl sticky top-0 z-30 shadow-lg">
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-2.5 sm:py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3">
        {/* Top-Left: Brand Backlink + Tool Logo & Title */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 w-full sm:w-auto">
          <Link
            href="/"
            className="relative flex-shrink-0"
            aria-label="Uikey SRT Studio Home"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-emerald-500/30 via-emerald-600/10 to-teal-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)]">
              <Music2 className="w-5 h-5" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#090d14] flex items-center justify-center animate-pulse">
              <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
            </div>
          </Link>

          <div className="min-w-0 flex-1 sm:flex-initial">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <a
                href="https://uikeylabs.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] sm:text-[11px] font-bold tracking-wide px-2 py-0.5 rounded-md bg-white/[0.06] hover:bg-emerald-500/20 text-emerald-300 border border-white/[0.1] hover:border-emerald-500/40 transition shadow-sm"
                title="Visit UIKEY LABS main website"
              >
                ← By UIKEY LABS
              </a>
              <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-400/90 font-mono flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
                SRT STUDIO v2.0
              </span>
            </div>
            <Link href="/" className="block">
              <h1 className="text-xs sm:text-base md:text-lg font-extrabold tracking-tight text-white mt-0.5 truncate sm:overflow-visible hover:text-emerald-300 transition">
                SONG TO SRT MASTER GENERATOR
              </h1>
            </Link>
          </div>
        </div>

        {/* Top-Right: More Tools Switcher, Language Switcher, Demo CTA */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
          {/* More Tools Quick Switcher Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setToolsOpen((prev) => !prev)}
              aria-expanded={toolsOpen}
              aria-haspopup="menu"
              className="flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] text-xs font-bold rounded-lg bg-gray-900/90 hover:bg-gray-800 text-gray-200 border border-white/[0.1] transition touch-manipulation"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-emerald-400" />
              <span>More Tools</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-gray-400 transition-transform ${
                  toolsOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {toolsOpen && (
              <div
                role="menu"
                className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-64 rounded-xl bg-[#0d121c] border border-white/[0.12] shadow-2xl p-1.5 z-50"
              >
                <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 border-b border-white/[0.06] mb-1">
                  UIKEY LABS Ecosystem
                </div>
                {MORE_TOOLS.map((tool) => (
                  <a
                    key={tool.href}
                    href={tool.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    onClick={() => setToolsOpen(false)}
                    className="flex items-start justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-emerald-500/15 transition group"
                  >
                    <div>
                      <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition">
                        {tool.name}
                      </div>
                      <div className="text-[11px] text-gray-400">
                        {tool.desc}
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-500 group-hover:text-emerald-400 flex-shrink-0 mt-0.5" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Language Switcher */}
          <nav
            aria-label="Language switcher"
            className="flex items-center gap-1 bg-gray-900/80 px-1.5 py-1 rounded-lg border border-white/[0.08]"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400 ml-1 mr-0.5 hidden sm:inline" />
            {(Object.keys(LOCALES) as Locale[]).map((loc) => {
              const item = LOCALES[loc];
              const isActive = locale === loc;
              return (
                <Link
                  key={loc}
                  href={item.href}
                  hrefLang={loc}
                  className={`px-2 py-1 rounded text-[11px] font-bold uppercase transition ${
                    isActive
                      ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/40"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {loc}
                </Link>
              );
            })}
          </nav>

          {onLoadDemo && (
            <button
              type="button"
              onClick={onLoadDemo}
              className="flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-bold rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 active:bg-emerald-500/35 text-emerald-300 border border-emerald-500/30 transition shadow-sm touch-manipulation flex-1 sm:flex-initial"
              title="Click to load a sample song and lyrics instantly"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>⚡ Load Demo Song</span>
            </button>
          )}

          <div className="hidden lg:flex items-center gap-1.5 text-[11px] text-gray-400 bg-gray-900/80 px-3 py-1.5 rounded-lg border border-white/[0.08]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>100% Local • Zero Uploads</span>
          </div>
        </div>
      </div>
    </header>
  );
};
