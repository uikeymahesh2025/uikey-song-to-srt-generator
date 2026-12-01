import { AnalyzeResponse, ProcessingStage } from "./types";
import { processAudioAcousticsLocally } from "./acousticEngine";

const MAX_SUPPORTED_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB documented limit
const SUPPORTED_EXTENSIONS = [".mp3", ".wav", ".m4a", ".aac", ".ogg"];

export async function analyzeSong(
  audioFile: File,
  lyricsText: string,
  onProgress?: (stage: ProcessingStage) => void
): Promise<AnalyzeResponse> {
  const originalSizeMB = (audioFile.size / (1024 * 1024)).toFixed(2);
  const ext = "." + audioFile.name.split(".").pop()?.toLowerCase();

  // 1. Client-Side Format & Size Validation
  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    throw new Error(
      `Unsupported audio format (${ext}). Supported formats: MP3, WAV, M4A, AAC, OGG.`
    );
  }

  if (audioFile.size > MAX_SUPPORTED_SIZE_BYTES) {
    throw new Error(
      `Audio file (${originalSizeMB} MB) exceeds maximum allowed size of 50 MB.`
    );
  }

  if (!lyricsText.trim()) {
    throw new Error("Song lyrics are required to generate master sync SRT.");
  }

  // Safe Diagnostics (Never logs audio content, secrets, or API keys)
  if (typeof window !== "undefined") {
    console.info(
      `[Safe Diagnostics] Original file: ${audioFile.name} | Size: ${audioFile.size} bytes (${originalSizeMB} MB) | Type: ${audioFile.type || ext}`
    );
  }

  // 2. 100% Client-Side In-Browser Acoustic Engine
  // All audio & subtitle processing happens locally in the browser — zero files uploaded.
  return await processAudioAcousticsLocally(audioFile, lyricsText, onProgress);
}

