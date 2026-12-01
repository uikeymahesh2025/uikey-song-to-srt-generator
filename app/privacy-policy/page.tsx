import type { Metadata } from "next";
import { StaticPageShell } from "@/components/StaticPageShell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for UIKEY SRT Studio: 100% client-side local processing, zero server file uploads, Google AdSense cookies, GDPR & CCPA rights.",
  alternates: { canonical: "https://uikeysrt.vercel.app/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <StaticPageShell
      title="Privacy Policy"
      subtitle="Effective Date: December 1, 2026 • UIKEY LABS (uikeysrt.vercel.app)"
    >
      <p>
        At <strong>UIKEY SRT Studio</strong> (operated by{" "}
        <a
          href="https://uikeylabs.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-400 underline"
        >
          UIKEY LABS
        </a>
        ), your privacy is foundational to how our software is engineered.
      </p>

      <h2 className="text-base font-bold text-white pt-2">
        1. Zero Server Uploads (100% Local Processing)
      </h2>
      <p>
        All audio analysis, video previewing, lyric alignment, timestamp
        shifting, and subtitle conversion (.SRT, .VTT, .TXT, .LRC) are executed
        100% locally inside your browser. We do not upload, store, transmit, or
        retain your audio files, video files, lyrics, or generated subtitles on
        any server.
      </p>

      <h2 className="text-base font-bold text-white pt-2">
        2. Cookies &amp; Google AdSense
      </h2>
      <p>
        To keep UIKEY SRT Studio free, we may display advertisements served by
        Google AdSense and third-party vendors. Google uses cookies (including
        the DoubleClick / advertising cookie) to serve ads based on a
        user&apos;s prior visits to this website or other websites on the
        internet. Users may opt out of personalized advertising by visiting{" "}
        <a
          href="https://www.google.com/settings/ads"
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-400 underline"
        >
          Google Ads Settings
        </a>{" "}
        or{" "}
        <a
          href="https://www.aboutads.info/choices/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-400 underline"
        >
          aboutads.info
        </a>
        .
      </p>

      <h2 className="text-base font-bold text-white pt-2">
        3. GDPR Rights (European Economic Area)
      </h2>
      <p>
        If you are located in the EEA, you have the right to access, rectify,
        or erase personal data, restrict or object to processing, and withdraw
        consent for non-essential cookies at any time. Because we do not collect
        or store your media files or personal accounts, no user-uploaded content
        is held by us.
      </p>

      <h2 className="text-base font-bold text-white pt-2">
        4. CCPA Rights (California Residents)
      </h2>
      <p>
        Under the California Consumer Privacy Act (CCPA), California residents
        have the right to know what personal information is collected, request
        deletion of personal information, and opt out of the &ldquo;sale&rdquo;
        or sharing of personal information for cross-context behavioral
        advertising. You may manage cookie preferences via your browser settings
        or Google Ads Settings.
      </p>

      <h2 className="text-base font-bold text-white pt-2">5. Contact</h2>
      <p>
        For any privacy inquiries, contact us at{" "}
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
