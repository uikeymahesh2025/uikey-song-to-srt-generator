"use client";

import React, { useState, useRef } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AudioUploader } from "@/components/AudioUploader";
import { LyricsInput } from "@/components/LyricsInput";
import { ProcessingStatus } from "@/components/ProcessingStatus";
import { ResultView } from "@/components/ResultView";
import { ProcessingStage, AnalyzeResponse } from "@/lib/types";
import { analyzeSong } from "@/lib/api";
import { createDemoAudioFile, DEMO_LYRICS } from "@/lib/demoAudio";
import { parseAnySubtitle, serializeSrt } from "@/lib/subtitleUtils";
import { extractLyricsFromAudio, WhisperProgress } from "@/lib/whisperLyrics";
import { Locale, LOCALES } from "@/lib/i18n";
import {
  Wand2,
  AlertCircle,
  Sparkles,
  RefreshCw,
  XCircle,
  RotateCcw,
  ShieldCheck,
  FileUp,
  Sliders,
  BookOpen,
  HelpCircle,
} from "lucide-react";

interface StudioWorkspaceProps {
  locale?: Locale;
}

export const StudioWorkspace: React.FC<StudioWorkspaceProps> = ({
  locale = "en",
}) => {
  const t = LOCALES[locale];

  const [mode, setMode] = useState<"generate" | "import">("generate");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [lyrics, setLyrics] = useState<string>("");
  const [stage, setStage] = useState<ProcessingStage>("idle");
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentAudioTime, setCurrentAudioTime] = useState<number>(0);
  const [seekRequest, setSeekRequest] = useState<{
    time: number;
    seq: number;
  } | null>(null);

  // Import/Edit existing subtitle mode
  const [importText, setImportText] = useState<string>("");
  const [importFilename, setImportFilename] = useState<string>(
    "EDITED_SUBTITLES.srt"
  );
  const importFileRef = useRef<HTMLInputElement | null>(null);

  // In-browser Whisper AI Audio-to-Lyrics extraction
  const [isExtractingLyrics, setIsExtractingLyrics] = useState<boolean>(false);
  const [extractLanguage, setExtractLanguage] = useState<string>("auto");
  const [extractProgress, setExtractProgress] =
    useState<WhisperProgress | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const canGenerate =
    Boolean(audioFile) &&
    lyrics.trim().length > 0 &&
    (stage === "idle" || stage === "ready" || stage === "error");

  const isProcessing =
    stage !== "idle" && stage !== "ready" && stage !== "error";

  const handleReset = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setAudioFile(null);
    setLyrics("");
    setStage("idle");
    setResult(null);
    setErrorMsg(null);
    setCurrentAudioTime(0);
  };

  const handleLoadDemo = () => {
    if (isProcessing) return;
    try {
      const demoFile = createDemoAudioFile();
      setMode("generate");
      setAudioFile(demoFile);
      setLyrics(DEMO_LYRICS);
      setErrorMsg(null);
      setResult(null);
      setStage("idle");
    } catch (err) {
      console.error("Failed to generate demo audio", err);
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setStage("idle");
    setErrorMsg("Audio processing cancelled by user.");
  };

  const handleGenerate = async () => {
    if (!audioFile || !lyrics.trim() || isProcessing) return;

    setErrorMsg(null);
    setResult(null);
    setStage("preparing");

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await analyzeSong(audioFile, lyrics, (currentStage) => {
        if (!controller.signal.aborted) {
          setStage(currentStage);
        }
      });

      if (!controller.signal.aborted) {
        setStage("ready");
        setResult(response);
      }
    } catch (err: unknown) {
      if (controller.signal.aborted) {
        return;
      }
      setStage("error");
      if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg(
          "An unexpected error occurred during audio processing. Please check audio format."
        );
      }
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      setImportText(text);
      const baseName = file.name.replace(/\.[^/.]+$/, "") || "Subtitles";
      setImportFilename(`${baseName}_EDITED.srt`);
      const parsed = parseAnySubtitle(text);
      if (parsed.length > 0) {
        const normalizedSrt = serializeSrt(parsed);
        const lastEnd = parsed[parsed.length - 1].endSec;
        setErrorMsg(null);
        setStage("ready");
        setResult({
          success: true,
          srt: normalizedSrt,
          filename: `${baseName}_EDITED.srt`,
          stats: {
            duration_seconds: parseFloat(lastEnd.toFixed(2)),
            total_events: parsed.length,
            lyric_lines: parsed.length,
            instrumental_gaps: 0,
            music_events: 0,
          },
        });
      }
    } catch {
      setErrorMsg("Failed to read subtitle file. Ensure it is UTF-8 text.");
    }
  };

  const handleOpenImported = () => {
    const parsed = parseAnySubtitle(importText);
    if (parsed.length === 0) {
      setErrorMsg(
        "No valid SRT, VTT, or LRC subtitle cues found in the pasted text."
      );
      return;
    }
    const normalizedSrt = serializeSrt(parsed);
    const lastEnd = parsed[parsed.length - 1].endSec;
    setErrorMsg(null);
    setStage("ready");
    setResult({
      success: true,
      srt: normalizedSrt,
      filename: importFilename,
      stats: {
        duration_seconds: parseFloat(lastEnd.toFixed(2)),
        total_events: parsed.length,
        lyric_lines: parsed.length,
        instrumental_gaps: 0,
        music_events: 0,
      },
    });
  };

  const handleSeekAudio = (timeSec: number) => {
    setSeekRequest((prev) => ({ time: timeSec, seq: (prev?.seq ?? 0) + 1 }));
  };

  const handleExtractLyrics = async () => {
    if (!audioFile || isExtractingLyrics || isProcessing) return;
    setErrorMsg(null);
    setIsExtractingLyrics(true);
    setExtractProgress({
      status: "decoding",
      message: "Preparing local audio decoder...",
    });

    try {
      const extracted = await extractLyricsFromAudio(audioFile, {
        language: extractLanguage,
        modelSize: "tiny",
        onProgress: (info) => setExtractProgress(info),
      });

      setLyrics(extracted.text);

      // If Whisper produced timestamped SRT cues, load them directly into ResultView too
      if (extracted.srt.trim()) {
        const baseName =
          audioFile.name
            .replace(/\.[^/.]+$/, "")
            .replace(/[<>:"/\\|?*\s]+/g, "_")
            .replace(/^_+|_+$/g, "") || "Song";
        const cueCount = extracted.chunks.filter((c) => c.text.trim()).length;
        setStage("ready");
        setResult({
          success: true,
          srt: extracted.srt,
          filename: `${baseName}_AI_LYRICS.srt`,
          stats: {
            duration_seconds: parseFloat(extracted.duration.toFixed(2)),
            total_events: cueCount,
            lyric_lines: cueCount,
            instrumental_gaps: 0,
            music_events: 0,
          },
        });
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to extract lyrics from audio.";
      setErrorMsg(
        `AI Lyrics Extraction Error: ${msg}. Please ensure your browser has internet access for first-time model caching, or paste lyrics manually.`
      );
      setExtractProgress(null);
    } finally {
      setIsExtractingLyrics(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col cyber-bg text-gray-100 overflow-x-hidden">
      <Header onLoadDemo={handleLoadDemo} locale={locale} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-7 space-y-5 sm:space-y-6">
        {/* Prominent Privacy Badge */}
        <div className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-[11px] sm:text-xs font-semibold text-center shadow-sm">
          <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{t.privacyBadge}</span>
        </div>

        {/* Hero Banner with Quick Stats & Demo CTA */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-950/30 via-[#0e131d]/90 to-cyan-950/20 border border-white/[0.08] shadow-xl">
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0"></span>
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-400">
                {t.heroEyebrow}
              </span>
            </div>
            <h2 className="text-base sm:text-xl font-extrabold text-white">
              {t.heroTitle}
            </h2>
            <p className="text-[11px] sm:text-xs text-gray-400 mt-1 max-w-2xl leading-relaxed">
              {t.heroDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLoadDemo}
            disabled={isProcessing}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 hover:to-teal-500/30 active:scale-[0.98] text-emerald-300 border border-emerald-500/40 text-xs font-bold transition shadow-sm touch-manipulation flex-shrink-0 w-full sm:w-auto"
          >
            <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{t.demoCta}</span>
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-black/40 border border-white/[0.08]">
          <button
            type="button"
            onClick={() => setMode("generate")}
            className={`flex-1 min-h-[42px] px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition ${
              mode === "generate"
                ? "bg-emerald-500 text-gray-950 shadow-md"
                : "text-gray-300 hover:text-white hover:bg-white/[0.05]"
            }`}
          >
            <Wand2 className="w-4 h-4" />
            <span>{t.modeGenerate}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("import")}
            className={`flex-1 min-h-[42px] px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition ${
              mode === "import"
                ? "bg-emerald-500 text-gray-950 shadow-md"
                : "text-gray-300 hover:text-white hover:bg-white/[0.05]"
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>{t.modeEditImport}</span>
          </button>
        </div>

        {mode === "generate" ? (
          <>
            {/* Step 1: Upload Song Audio */}
            <AudioUploader
              selectedFile={audioFile}
              onFileSelect={setAudioFile}
              disabled={isProcessing}
              onLoadDemo={handleLoadDemo}
              onTimeUpdate={(time) => setCurrentAudioTime(time)}
              seekRequest={seekRequest}
            />

            {/* Step 2: Paste Original Lyrics or Auto-Extract from Audio */}
            <LyricsInput
              lyrics={lyrics}
              onChange={setLyrics}
              disabled={isProcessing}
              hasAudio={Boolean(audioFile)}
              isExtracting={isExtractingLyrics}
              extractProgress={extractProgress}
              extractLanguage={extractLanguage}
              onExtractLanguageChange={setExtractLanguage}
              onExtractLyrics={handleExtractLyrics}
            />

            {/* Step 3: Generate Master SRT Action Card */}
            <div className="glass-card rounded-2xl p-4 sm:p-6 border border-white/[0.08] shadow-2xl space-y-3.5 sm:space-y-4">
              <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1.5 sm:gap-2">
                <div className="flex items-center gap-2 sm:gap-2.5">
                  <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-500/20 text-emerald-400 font-mono text-xs font-bold flex items-center justify-center border border-emerald-500/40 shadow-sm flex-shrink-0">
                    3
                  </span>
                  <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
                    STEP 3: GENERATE MASTER SYNC SRT
                  </h2>
                </div>

                <span className="text-xs font-mono text-gray-400">
                  {audioFile && lyrics.trim().length > 0 ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      ✓ Ready to Generate
                    </span>
                  ) : (
                    "Awaiting audio & lyrics"
                  )}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={!canGenerate || isProcessing}
                  className={`flex-1 min-h-[48px] sm:min-h-[54px] py-3.5 px-5 rounded-xl font-extrabold text-xs sm:text-sm tracking-wider uppercase flex items-center justify-center gap-2.5 transition-all duration-200 shadow-xl touch-manipulation ${
                    canGenerate && !isProcessing
                      ? "bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 hover:from-emerald-400 hover:to-teal-300 active:scale-[0.99] text-gray-950 cursor-pointer shadow-emerald-950/50"
                      : "bg-gray-800/80 text-gray-500 cursor-not-allowed border border-white/[0.05]"
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-gray-950 flex-shrink-0" />
                      <span>PROCESSING AUDIO & LYRICS...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                      <span>GENERATE MASTER SRT FILE</span>
                    </>
                  )}
                </button>

                {isProcessing && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="min-h-[48px] px-4 py-3 rounded-xl bg-red-950/40 hover:bg-red-900/50 text-red-300 border border-red-800/50 text-xs font-bold transition flex items-center justify-center gap-1.5 touch-manipulation"
                    title="Cancel processing"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Cancel</span>
                  </button>
                )}

                {(audioFile || lyrics || result || errorMsg) &&
                  !isProcessing && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="min-h-[48px] px-3.5 py-3 rounded-xl bg-gray-800/80 hover:bg-gray-700 active:bg-gray-600 text-gray-300 border border-gray-700/60 text-xs font-semibold transition flex items-center justify-center gap-1.5 touch-manipulation"
                      title="Reset all inputs"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
              </div>

              {!audioFile && lyrics.trim().length === 0 && (
                <p className="text-xs text-gray-400 text-center">
                  Please upload a song audio file (Step 1) and paste lyrics
                  (Step 2) to start, or click{" "}
                  <button
                    type="button"
                    onClick={handleLoadDemo}
                    className="text-emerald-400 underline font-semibold hover:text-emerald-300"
                  >
                    Try 1-Click Demo
                  </button>
                </p>
              )}
            </div>
          </>
        ) : (
          /* Import / Edit / Convert Existing Subtitle File Mode */
          <div className="glass-card rounded-2xl p-4 sm:p-6 border border-white/[0.08] shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-white">
                  {t.importTitle}
                </h2>
                <p className="text-xs text-gray-400 mt-1">{t.importDesc}</p>
              </div>
              <input
                ref={importFileRef}
                type="file"
                accept=".srt,.vtt,.lrc,.txt"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleImportFile(e.target.files[0]);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => importFileRef.current?.click()}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center justify-center gap-2 flex-shrink-0"
              >
                <FileUp className="w-4 h-4" />
                <span>{t.importBtn}</span>
              </button>
            </div>

            <textarea
              rows={7}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={t.importPlaceholder}
              className="w-full rounded-xl bg-black/50 border border-white/[0.09] p-3.5 text-xs sm:text-sm font-mono text-gray-100 placeholder-gray-500 focus:outline-none focus:border-emerald-500/60"
            />

            <button
              type="button"
              onClick={handleOpenImported}
              disabled={!importText.trim()}
              className="w-full min-h-[48px] py-3 px-5 rounded-xl font-extrabold text-xs sm:text-sm uppercase tracking-wider bg-emerald-500 hover:bg-emerald-400 disabled:bg-gray-800 disabled:text-gray-500 text-gray-950 transition"
            >
              {t.loadImportedBtn}
            </button>
          </div>
        )}

        {/* Error Alert Box */}
        {errorMsg && (
          <div className="bg-red-950/40 border border-red-800/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-red-200 text-xs sm:text-sm shadow-xl">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1.5 min-w-0 flex-1">
              <p className="font-bold text-red-100">Processing Alert</p>
              <p className="text-xs text-red-300/90 leading-relaxed break-words">
                {errorMsg}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {mode === "generate" && (
                  <button
                    type="button"
                    onClick={handleGenerate}
                    className="text-xs font-bold px-3 py-2 min-h-[36px] rounded-lg bg-red-900/60 hover:bg-red-800 active:bg-red-700 text-white border border-red-700/60 transition inline-flex items-center gap-1 touch-manipulation"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Retry Generation</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-medium px-3 py-2 min-h-[36px] rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 transition inline-flex items-center gap-1 touch-manipulation"
                >
                  <span>Start Fresh</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Real-time Processing Animation Tracker */}
        {isProcessing && <ProcessingStatus currentStage={stage} />}

        {/* Result View with Interactive Subtitle Editor, Converter, Sync & Live Preview */}
        {result && stage === "ready" && (
          <ResultView
            srtContent={result.srt}
            filename={result.filename}
            stats={result.stats}
            currentAudioTime={currentAudioTime}
            onSeekAudio={handleSeekAudio}
            onSrtChange={(updatedSrt) =>
              setResult((prev) => (prev ? { ...prev, srt: updatedSrt } : prev))
            }
          />
        )}

        {/* SEO Guide & FAQ Section */}
        <section className="glass-card rounded-2xl p-5 sm:p-7 border border-white/[0.08] space-y-6 mt-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <BookOpen className="w-4 h-4" />
              <span>User Guide</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white">
              {t.guideHeading}
            </h2>
            <div className="space-y-3 text-xs sm:text-sm text-gray-300 leading-relaxed">
              {t.guideParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-white/[0.08] space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>{t.faqHeading}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {t.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-black/35 border border-white/[0.07] p-4 space-y-1.5"
                >
                  <h3 className="text-xs sm:text-sm font-bold text-white">
                    {faq.q}
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer locale={locale} />
    </div>
  );
};
