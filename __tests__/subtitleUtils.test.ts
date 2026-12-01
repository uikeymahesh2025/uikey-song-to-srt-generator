import { describe, it, expect } from "vitest";
import {
  parseTimestamp,
  formatSrtTimestamp,
  parseSrt,
  parseVtt,
  parseLrc,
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

describe("Subtitle Toolkit (SRT / VTT / TXT / LRC)", () => {
  it("parses SRT, VTT, and LRC timestamps accurately", () => {
    expect(parseTimestamp("00:00:05,250")).toBe(5.25);
    expect(parseTimestamp("01:02:03.450")).toBe(3723.45);
    expect(parseTimestamp("02:15.50")).toBe(135.5);
    expect(parseTimestamp("[01:30.25]")).toBe(90.25);
    expect(parseTimestamp("invalid")).toBeNull();
    expect(formatSrtTimestamp(59.9999)).toBe("00:01:00,000");
  });

  it("parses CRLF + BOM SRT and preserves Hindi Devanagari UTF-8", () => {
    const rawSrt =
      "\uFEFF1\r\n00:00:01,000 --> 00:00:04,500\r\nतेरे बिना जीना मुश्किल है\r\n\r\n2\r\n00:00:05,000 --> 00:00:08,000\r\nतुझसे ही मेरी हर सुबह है\r\n";
    const entries = parseSrt(rawSrt);
    expect(entries).toHaveLength(2);
    expect(entries[0].text).toBe("तेरे बिना जीना मुश्किल है");
    expect(entries[1].startSec).toBe(5);

    const vtt = serializeVtt(entries);
    expect(vtt.startsWith("WEBVTT")).toBe(true);
    expect(vtt).toContain("00:00:01.000 --> 00:00:04.500");
    expect(parseVtt(vtt)).toHaveLength(2);

    const txtClean = serializeTxt(entries, false);
    expect(txtClean).toBe(
      "तेरे बिना जीना मुश्किल है\nतुझसे ही मेरी हर सुबह है\n"
    );

    const lrc = serializeLrc(entries);
    expect(lrc).toContain("[00:01.00] तेरे बिना जीना मुश्किल है");
    expect(parseLrc(lrc)).toHaveLength(2);
  });

  it("shifts timings forward and backward while clamping to >= 0", () => {
    const entries = [
      { index: 1, startSec: 1.0, endSec: 3.0, text: "Line 1" },
      { index: 2, startSec: 4.0, endSec: 6.0, text: "Line 2" },
    ];
    const forward = shiftTimings(entries, 1.5);
    expect(forward[0].startSec).toBe(2.5);
    expect(forward[1].endSec).toBe(7.5);

    const backward = shiftTimings(entries, -2.0);
    expect(backward[0].startSec).toBe(0);
    expect(backward[0].endSec).toBe(1.0);
    expect(backward[1].startSec).toBe(2.0);
  });

  it("detects and fixes overlapping timestamps", () => {
    const overlapping = [
      { index: 1, startSec: 1.0, endSec: 5.0, text: "First" },
      { index: 2, startSec: 4.0, endSec: 7.0, text: "Second" },
    ];
    expect(countOverlaps(overlapping)).toBe(1);
    const fixed = fixOverlaps(overlapping);
    expect(countOverlaps(fixed)).toBe(0);
    expect(fixed[0].endSec).toBeLessThan(fixed[1].startSec);
  });

  it("splits long lines to max 42 characters for YouTube/Reels", () => {
    const longEntries = [
      {
        index: 1,
        startSec: 0,
        endSec: 6.0,
        text: "This is a very long subtitle line that definitely exceeds the forty two character YouTube standard limit",
      },
    ];
    expect(countOverlongLines(longEntries, 42)).toBe(1);
    const split = splitLongLines(longEntries, 42);
    expect(countOverlongLines(split, 42)).toBe(0);
    expect(split.length).toBeGreaterThanOrEqual(1);
    expect(serializeSrt(split)).toContain("1\n");
  });

  it("merges short consecutive lyric lines without merging instrumental markers", () => {
    const shortEntries = [
      { index: 1, startSec: 0, endSec: 2.0, text: "[MUSIC INTRO]" },
      { index: 2, startSec: 2.1, endSec: 3.0, text: "Hello" },
      { index: 3, startSec: 3.2, endSec: 4.5, text: "world" },
    ];
    const merged = mergeShortLines(shortEntries, 42, 0.6);
    expect(merged).toHaveLength(2);
    expect(merged[0].text).toBe("[MUSIC INTRO]");
    expect(merged[1].text).toBe("Hello world");
  });
});
