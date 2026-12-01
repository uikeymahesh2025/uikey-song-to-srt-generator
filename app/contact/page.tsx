import type { Metadata } from "next";
import { StaticPageShell } from "@/components/StaticPageShell";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact UIKEY LABS for support, bug reports, or feedback on UIKEY SRT Studio.",
  alternates: { canonical: "https://uikeysrt.vercel.app/contact" },
};

export default function ContactPage() {
  return (
    <StaticPageShell
      title="Contact Us"
      subtitle="We welcome bug reports, feature requests, and partnership inquiries."
    >
      <p>
        Have a question about <strong>UIKEY SRT Studio</strong> or want to
        suggest a new subtitle format or feature? Reach out to the UIKEY LABS
        team directly:
      </p>

      <div className="rounded-xl bg-black/40 border border-emerald-500/30 p-4 space-y-2">
        <p>
          <strong className="text-white">Official Email:</strong>{" "}
          <a
            href="mailto:uikeylabs@gmail.com"
            className="text-emerald-400 underline font-mono"
          >
            uikeylabs@gmail.com
          </a>
        </p>
        <p>
          <strong className="text-white">Parent Brand:</strong>{" "}
          <a
            href="https://uikeylabs.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 underline"
          >
            https://uikeylabs.com/
          </a>
        </p>
        <p>
          <strong className="text-white">PDF Toolkit:</strong>{" "}
          <a
            href="https://pdf.uikeylabs.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 underline"
          >
            https://pdf.uikeylabs.com/
          </a>
        </p>
      </div>
    </StaticPageShell>
  );
}
