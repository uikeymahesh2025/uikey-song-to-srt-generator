"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  Check,
  Copy,
  Download,
  FileText,
  Sparkles,
  Layers,
  Code,
  Music,
  Clock,
  Play,
  Pause,
  Share2,
  Sliders,
  Scissors,
  Merge,
  ShieldAlert,
  Plus,
  Trash2,
  Video,
  Timer,
  Keyboard,
} from "lucide-react";
import { AnalyzeStats } from "@/lib/types";
import { SrtEntry } from "@/lib/acousticEngine";
import { downloadSrtFile, shareSrtFile } from "@/lib/download";
import {
  parseAnySubtitle,
  parseTimestamp,
  formatSrtTimestamp,
  serializeSrt,
  serializeVtt,
  serializeTxt,
  serializeLrc,
  shiftTimings,
  fixOverlaps,
  splitLongLines,
  mergeShortLines,
  countOverlaps,
  countOverlongLines,
} from "@/lib/subtitleUtils";

interface ResultViewProps {
  srtContent: string;
  filename: string;
  stats?: AnalyzeStats;
  currentAudioTime?: number;
  onSeekAudio?: (timeSec: number) => void;
  onSrtChange?: (updatedSrt: string) => void;
}

export const ResultView: React.FC<ResultViewProps> = ({
  srtContent,
  filename,
  stats,
  currentAudioTime = 0,
  onSeekAudio,
  onSrtChange,
}) => {
  const [activeTab, setActiveTab] = useState<"visual" | "raw">("visual");
  const [copied, setCopied] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  // Editable subtitle entries
  const [entries, setEntries] = useState<SrtEntry[]>(() =>
    parseAnySubtitle(srtContent)
  );
  const [offsetInput, setOffsetInput] = useState<string>("0.500");
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Optional local video/audio preview inside ResultView
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewTime, setPreviewTime] = useState<number>(0);
  const [previewPlaying, setPreviewPlaying] = useState<boolean>(false);
  const previewMediaRef = useRef<HTMLVideoElement | null>(null);
  const previewInputRef = useRef<HTMLInputElement | null>(null);

  // Sync incoming srtContent prop into editable entries
  useEffect(() => {
    setEntries(parseAnySubtitle(srtContent));
  }, [srtContent]);

  useEffect(() => {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      setCanShare(true);
    }
  }, []);

  useEffect(() => {
    if (!previewFile) {
      setPreviewUrl(null);
      setPreviewTime(0);
      setPreviewPlaying(false);
      return;
    }
    const url = URL.createObjectURL(previewFile);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [previewFile]);

  const activeTime = previewUrl ? previewTime : currentAudioTime;

  const currentSrt = useMemo(() => {
    if (entries.length === 0) return srtContent;
    return serializeSrt(entries);
  }, [entries, srtContent]);

  const overlapCount = useMemo(() => countOverlaps(entries), [entries]);
  const overlongCount = useMemo(
    () => countOverlongLines(entries, 42),
    [entries]
  );

  const notifyAction = useCallback((msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 2600);
  }, []);

  const commitEntries = useCallback(
    (next: SrtEntry[], message?: string) => {
      const normalized = next.map((e, i) => ({ ...e, index: i + 1 }));
      setEntries(normalized);
      if (onSrtChange) {
        onSrtChange(serializeSrt(normalized));
      }
      if (message) notifyAction(message);
    },
    [onSrtChange, notifyAction]
  );

  // Keyboard shortcuts: Ctrl/Cmd+S to download SRT, Space to toggle preview play/pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingField =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        downloadSrtFile(currentSrt, filename);
        return;
      }

      if (e.code === "Space" && !isEditingField && previewMediaRef.current) {
        e.preventDefault();
        if (previewMediaRef.current.paused) {
          previewMediaRef.current
            .play()
            .then(() => setPreviewPlaying(true))
            .catch(() => {});
        } else {
          previewMediaRef.current.pause();
          setPreviewPlaying(false);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentSrt, filename]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentSrt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy SRT", err);
    }
  };

  const handleDownload = () => {
    downloadSrtFile(currentSrt, filename);
  };

  const handleShare = async () => {
    const shared = await shareSrtFile(currentSrt, filename);
    if (!shared) {
      handleDownload();
    }
  };

  const handleDownloadVtt = () => {
    const vttContent = serializeVtt(entries);
    downloadSrtFile(vttContent, filename.replace(/\.[^/.]+$/, "") + ".vtt");
  };

  const handleDownloadTxtClean = () => {
    const txtContent = serializeTxt(entries, false);
    downloadSrtFile(txtContent, filename.replace(/\.[^/.]+$/, "") + ".txt");
  };

  const handleDownloadTxtTimed = () => {
    const txtContent = serializeTxt(entries, true);
    downloadSrtFile(
      txtContent,
      filename.replace(/\.[^/.]+$/, "") + "_TIMED.txt"
    );
  };

  const handleDownloadLrc = () => {
    const lrcContent = serializeLrc(entries);
    downloadSrtFile(lrcContent, filename.replace(/\.[^/.]+$/, "") + ".lrc");
  };

  const handleShift = (deltaSec: number) => {
    if (!Number.isFinite(deltaSec) || deltaSec === 0) return;
    const shifted = shiftTimings(entries, deltaSec);
    const sign = deltaSec > 0 ? "+" : "";
    commitEntries(
      shifted,
      `Shifted all timings by ${sign}${deltaSec.toFixed(3)}s`
    );
  };

  const handleApplyCustomShift = (direction: 1 | -1) => {
    const val = parseFloat(offsetInput);
    if (!Number.isFinite(val) || val === 0) return;
    handleShift(direction * Math.abs(val));
  };

  const handleFixOverlaps = () => {
    commitEntries(fixOverlaps(entries), "Fixed overlapping subtitle timings");
  };

  const handleSplitLongLines = () => {
    commitEntries(
      splitLongLines(entries, 42),
      "Wrapped/split lines to max 42 chars"
    );
  };

  const handleMergeShortLines = () => {
    commitEntries(
      mergeShortLines(entries, 42, 0.6),
      "Merged short consecutive lyric lines"
    );
  };

  const handleUpdateCueText = (idx: number, newText: string) => {
    const next = [...entries];
    next[idx] = { ...next[idx], text: newText };
    commitEntries(next);
  };

  const handleUpdateCueTime = (
    idx: number,
    field: "startSec" | "endSec",
    rawTs: string
  ) => {
    const parsed = parseTimestamp(rawTs);
    if (parsed === null) return;
    const next = [...entries];
    const updated = { ...next[idx], [field]: parseFloat(parsed.toFixed(3)) };
    if (updated.endSec <= updated.startSec) {
      updated.endSec = parseFloat((updated.startSec + 0.2).toFixed(3));
    }
    next[idx] = updated;
    commitEntries(next);
  };

  const handleStampTime = (idx: number, field: "startSec" | "endSec") => {
    const stamp = parseFloat(activeTime.toFixed(3));
    const next = [...entries];
    const updated = { ...next[idx], [field]: stamp };
    if (field === "startSec" && updated.endSec <= stamp) {
      updated.endSec = parseFloat((stamp + 1.5).toFixed(3));
    }
    if (field === "endSec" && stamp <= updated.startSec) {
      updated.endSec = parseFloat((updated.startSec + 0.3).toFixed(3));
    }
    next[idx] = updated;
    commitEntries(
      next,
      `Stamped ${field === "startSec" ? "Start" : "End"} at ${formatSrtTimestamp(
        updated[field]
      )}`
    );
  };

  const handleAddCue = () => {
    const last = entries[entries.length - 1];
    const startSec = last ? parseFloat((last.endSec + 0.1).toFixed(3)) : 0;
    const endSec = parseFloat((startSec + 2.5).toFixed(3));
    commitEntries(
      [
        ...entries,
        {
          index: entries.length + 1,
          startSec,
          endSec,
          text: "New subtitle line",
        },
      ],
      "Added new subtitle cue"
    );
  };

  const handleDeleteCue = (idx: number) => {
    const next = entries.filter((_, i) => i !== idx);
    commitEntries(next, "Removed subtitle cue");
  };

  const handleSeek = (timeSec: number) => {
    if (previewMediaRef.current) {
      previewMediaRef.current.currentTime = Math.max(0, timeSec);
      setPreviewTime(Math.max(0, timeSec));
      if (previewMediaRef.current.paused) {
        previewMediaRef.current
          .play()
          .then(() => setPreviewPlaying(true))
          .catch(() => {});
      }
    }
    if (onSeekAudio) {
      onSeekAudio(timeSec);
    }
  };

  const activeCue = useMemo(
    () =>
      entries.find(
        (e) => activeTime >= e.startSec && activeTime <= e.endSec
      ) || null,
    [entries, activeTime]
  );

  const handleCopyPrompt = async () => {
    const promptText = `Act as an expert AI Video Director & Music Choreographer.
Here is the Master Sync SRT timing data for "${filename}":

\`\`\`srt
${currentSrt}
\`\`\`

Task:
1. Generate precision scene prompts for every subtitle cue, matching lip-sync and character actions during [VOCAL START] segments.
2. Provide choreography and camera movement during [INSTRUMENTAL | NO VOCAL] sections.
3. Optimize prompts for Runway Gen-3 / Luma Dream Machine / Kling / Sora.`;

    try {
      await navigator.clipboard.writeText(promptText);
      setPromptCopied(true);
      setTimeout(() => setPromptCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy prompt", err);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-6 border border-emerald-500/40 shadow-2xl space-y-4 sm:space-y-5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Top Header & Primary Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 border-b border-white/[0.08] pb-4 sm:pb-5">
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-emerald-500/30 to-teal-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-md flex-shrink-0">
            <Check className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                MASTER SYNC SRT READY
              </h3>
              <span className="text-[9px] sm:text-[10px] font-bold font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                1-Indexed • UTF-8
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-gray-400 font-mono mt-0.5 truncate">
              {filename}
            </p>
          </div>
        </div>

        {/* Action Button Bar (All formats accessible on Mobile & Desktop) */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <button
            type="button"
            onClick={handleCopy}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] text-xs font-bold rounded-lg transition-all border touch-manipulation ${
              copied
                ? "bg-emerald-600 text-white border-emerald-500 shadow-md"
                : "bg-gray-800 hover:bg-gray-700 active:bg-gray-600 text-gray-200 border-gray-700"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>✓ COPIED</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-gray-400" />
                <span>COPY SRT</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs font-extrabold rounded-lg bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-gray-950 transition-all shadow-md shadow-emerald-950/40 touch-manipulation"
          >
            <Download className="w-3.5 h-3.5" />
            <span>DOWNLOAD SRT</span>
          </button>

          {canShare && (
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center justify-center gap-1 px-3 py-2.5 min-h-[44px] text-xs font-bold rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/40 transition touch-manipulation"
              title="Share or Save to Files on Mobile"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">SHARE</span>
            </button>
          )}
        </div>
      </div>

      {/* Multi-Format Converter Bar (Visible on Mobile & Desktop) */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-black/30 border border-white/[0.07] rounded-xl p-2.5 sm:p-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
          <Download className="w-3.5 h-3.5 text-emerald-400" />
          Export Format:
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleDownloadVtt}
            className="px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg bg-gray-800/90 hover:bg-gray-700 text-gray-200 border border-gray-700/70 transition touch-manipulation"
            title="Download WebVTT (.vtt) for web video players"
          >
            .VTT
          </button>
          <button
            type="button"
            onClick={handleDownloadTxtClean}
            className="px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg bg-gray-800/90 hover:bg-gray-700 text-gray-200 border border-gray-700/70 transition touch-manipulation"
            title="Download clean plain text transcript without timestamps"
          >
            .TXT (Clean)
          </button>
          <button
            type="button"
            onClick={handleDownloadTxtTimed}
            className="px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg bg-gray-800/90 hover:bg-gray-700 text-gray-200 border border-gray-700/70 transition touch-manipulation"
            title="Download timed text transcript"
          >
            .TXT (Timed)
          </button>
          <button
            type="button"
            onClick={handleDownloadLrc}
            className="px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg bg-purple-950/50 hover:bg-purple-900/60 text-purple-200 border border-purple-700/50 transition touch-manipulation"
            title="Download synced LRC lyrics format"
          >
            .LRC
          </button>
        </div>
      </div>

      {/* Audio Engine Stats Grid */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="bg-black/30 border border-white/[0.06] rounded-xl p-2.5 sm:p-3 shadow-inner">
            <span className="text-gray-400 text-[10px] sm:text-[11px] flex items-center gap-1">
              <Clock className="w-3 h-3 text-emerald-400 flex-shrink-0" /> Duration
            </span>
            <span className="font-mono font-bold text-sm sm:text-base text-white mt-0.5 sm:mt-1 block">
              {stats.duration_seconds.toFixed(1)}s
            </span>
          </div>

          <div className="bg-black/30 border border-white/[0.06] rounded-xl p-2.5 sm:p-3 shadow-inner">
            <span className="text-gray-400 text-[10px] sm:text-[11px] flex items-center gap-1">
              <FileText className="w-3 h-3 text-emerald-400 flex-shrink-0" /> Lyrics
            </span>
            <span className="font-mono font-bold text-sm sm:text-base text-emerald-400 mt-0.5 sm:mt-1 block">
              {stats.lyric_lines} Lines
            </span>
          </div>

          <div className="bg-black/30 border border-white/[0.06] rounded-xl p-2.5 sm:p-3 shadow-inner">
            <span className="text-gray-400 text-[10px] sm:text-[11px] flex items-center gap-1">
              <Music className="w-3 h-3 text-cyan-400 flex-shrink-0" /> Gaps
            </span>
            <span className="font-mono font-bold text-sm sm:text-base text-cyan-400 mt-0.5 sm:mt-1 block">
              {stats.instrumental_gaps} Gaps
            </span>
          </div>

          <div className="bg-black/30 border border-white/[0.06] rounded-xl p-2.5 sm:p-3 shadow-inner">
            <span className="text-gray-400 text-[10px] sm:text-[11px] flex items-center gap-1">
              <Layers className="w-3 h-3 text-purple-400 flex-shrink-0" /> Cues
            </span>
            <span className="font-mono font-bold text-sm sm:text-base text-purple-300 mt-0.5 sm:mt-1 block">
              {entries.length} Cues
            </span>
          </div>
        </div>
      )}

      {/* Time Sync / Shift & Smart Subtitle Cleaner Toolbar */}
      <div className="rounded-xl bg-black/35 border border-white/[0.08] p-3 sm:p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Time Shift Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5 mr-1">
              <Sliders className="w-3.5 h-3.5 text-emerald-400" />
              Sync Offset:
            </span>
            <button
              type="button"
              onClick={() => handleShift(-1)}
              className="px-2 py-1 min-h-[34px] text-[11px] font-mono font-bold rounded-md bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700"
            >
              -1.0s
            </button>
            <button
              type="button"
              onClick={() => handleShift(-0.5)}
              className="px-2 py-1 min-h-[34px] text-[11px] font-mono font-bold rounded-md bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700"
            >
              -0.5s
            </button>
            <button
              type="button"
              onClick={() => handleShift(-0.1)}
              className="px-2 py-1 min-h-[34px] text-[11px] font-mono font-bold rounded-md bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700"
            >
              -0.1s
            </button>
            <button
              type="button"
              onClick={() => handleShift(0.1)}
              className="px-2 py-1 min-h-[34px] text-[11px] font-mono font-bold rounded-md bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700"
            >
              +0.1s
            </button>
            <button
              type="button"
              onClick={() => handleShift(0.5)}
              className="px-2 py-1 min-h-[34px] text-[11px] font-mono font-bold rounded-md bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700"
            >
              +0.5s
            </button>
            <button
              type="button"
              onClick={() => handleShift(1)}
              className="px-2 py-1 min-h-[34px] text-[11px] font-mono font-bold rounded-md bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700"
            >
              +1.0s
            </button>

            <div className="flex items-center gap-1 ml-0 sm:ml-1">
              <input
                type="number"
                step="0.05"
                min="0"
                aria-label="Custom shift seconds"
                value={offsetInput}
                onChange={(e) => setOffsetInput(e.target.value)}
                className="w-20 px-2 py-1 min-h-[34px] text-xs font-mono rounded-md bg-black/60 border border-white/15 text-white focus:outline-none focus:border-emerald-400"
              />
              <button
                type="button"
                onClick={() => handleApplyCustomShift(-1)}
                className="px-2 py-1 min-h-[34px] text-[11px] font-bold rounded-md bg-amber-950/60 hover:bg-amber-900/70 text-amber-200 border border-amber-700/50"
                title="Shift backward by custom seconds"
              >
                -Shift
              </button>
              <button
                type="button"
                onClick={() => handleApplyCustomShift(1)}
                className="px-2 py-1 min-h-[34px] text-[11px] font-bold rounded-md bg-emerald-950/60 hover:bg-emerald-900/70 text-emerald-200 border border-emerald-700/50"
                title="Shift forward by custom seconds"
              >
                +Shift
              </button>
            </div>
          </div>

          {/* Cleaner & Formatter Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleFixOverlaps}
              className={`px-2.5 py-1.5 min-h-[34px] text-[11px] font-bold rounded-lg border flex items-center gap-1 transition ${
                overlapCount > 0
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/50 hover:bg-amber-500/30"
                  : "bg-gray-800/80 text-gray-300 border-gray-700/70 hover:bg-gray-700"
              }`}
              title="Auto-fix overlapping subtitle timestamps"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Fix Overlaps ({overlapCount})</span>
            </button>

            <button
              type="button"
              onClick={handleSplitLongLines}
              className={`px-2.5 py-1.5 min-h-[34px] text-[11px] font-bold rounded-lg border flex items-center gap-1 transition ${
                overlongCount > 0
                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/50 hover:bg-cyan-500/30"
                  : "bg-gray-800/80 text-gray-300 border-gray-700/70 hover:bg-gray-700"
              }`}
              title="Wrap or split lines longer than 42 characters for YouTube/Reels"
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>Split &gt;42c ({overlongCount})</span>
            </button>

            <button
              type="button"
              onClick={handleMergeShortLines}
              className="px-2.5 py-1.5 min-h-[34px] text-[11px] font-bold rounded-lg bg-gray-800/80 hover:bg-gray-700 text-gray-300 border border-gray-700/70 flex items-center gap-1 transition"
              title="Merge consecutive short lyric cues"
            >
              <Merge className="w-3.5 h-3.5" />
              <span>Merge Short</span>
            </button>
          </div>
        </div>

        {/* Optional Local Video/Audio Preview Bar */}
        <div className="pt-2 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <input
              ref={previewInputRef}
              type="file"
              accept="video/*,audio/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setPreviewFile(e.target.files[0]);
                }
              }}
            />
            <button
              type="button"
              onClick={() => previewInputRef.current?.click()}
              className="px-3 py-1.5 min-h-[36px] text-xs font-bold rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 transition"
            >
              <Video className="w-3.5 h-3.5" />
              <span>
                {previewFile
                  ? `Previewing: ${previewFile.name}`
                  : "Load Local Video / Audio for Live Preview"}
              </span>
            </button>
            {previewFile && (
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg bg-red-950/40 hover:bg-red-900/50 text-red-300 border border-red-800/50"
              >
                Close Preview
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-gray-400 font-mono">
            <Keyboard className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <span>Space: Play/Pause • Ctrl+S: Download SRT</span>
          </div>
        </div>

        {/* Live Video/Audio Preview Player with Overlaid Subtitles */}
        {previewUrl && (
          <div className="relative rounded-xl overflow-hidden bg-black border border-white/10">
            <video
              ref={previewMediaRef}
              src={previewUrl}
              controls
              onTimeUpdate={() => {
                if (previewMediaRef.current) {
                  setPreviewTime(previewMediaRef.current.currentTime);
                }
              }}
              onPlay={() => setPreviewPlaying(true)}
              onPause={() => setPreviewPlaying(false)}
              className="w-full max-h-72 object-contain bg-black"
            />
            {activeCue && (
              <div className="pointer-events-none absolute bottom-10 inset-x-4 flex justify-center">
                <span className="px-3 py-1.5 rounded-lg bg-black/80 text-white text-xs sm:text-sm font-bold text-center shadow-lg border border-white/15 whitespace-pre-line">
                  {activeCue.text.replace(/\[VOCAL START\]\s*/g, "")}
                </span>
              </div>
            )}
            <div className="px-3 py-1.5 bg-gray-950/90 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-gray-300">
              <span className="flex items-center gap-1.5">
                {previewPlaying ? (
                  <Pause className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Play className="w-3 h-3 text-gray-400" />
                )}
                <span>Live Time: {formatSrtTimestamp(previewTime)}</span>
              </span>
              <span className="text-emerald-400">
                Use &ldquo;Set In / Set Out&rdquo; on any card to stamp timing
              </span>
            </div>
          </div>
        )}

        {actionNotice && (
          <div className="text-xs font-semibold text-emerald-300 bg-emerald-950/50 border border-emerald-500/30 rounded-lg px-3 py-1.5">
            ✓ {actionNotice}
          </div>
        )}
      </div>

      {/* View Mode Tabs */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pt-1">
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("visual")}
            className={`flex items-center gap-1.5 py-2 px-2.5 sm:px-3.5 text-xs font-bold border-b-2 transition touch-manipulation ${
              activeTab === "visual"
                ? "border-emerald-400 text-emerald-400"
                : "border-transparent text-gray-400 hover:text-gray-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Editor & Timeline ({entries.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("raw")}
            className={`flex items-center gap-1.5 py-2 px-2.5 sm:px-3.5 text-xs font-bold border-b-2 transition touch-manipulation ${
              activeTab === "raw"
                ? "border-emerald-400 text-emerald-400"
                : "border-transparent text-gray-400 hover:text-gray-200"
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>Raw SRT</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleAddCue}
          className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 mb-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Cue</span>
        </button>
      </div>

      {/* Tab 1: Interactive Visual Timeline & Inline Editor */}
      {activeTab === "visual" && (
        <div className="space-y-2.5 max-h-[30rem] overflow-y-auto pr-1">
          {entries.map((item, idx) => {
            const isCurrentlyActive =
              activeTime >= item.startSec && activeTime <= item.endSec;
            const isInstrumental =
              item.text.includes("[INSTRUMENTAL") ||
              item.text.includes("[MUSIC INTRO") ||
              item.text.includes("[OUTRO") ||
              item.text.includes("[BEAT DROP");
            const isVocalStart = item.text.includes("[VOCAL START]");
            const maxLineLen = Math.max(
              ...item.text.split("\n").map((l) => l.length)
            );

            return (
              <div
                key={`${item.index}-${idx}`}
                className={`p-3 sm:p-3.5 rounded-xl border transition-all duration-150 ${
                  isCurrentlyActive
                    ? "bg-emerald-950/60 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)]"
                    : isInstrumental
                    ? "bg-black/40 border-purple-500/25 text-gray-300"
                    : "bg-black/30 border-white/[0.07] text-gray-200"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => handleSeek(item.startSec)}
                      className="px-2 py-1 rounded-md bg-white/[0.08] hover:bg-emerald-500/20 text-gray-200 font-mono text-[11px] font-bold flex items-center gap-1"
                      title="Jump audio/video to this cue"
                    >
                      <Play className="w-2.5 h-2.5 text-emerald-400 fill-current" />
                      <span>#{item.index}</span>
                    </button>

                    <input
                      type="text"
                      aria-label={`Cue ${item.index} start timestamp`}
                      defaultValue={formatSrtTimestamp(item.startSec)}
                      key={`start-${item.index}-${item.startSec}`}
                      onBlur={(e) =>
                        handleUpdateCueTime(idx, "startSec", e.target.value)
                      }
                      className="w-28 px-2 py-1 rounded-md bg-black/50 border border-white/10 font-mono text-[11px] text-emerald-300 focus:outline-none focus:border-emerald-400"
                    />
                    <span className="text-gray-500 text-xs font-mono">→</span>
                    <input
                      type="text"
                      aria-label={`Cue ${item.index} end timestamp`}
                      defaultValue={formatSrtTimestamp(item.endSec)}
                      key={`end-${item.index}-${item.endSec}`}
                      onBlur={(e) =>
                        handleUpdateCueTime(idx, "endSec", e.target.value)
                      }
                      className="w-28 px-2 py-1 rounded-md bg-black/50 border border-white/10 font-mono text-[11px] text-cyan-300 focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {isVocalStart && (
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase">
                        🎤 Vocal
                      </span>
                    )}
                    {isInstrumental && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase">
                        🎵 Instrumental
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                        maxLineLen > 42
                          ? "bg-amber-950/60 text-amber-300 border-amber-600/50"
                          : "bg-white/[0.04] text-gray-400 border-white/10"
                      }`}
                    >
                      {maxLineLen}/42c
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStampTime(idx, "startSec")}
                      className="px-2 py-1 text-[10px] font-bold rounded bg-gray-800 hover:bg-gray-700 text-emerald-300 border border-gray-700 flex items-center gap-1"
                      title="Stamp current playback time as cue start"
                    >
                      <Timer className="w-3 h-3" />
                      Set In
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStampTime(idx, "endSec")}
                      className="px-2 py-1 text-[10px] font-bold rounded bg-gray-800 hover:bg-gray-700 text-cyan-300 border border-gray-700 flex items-center gap-1"
                      title="Stamp current playback time as cue end"
                    >
                      <Timer className="w-3 h-3" />
                      Set Out
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCue(idx)}
                      className="p-1.5 rounded text-gray-400 hover:text-red-400 hover:bg-red-950/30"
                      title="Delete cue"
                      aria-label={`Delete cue ${item.index}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={item.text.includes("\n") ? 2 : 1}
                  aria-label={`Cue ${item.index} text`}
                  value={item.text}
                  onChange={(e) => handleUpdateCueText(idx, e.target.value)}
                  className="w-full rounded-lg bg-black/40 border border-white/[0.08] px-3 py-2 text-xs sm:text-sm text-gray-100 focus:outline-none focus:border-emerald-400 resize-y leading-relaxed"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Raw SRT Code Preview */}
      {activeTab === "raw" && (
        <div className="rounded-xl bg-black border border-white/[0.08] overflow-hidden shadow-inner">
          <div className="bg-gray-900/90 px-3 sm:px-4 py-2 border-b border-white/[0.06] flex items-center justify-between text-xs text-gray-400 font-mono">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>SubRip UTF-8</span>
            </span>
            <span className="text-emerald-400 font-bold">
              Millisecond Precision
            </span>
          </div>
          <div className="p-3 sm:p-4 max-h-96 overflow-y-auto font-mono text-[11px] sm:text-xs text-emerald-300/90 leading-relaxed whitespace-pre-wrap select-text bg-[#07090e]">
            {currentSrt}
          </div>
        </div>
      )}

      {/* AI Video Director Prompt Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl bg-gradient-to-r from-emerald-950/40 via-gray-900/80 to-purple-950/30 border border-emerald-500/30 shadow-lg">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 flex-shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              AI Video Director Prompt
            </h4>
            <p className="text-[11px] text-gray-300 mt-0.5">
              Copy ready-to-paste prompt with your Master SRT for AI video tools.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyPrompt}
          className={`flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs font-bold rounded-lg transition-all flex-shrink-0 border touch-manipulation ${
            promptCopied
              ? "bg-emerald-600 text-white border-emerald-500 shadow-md"
              : "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/40"
          }`}
        >
          {promptCopied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>PROMPT COPIED!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>COPY VIDEO PROMPT</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
