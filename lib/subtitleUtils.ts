import { SrtEntry } from "./acousticEngine";

/**
 * Parses a timestamp string in SRT (HH:MM:SS,mmm), VTT (HH:MM:SS.mmm or MM:SS.mmm),
 * or LRC ([MM:SS.xx]) format into seconds. Returns null if invalid.
 */
export function parseTimestamp(ts: string): number | null {
  if (!ts) return null;
  const cleaned = ts.trim().replace(/^\[|\]$/g, "");

  // HH:MM:SS,mmm or HH:MM:SS.mmm (supports 1+ hour digits)
  const hmsMatch = cleaned.match(/^(\d{1,3}):(\d{1,2}):(\d{1,2})[,.](\d{1,3})$/);
  if (hmsMatch) {
    const h = parseInt(hmsMatch[1], 10);
    const m = parseInt(hmsMatch[2], 10);
    const s = parseInt(hmsMatch[3], 10);
    const msStr = hmsMatch[4].padEnd(3, "0").slice(0, 3);
    const ms = parseInt(msStr, 10);
    if (m >= 60 || s >= 60) return null;
    return h * 3600 + m * 60 + s + ms / 1000;
  }

  // MM:SS.mmm or MM:SS,mmm or MM:SS.xx (LRC)
  const msMatch = cleaned.match(/^(\d{1,3}):(\d{1,2})[,.](\d{1,3})$/);
  if (msMatch) {
    const m = parseInt(msMatch[1], 10);
    const s = parseInt(msMatch[2], 10);
    const frac = msMatch[3];
    const ms =
      frac.length === 2
        ? parseInt(frac, 10) * 10
        : parseInt(frac.padEnd(3, "0").slice(0, 3), 10);
    if (s >= 60) return null;
    return m * 60 + s + ms / 1000;
  }

  return null;
}

/**
 * Formats seconds into standard SubRip SRT timestamp: HH:MM:SS,mmm
 */
