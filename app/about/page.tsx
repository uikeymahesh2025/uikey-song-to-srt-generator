import type { Metadata } from "next";
import { StaticPageShell } from "@/components/StaticPageShell";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about UIKEY SRT Studio by UIKEY LABS — a 100% browser-based, privacy-first SRT subtitle generator, editor, and converter.",
  alternates: { canonical: "https://uikeysrt.vercel.app/about" },
};

export default function AboutPage() {
  return (
    <StaticPageShell
      title="About UIKEY SRT Studio"
      subtitle="Built by UIKEY LABS for creators, musicians, and video editors worldwide."
    >
      <p>
        <strong>UIKEY SRT Studio</strong> (
        <span className="text-emerald-300">https://uikeysrt.vercel.app/</span>) is
        a free, privacy-first web application developed under{" "}
        <a
          href="https://uikeylabs.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-400 underline"
        >
          UIKEY LABS
        </a>
        . Our mission is to give independent musicians, YouTubers, Reels
        creators, and video editors studio-grade subtitle tools without
        subscriptions, watermarks, or server uploads.
      </p>

      <h2 className="text-base font-bold text-white pt-2">
        100% Client-Side Architecture
      </h2>
      <p>
        Unlike traditional subtitle platforms that upload your unreleased songs
        or private videos to remote cloud servers, UIKEY SRT Studio processes
        everything directly inside your web browser using the Web Audio API and
        modern JavaScript. Your media files never leave your device.
      </p>

      <h2 className="text-base font-bold text-white pt-2">
        Part of the UIKEY LABS Ecosystem
      </h2>
      <p>
        Explore our other free, privacy-focused creator utilities, including{" "}
        <a
          href="https://pdf.uikeylabs.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-400 underline"
        >
          UIKEY PDF Tools
        </a>{" "}
        and our main portal at{" "}
        <a
          href="https://uikeylabs.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-400 underline"
        >
          uikeylabs.com
        </a>
        . For feedback, partnerships, or support, reach us anytime at{" "}
        <a
          href="mailto:uikeylabs@gmail.com"
          className="text-emerald-400 underline"
        >
          uikeylabs@gmail.com
        </a>
        .
      </p>
    </StaticPageShell>
  );
}
