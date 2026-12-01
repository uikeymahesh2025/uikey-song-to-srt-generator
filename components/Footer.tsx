import React from "react";
import Link from "next/link";
import { Locale, LOCALES } from "@/lib/i18n";

interface FooterProps {
  locale?: Locale;
}

export const Footer: React.FC<FooterProps> = ({ locale = "en" }) => {
  const t = LOCALES[locale];

  return (
    <footer className="border-t border-white/[0.06] bg-[#05070a]/95 py-7 mt-12 sm:mt-16 text-xs text-gray-400">
      <div className="max-w-5xl mx-auto px-4 space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-gray-300 text-[11px] sm:text-xs text-center sm:text-left">
            {t.footerPrivacy}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-medium">
            <a
              href="https://uikeylabs.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 transition"
            >
              UIKEY LABS
            </a>
            <span className="text-gray-600">•</span>
            <a
              href="https://pdf.uikeylabs.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition"
            >
              UIKEY PDF
            </a>
            <span className="text-gray-600">•</span>
            <a
              href="mailto:uikeylabs@gmail.com"
              className="hover:text-white transition"
            >
              uikeylabs@gmail.com
            </a>
          </div>
        </div>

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

          <p className="text-gray-500 font-mono text-[10px] sm:text-[11px]">
            © {new Date().getFullYear()} UIKEY LABS • uikeysrt.vercel.app
          </p>
        </div>
      </div>
    </footer>
  );
};
