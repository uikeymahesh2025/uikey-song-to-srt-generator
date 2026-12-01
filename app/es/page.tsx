import type { Metadata } from "next";
import { StudioWorkspace } from "@/components/StudioWorkspace";

export const metadata: Metadata = {
  title: "UIKEY SRT | Generador y Editor de Subtítulos SRT Online Gratis",
  description:
    "Genera, edita, sincroniza y convierte subtítulos SRT, VTT, TXT y LRC 100% en tu navegador sin subir archivos.",
  alternates: {
    canonical: "https://uikeysrt.vercel.app/es",
    languages: {
      en: "https://uikeysrt.vercel.app/",
      es: "https://uikeysrt.vercel.app/es",
      de: "https://uikeysrt.vercel.app/de",
      hi: "https://uikeysrt.vercel.app/hi",
      "x-default": "https://uikeysrt.vercel.app/",
    },
  },
};

export default function SpanishPage() {
  return <StudioWorkspace locale="es" />;
}
