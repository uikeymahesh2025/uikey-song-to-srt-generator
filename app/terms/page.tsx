import type { Metadata } from "next";
import { StaticPageShell } from "@/components/StaticPageShell";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service for UIKEY SRT Studio by UIKEY LABS.",
  alternates: { canonical: "https://uikeysrt.vercel.app/terms" },
};

export default function TermsPage() {
  return (
    <StaticPageShell
      title="Terms of Service"
      subtitle="Effective Date: December 1, 2026 • UIKEY LABS"
    >
      <p>
        By accessing or using <strong>UIKEY SRT Studio</strong> (
        <span className="text-emerald-300">https://uikeysrt.vercel.app/</span>),
        you agree to the following Terms of Service.
      </p>

      <h2 className="text-base font-bold text-white pt-2">
        1. Use of the Service
      </h2>
      <p>
        UIKEY SRT Studio is provided free of charge for personal and commercial
        subtitle creation, editing, synchronization, and format conversion. You
        retain 100% ownership and copyright of all audio, video, lyrics, and
        subtitle files you process locally in your browser.
      </p>

      <h2 className="text-base font-bold text-white pt-2">
        2. User Responsibility
      </h2>
      <p>
        You are solely responsible for ensuring you have the necessary rights
        and permissions for any audio, video, or lyrics you use with this tool.
      </p>

      <h2 className="text-base font-bold text-white pt-2">
        3. Disclaimer of Warranties
      </h2>
      <p>
        The tool is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
        without warranties of any kind. While we strive for millisecond vocal
        alignment accuracy, we recommend reviewing generated subtitles before
        publishing.
      </p>

      <h2 className="text-base font-bold text-white pt-2">4. Contact</h2>
      <p>
        Questions regarding these terms may be sent to{" "}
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