export function formatSrtTimestamp(seconds: number): string {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const totalMs = Math.round(safeSeconds * 1000);

  const ms = totalMs % 1000;
  const totalSeconds = Math.floor(totalMs / 1000);
  const s = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const m = totalMinutes % 60;
  const h = Math.floor(totalMinutes / 60);

  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s
    .toString()
    .padStart(2, "0")},${ms.toString().padStart(3, "0")}`;
}

/**
 * Formats seconds into WebVTT timestamp: HH:MM:SS.mmm
 */
export function formatVttTimestamp(seconds: number): string {
  return formatSrtTimestamp(seconds).replace(",", ".");
}

/**
 * Formats seconds into LRC timestamp: [MM:SS.xx]
 */
export function formatLrcTimestamp(seconds: number): string {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const totalCs = Math.round(safeSeconds * 100);
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const s = totalSec % 60;
  const m = Math.floor(totalSec / 60);
  return `[${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}.${cs
    .toString()
    .padStart(2, "0")}]`;
}

/**
 * Strips UTF-8 BOM and normalizes CRLF/CR line endings to LF.
 */
export function normalizeSubtitleText(raw: string): string {
  return raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

/**
 * Parses SubRip (.srt) content into structured SrtEntry[].
 */
export function parseSrt(rawContent: string): SrtEntry[] {
  const normalized = normalizeSubtitleText(rawContent).trim();
  if (!normalized) return [];

  const blocks = normalized.split(/\n\s*\n/);
  const entries: SrtEntry[] = [];

  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trimEnd());
    if (lines.length === 0) continue;

    // Find the timing line containing "-->"
    const arrowIdx = lines.findIndex((l) => l.includes("-->"));
    if (arrowIdx === -1) continue;

    const timingLine = lines[arrowIdx];
    const [startRaw, endRawWithSettings] = timingLine.split("-->");
    if (!startRaw || !endRawWithSettings) continue;

    // Strip any VTT cue settings after the end timestamp (e.g. "align:start position:0%")
    const endRaw = endRawWithSettings.trim().split(/\s+/)[0];
    const startSec = parseTimestamp(startRaw);
    const endSec = parseTimestamp(endRaw);
    if (startSec === null || endSec === null) continue;

    const text = lines
      .slice(arrowIdx + 1)
      .join("\n")
      .trim();

    if (!text) continue;

    const parsedIndex =
      arrowIdx > 0 ? parseInt(lines[arrowIdx - 1].trim(), 10) : NaN;

    entries.push({
      index: Number.isFinite(parsedIndex) && parsedIndex > 0 ? parsedIndex : entries.length + 1,
      startSec: parseFloat(startSec.toFixed(3)),
      endSec: parseFloat(Math.max(startSec + 0.1, endSec).toFixed(3)),
      text,
    });
  }

  return entries.map((e, i) => ({ ...e, index: i + 1 }));
}

/**
 * Parses WebVTT (.vtt) content into SrtEntry[].
 */
export function parseVtt(rawContent: string): SrtEntry[] {
  const normalized = normalizeSubtitleText(rawContent).replace(/^WEBVTT[^\n]*\n+/i, "");
  return parseSrt(normalized);
}

/**
 * Parses LRC (.lrc) lyrics content into SrtEntry[].
 */
export function parseLrc(rawContent: string): SrtEntry[] {
  const normalized = normalizeSubtitleText(rawContent);
  const lines = normalized.split("\n");
  const timedLines: { timeSec: number; text: string }[] = [];

  const tagRegex = /\[(\d{1,3}:\d{1,2}[.,]\d{1,3})\]/g;

  for (const line of lines) {
    const matches = Array.from(line.matchAll(tagRegex));
    if (matches.length === 0) continue;
    const text = line.replace(tagRegex, "").trim();
    if (!text) continue;

    for (const m of matches) {
      const sec = parseTimestamp(m[1]);
      if (sec !== null) {
        timedLines.push({ timeSec: sec, text });
      }
    }
  }

  timedLines.sort((a, b) => a.timeSec - b.timeSec);

  return timedLines.map((item, idx) => {
    const nextTime =
      idx < timedLines.length - 1
        ? Math.max(item.timeSec + 0.5, timedLines[idx + 1].timeSec - 0.05)
        : item.timeSec + 4.0;
    return {
      index: idx + 1,
      startSec: parseFloat(item.timeSec.toFixed(3)),
      endSec: parseFloat(nextTime.toFixed(3)),
      text: item.text,
    };
  });
}

/**
 * Auto-detects SRT, VTT, or LRC and parses into SrtEntry[].
 */
export function parseAnySubtitle(rawContent: string): SrtEntry[] {
  const normalized = normalizeSubtitleText(rawContent).trim();
  if (!normalized) return [];
  if (/^WEBVTT/i.test(normalized)) {
    return parseVtt(normalized);
  }
  if (!normalized.includes("-->") && /\[\d{1,3}:\d{1,2}[.,]\d{1,3}\]/.test(normalized)) {
    return parseLrc(normalized);
  }
  return parseSrt(normalized);
}

/**
 * Serializes SrtEntry[] into standard 1-indexed UTF-8 SubRip (.srt).
 */
export function serializeSrt(entries: SrtEntry[]): string {
  if (entries.length === 0) return "";
  return (
    entries
      .map((entry, idx) => {
        const start = formatSrtTimestamp(entry.startSec);
        const end = formatSrtTimestamp(Math.max(entry.startSec + 0.05, entry.endSec));
        return `${idx + 1}\n${start} --> ${end}\n${entry.text.trim()}`;
      })
      .join("\n\n") + "\n"
  );
}

/**
 * Serializes SrtEntry[] into WebVTT (.vtt).
 */
export function serializeVtt(entries: SrtEntry[]): string {
  if (entries.length === 0) return "WEBVTT\n\n";
  const body = entries
    .map((entry, idx) => {
      const start = formatVttTimestamp(entry.startSec);
      const end = formatVttTimestamp(Math.max(entry.startSec + 0.05, entry.endSec));
      return `${idx + 1}\n${start} --> ${end}\n${entry.text.trim()}`;
    })
    .join("\n\n");
  return `WEBVTT\n\n${body}\n`;
}

/**
 * Serializes SrtEntry[] into plain text (.txt).
 * By default returns a clean transcript without timestamps.
 */
export function serializeTxt(entries: SrtEntry[], includeTimestamps = false): string {
  if (entries.length === 0) return "";
  return (
    entries
      .map((entry) => {
        const clean = entry.text.replace(/\[VOCAL START\]\s*/g, "").trim();
        if (includeTimestamps) {
          return `[${formatSrtTimestamp(entry.startSec)} --> ${formatSrtTimestamp(
            entry.endSec
          )}] ${clean}`;
        }
        return clean;
      })
      .filter(Boolean)
      .join("\n") + "\n"
  );
}

/**
 * Serializes SrtEntry[] into LRC lyrics format (.lrc).
 */
export function serializeLrc(entries: SrtEntry[]): string {
  if (entries.length === 0) return "";
  return (
    entries
      .map((entry) => {
        const clean = entry.text
          .replace(/\[VOCAL START\]\s*/g, "")
          .replace(/\n+/g, " ")
          .trim();
        return `${formatLrcTimestamp(entry.startSec)} ${clean}`;
      })
      .join("\n") + "\n"
  );
}

/**
 * Shifts all subtitle timings by offsetSeconds (positive or negative).
 * Clamps timestamps to >= 0 and preserves minimum cue duration.
 */
export function shiftTimings(entries: SrtEntry[], offsetSeconds: number): SrtEntry[] {
  if (!Number.isFinite(offsetSeconds) || offsetSeconds === 0) {
    return entries.map((e, i) => ({ ...e, index: i + 1 }));
  }

  return entries.map((entry, idx) => {
    const duration = Math.max(0.2, entry.endSec - entry.startSec);
    const newStart = Math.max(0, entry.startSec + offsetSeconds);
    const newEnd = Math.max(newStart + Math.min(duration, 0.2), entry.endSec + offsetSeconds);
    return {
      ...entry,
      index: idx + 1,
      startSec: parseFloat(newStart.toFixed(3)),
      endSec: parseFloat(newEnd.toFixed(3)),
    };
  });
}

/**
 * Counts how many overlapping cues exist in the list.
 */
export function countOverlaps(entries: SrtEntry[]): number {
  let overlaps = 0;
  for (let i = 0; i < entries.length - 1; i++) {
    if (entries[i].endSec > entries[i + 1].startSec + 0.001) {
      overlaps++;
    }
  }
  return overlaps;
}

/**
 * Sorts cues by startSec, enforces minimum duration, and removes all overlaps
 * by clamping previous cue endSec to next cue startSec - minGapSec.
 */
export function fixOverlaps(entries: SrtEntry[], minGapSec = 0.02): SrtEntry[] {
  if (entries.length === 0) return [];
  const sorted = [...entries]
    .map((e) => ({ ...e }))
    .sort((a, b) => a.startSec - b.startSec);

  for (let i = 0; i < sorted.length; i++) {
    sorted[i].startSec = Math.max(0, parseFloat(sorted[i].startSec.toFixed(3)));
    sorted[i].endSec = Math.max(
      sorted[i].startSec + 0.2,
      parseFloat(sorted[i].endSec.toFixed(3))
    );

    if (i > 0) {
      const prev = sorted[i - 1];
      const curr = sorted[i];
      if (prev.endSec > curr.startSec - minGapSec) {
        const clampedPrevEnd = curr.startSec - minGapSec;
        if (clampedPrevEnd >= prev.startSec + 0.2) {
          prev.endSec = parseFloat(clampedPrevEnd.toFixed(3));
        } else {
          // Shift current cue forward slightly if previous cue was too short
          curr.startSec = parseFloat((prev.startSec + 0.2 + minGapSec).toFixed(3));
          curr.endSec = Math.max(
            curr.startSec + 0.2,
            parseFloat(curr.endSec.toFixed(3))
          );
          prev.endSec = parseFloat((prev.startSec + 0.2).toFixed(3));
        }
      }
    }
  }

  return sorted.map((e, idx) => ({ ...e, index: idx + 1 }));
}

function wrapTextToLines(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];

  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    if (!currentLine) {
      currentLine = word;
    } else if (currentLine.length + 1 + word.length <= maxChars) {
      currentLine += " " + word;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

/**
 * Counts how many cues have any line exceeding maxCharsPerLine (default 42).
 */
export function countOverlongLines(entries: SrtEntry[], maxCharsPerLine = 42): number {
  let count = 0;
  for (const entry of entries) {
    const lines = entry.text.split("\n");
    if (lines.some((l) => l.length > maxCharsPerLine)) {
      count++;
    }
  }
  return count;
}

/**
 * Splits long subtitle lines to <= maxCharsPerLine (42 chars standard for YouTube/Reels).
 * Wraps up to 2 lines per cue, and splits into consecutive timed cues if > 2 lines.
 */
export function splitLongLines(
  entries: SrtEntry[],
  maxCharsPerLine = 42
): SrtEntry[] {
  const result: SrtEntry[] = [];

  for (const entry of entries) {
    const singleLine = entry.text.replace(/\s*\n\s*/g, " ").trim();
    if (singleLine.length <= maxCharsPerLine) {
      result.push({ ...entry, text: singleLine });
      continue;
    }

    const wrapped = wrapTextToLines(singleLine, maxCharsPerLine);

    if (wrapped.length <= 2) {
      result.push({ ...entry, text: wrapped.join("\n") });
      continue;
    }

    // Group into chunks of 2 lines each and distribute time proportionally
    const chunks: string[] = [];
    for (let i = 0; i < wrapped.length; i += 2) {
      chunks.push(wrapped.slice(i, i + 2).join("\n"));
    }

    const totalChars = chunks.reduce((sum, c) => sum + c.length, 0) || 1;
    const totalDur = Math.max(0.4, entry.endSec - entry.startSec);
    let cursor = entry.startSec;

    for (let cIdx = 0; cIdx < chunks.length; cIdx++) {
      const chunk = chunks[cIdx];
      const isLast = cIdx === chunks.length - 1;
      const frac = chunk.length / totalChars;
      const chunkDur = isLast ? entry.endSec - cursor : Math.max(0.4, totalDur * frac);
      const chunkEnd = isLast
        ? Math.max(cursor + 0.2, entry.endSec)
        : Math.min(entry.endSec - 0.05, cursor + chunkDur);

      result.push({
        index: result.length + 1,
        startSec: parseFloat(cursor.toFixed(3)),
        endSec: parseFloat(Math.max(cursor + 0.2, chunkEnd).toFixed(3)),
        text: chunk,
      });

      cursor = chunkEnd + 0.02;
    }
  }

  return result.map((e, idx) => ({ ...e, index: idx + 1 }));
}

const MARKER_REGEX = /^\[(MUSIC INTRO|INSTRUMENTAL|OUTRO|BEAT DROP)/i;

/**
 * Merges consecutive short lyric cues if their combined text fits within maxChars
 * and the gap between them is <= maxGapSec. Never merges instrumental/music markers.
 */
export function mergeShortLines(
  entries: SrtEntry[],
  maxChars = 42,
  maxGapSec = 0.6
): SrtEntry[] {
  if (entries.length <= 1) return entries.map((e, i) => ({ ...e, index: i + 1 }));

  const merged: SrtEntry[] = [];
  let current = { ...entries[0] };

  for (let i = 1; i < entries.length; i++) {
    const next = entries[i];
    const currentIsMarker = MARKER_REGEX.test(current.text.trim());
    const nextIsMarker = MARKER_REGEX.test(next.text.trim());
    const gap = next.startSec - current.endSec;
    const combinedText = `${current.text.replace(/\n/g, " ").trim()} ${next.text
      .replace(/\n/g, " ")
      .trim()}`;

    if (
      !currentIsMarker &&
      !nextIsMarker &&
      gap <= maxGapSec &&
      combinedText.length <= maxChars
    ) {
      current = {
        ...current,
        endSec: Math.max(current.endSec, next.endSec),
        text: combinedText,
      };
    } else {
      merged.push(current);
      current = { ...next };
    }
  }
  merged.push(current);

  return merged.map((e, idx) => ({ ...e, index: idx + 1 }));
}
