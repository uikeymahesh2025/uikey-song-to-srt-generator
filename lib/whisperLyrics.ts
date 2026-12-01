import { SrtEntry } from "./acousticEngine";
import { serializeSrt } from "./subtitleUtils";

export interface WhisperProgress {
  status: "loading_model" | "decoding" | "transcribing" | "done";
  progress?: number;
  message: string;
}

export interface WhisperChunk {
  timestamp: [number, number | null];
  text: string;
}

export interface ExtractLyricsResult {
  text: string;
  chunks: WhisperChunk[];
  srt: string;
  duration: number;
}

/**
 * Decodes an uploaded audio File (MP3, WAV, M4A, AAC, OGG) into a 16kHz mono Float32Array
 * locally in the browser using Web Audio API.
 */
export async function decodeAudioTo16kMono(
  file: File
): Promise<{ audio: Float32Array; duration: number }> {
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) {
    throw new Error("Web Audio API is not supported in this browser.");
  }

  const audioCtx = new AudioCtx();
  let decoded: AudioBuffer;
  try {
    decoded = await audioCtx.decodeAudioData(arrayBuffer);
  } finally {
    if (audioCtx.state !== "closed") {
      await audioCtx.close();
    }
  }

  const targetSampleRate = 16000;
  const targetLength = Math.max(
    1,
    Math.ceil(decoded.duration * targetSampleRate)
  );
  const offlineCtx = new OfflineAudioContext(
    1,
    targetLength,
    targetSampleRate
  );

  const source = offlineCtx.createBufferSource();
  source.buffer = decoded;
  source.connect(offlineCtx.destination);
  source.start(0);

  const rendered = await offlineCtx.startRendering();
  return {
    audio: rendered.getChannelData(0),
    duration: decoded.duration,
  };
}

/**
 * Converts Whisper timestamp chunks into clean SrtEntry[] with no overlaps.
 */
export function chunksToSrtEntries(
  chunks: WhisperChunk[],
  totalDuration: number
): SrtEntry[] {
  const entries: SrtEntry[] = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const cleanText = chunk.text.trim();
    if (!cleanText) continue;

    const startSec = Math.max(0, chunk.timestamp?.[0] ?? 0);
    const nextStart = chunks[i + 1]?.timestamp?.[0];
    const rawEnd =
      chunk.timestamp?.[1] ??
      (typeof nextStart === "number" ? nextStart - 0.05 : startSec + 3.0);
    const endSec = Math.min(
      totalDuration > 0 ? totalDuration : rawEnd + 1,
      Math.max(startSec + 0.3, rawEnd)
    );

    entries.push({
      index: entries.length + 1,
      startSec: parseFloat(startSec.toFixed(3)),
      endSec: parseFloat(endSec.toFixed(3)),
      text: cleanText,
    });
  }

  return entries;
}

type PipelineFn = (
  task: string,
  model: string,
  options?: Record<string, unknown>
) => Promise<
  (
    audio: Float32Array,
    options?: Record<string, unknown>
  ) => Promise<{ text: string; chunks?: WhisperChunk[] }>
>;

const transcriberCache = new Map<
  string,
  Awaited<ReturnType<PipelineFn>>
>();

/**
 * Runs 100% client-side Whisper AI speech/lyrics extraction in the browser.
 * Zero files are uploaded to any server.
 */
export async function extractLyricsFromAudio(
  file: File,
  options?: {
    language?: string;
    modelSize?: "tiny" | "base";
    onProgress?: (info: WhisperProgress) => void;
  }
): Promise<ExtractLyricsResult> {
  const { language = "auto", modelSize = "tiny", onProgress } = options || {};

  onProgress?.({
    status: "decoding",
    message: "Decoding audio locally to 16kHz waveform...",
  });

  const { audio, duration } = await decodeAudioTo16kMono(file);

  const modelId =
    modelSize === "base" ? "Xenova/whisper-base" : "Xenova/whisper-tiny";

  let transcriber = transcriberCache.get(modelId);

  if (!transcriber) {
    onProgress?.({
      status: "loading_model",
      progress: 0,
      message: `Loading in-browser AI model (${modelSize})... First run downloads once & caches locally.`,
    });

    // Dynamic ESM import from CDN at runtime (bypasses Next.js SSR/webpack bundling)
    const importExternal = new Function(
      "url",
      "return import(url)"
    ) as (url: string) => Promise<{
      pipeline: PipelineFn;
      env: { allowLocalModels: boolean };
    }>;

    const transformers = await importExternal(
      "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0"
    );
    transformers.env.allowLocalModels = false;

    transcriber = await transformers.pipeline(
      "automatic-speech-recognition",
      modelId,
      {
        dtype: "q8",
        device: "wasm",
        progress_callback: (evt: {
          status?: string;
          progress?: number;
          file?: string;
        }) => {
          if (evt.status === "progress" && typeof evt.progress === "number") {
            onProgress?.({
              status: "loading_model",
              progress: Math.round(evt.progress),
              message: `Downloading AI model (${Math.round(evt.progress)}%)...`,
            });
          }
        },
      }
    );

    transcriberCache.set(modelId, transcriber);
  }

  onProgress?.({
    status: "transcribing",
    message: "Extracting lyrics & timestamps from audio...",
  });

  const transcribeOptions: Record<string, unknown> = {
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: true,
    task: "transcribe",
  };

  if (language && language !== "auto") {
    transcribeOptions.language = language;
  }

  const output = await transcriber(audio, transcribeOptions);

  const chunks: WhisperChunk[] = Array.isArray(output.chunks)
    ? output.chunks
    : [{ timestamp: [0, duration], text: output.text || "" }];

  const lines = chunks
    .map((c) => c.text.trim())
    .filter((t) => t.length > 0);

  const extractedText =
    lines.length > 0 ? lines.join("\n") : (output.text || "").trim();

  const entries = chunksToSrtEntries(chunks, duration);
  const srt = serializeSrt(entries);

  onProgress?.({
    status: "done",
    progress: 100,
    message: `Extracted ${lines.length || 1} lyric lines successfully!`,
  });

  return {
    text: extractedText,
    chunks,
    srt,
    duration,
  };
}
