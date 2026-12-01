import React from "react";
import Link from "next/link";
import { Locale, LOCALES } from "@/lib/i18n";

interface FooterProps {
  locale?: Locale;
}

export const Footer: React.FC<FooterProps> = ({ locale = "en" }) => {
  const t = LOCALES[locale];

  return (
    <footer className="border-t border-white/[0.06] bg-[#05070a]/95 py-8 mt-12 sm:mt-16 text-xs text-gray-400">
      <div className="max-w-5xl mx-auto px-4 space-y-5">
        {/* Privacy & Support Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-gray-300 text-[11px] sm:text-xs text-center sm:text-left">
            {t.footerPrivacy}
          </p>
          <a
            href="mailto:uikeylabs@gmail.com"
            className="text-emerald-400 hover:text-emerald-300 font-mono text-[11px] sm:text-xs transition"
          >
            Support: uikeylabs@gmail.com
          </a>
        </div>

        {/* More by UIKEY LABS Ecosystem Section */}
        <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-3.5 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-300">
            More by UIKEY LABS
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-[11px] sm:text-xs font-semibold">
            <a
              href="https://uikeylabs.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 transition"
            >
              UIKEY LABS Home
            </a>
            <span className="text-gray-600">•</span>
            <a
              href="https://pdf.uikeylabs.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-200 hover:text-emerald-300 transition"
            >
              Uikey PDF Suite
            </a>
            <span className="text-gray-600">•</span>
            <a
              href="https://uikeysrt.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-200 hover:text-emerald-300 transition"
            >
              Uikey SRT Studio
            </a>
          </div>
        </div>

        {/* Legal Links & Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/[0.05]">
          <nav
            aria-label="Footer legal and info links"
            className="flex flex-wrap items-center justify-center gap-4 text-[11px]"
          >
            <Link href="/about" className="hover:text-emerald-300 transition">
              About Us
            </Link>
            <Link
              href="/privacy-policy"
              className="hover:text-emerald-300 transition"
            >
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-emerald-300 transition">
              Terms of Service
            </Link>
            <Link href="/contact" className="hover:text-emerald-300 transition">
              Contact Us
            </Link>
          </nav>

          <p className="text-gray-400 text-[11px] text-center sm:text-right">
            © 2026 UIKEY LABS. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
