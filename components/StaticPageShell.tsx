import React from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ArrowLeft } from "lucide-react";

interface StaticPageShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const StaticPageShell: React.FC<StaticPageShellProps> = ({
  title,
  subtitle,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col cyber-bg text-gray-100 overflow-x-hidden">
      <Header locale="en" />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to SRT Studio</span>
        </Link>

        <article className="glass-card rounded-2xl p-6 sm:p-8 border border-white/[0.08] space-y-5 shadow-2xl">
          <header className="border-b border-white/[0.08] pb-4">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                {subtitle}
              </p>
            )}
          </header>

          <div className="space-y-4 text-xs sm:text-sm text-gray-300 leading-relaxed">
            {children}
          </div>
        </article>
      </main>
      <Footer locale="en" />
    </div>
  );
};
