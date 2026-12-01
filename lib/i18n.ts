export type Locale = "en" | "es" | "de" | "hi";

export interface LocaleStrings {
  code: Locale;
  label: string;
  href: string;
  privacyBadge: string;
  heroEyebrow: string;
  heroTitle: string;
  heroDesc: string;
  demoCta: string;
  modeGenerate: string;
  modeEditImport: string;
  importTitle: string;
  importDesc: string;
  importBtn: string;
  importPlaceholder: string;
  loadImportedBtn: string;
  guideHeading: string;
  guideParagraphs: string[];
  faqHeading: string;
  faqs: { q: string; a: string }[];
  footerPrivacy: string;
}

export const LOCALES: Record<Locale, LocaleStrings> = {
  en: {
    code: "en",
    label: "English",
    href: "/",
    privacyBadge:
      "100% Private: All subtitle processing happens locally in your browser — zero files uploaded.",
    heroEyebrow: "Acoustic AI & Subtitle Studio",
    heroTitle: "Generate, Edit, Sync & Convert SRT Subtitles in Your Browser",
    heroDesc:
      "Align song lyrics to vocal waveforms, fix overlapping timestamps, shift timings (+/- ms), wrap lines to 42 chars, and export .SRT, .VTT, .TXT & .LRC with full Hindi Devanagari & Unicode support.",
    demoCta: "⚡ Try 1-Click Demo",
    modeGenerate: "Generate from Audio + Lyrics",
    modeEditImport: "Edit / Sync / Convert SRT",
    importTitle: "Import or Paste Existing Subtitles (.SRT, .VTT, .LRC)",
    importDesc:
      "Upload a subtitle file from your device or paste raw SRT/VTT/LRC text below to edit timings, fix overlaps, shift sync, or convert formats.",
    importBtn: "Upload .SRT / .VTT / .LRC",
    importPlaceholder:
      "1\n00:00:01,000 --> 00:00:04,500\nPaste your SRT, VTT, or LRC subtitles here...",
    loadImportedBtn: "Open in Subtitle Studio",
    guideHeading: "How to Edit, Sync & Convert SRT Subtitles Online",
    guideParagraphs: [
      "Creating accurate subtitles for YouTube videos, Instagram Reels, music videos, and online courses requires clean timing, readable line lengths, and reliable UTF-8 character encoding. With UIKEY SRT Studio, every step—from acoustic vocal alignment to final format conversion—runs 100% locally inside your web browser using the Web Audio API. Your audio, video, and lyric files never leave your device, ensuring complete privacy and zero upload delays.",
      "To generate a brand-new Master Sync SRT from a song, upload your MP3, WAV, M4A, AAC, or OGG file in Step 1 and paste your lyrics in Step 2. Our client-side acoustic engine isolates center-panned vocal formants (260 Hz – 3200 Hz) from stereo instruments, automatically marking [MUSIC INTRO], [INSTRUMENTAL | NO VOCAL] interludes, and [OUTRO] cues while preserving Hindi Devanagari, Hinglish, and international Unicode scripts.",
      "Already have an existing subtitle file that is out of sync? Switch to the Edit / Sync / Convert SRT tab to upload or paste any .SRT, .VTT, or .LRC file. Use the Sync Offset controls to shift all timestamps forward or backward by exact seconds or milliseconds in a single click. You can also run our Smart Subtitle Cleaner to fix overlapping cues, merge short fragments, or automatically wrap long lines to the 42-character YouTube and Reels standard.",
      "For frame-accurate verification, load a local video or audio file inside the preview player to watch live overlaid subtitles and click Set In or Set Out to stamp timestamps in real time. When finished, export your work as UTF-8 .SRT (with BOM for Windows and VLC compatibility), WebVTT (.VTT) for web players, clean or timed .TXT transcripts, or synced .LRC lyrics.",
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      {
        q: "Are my audio, video, or subtitle files uploaded to a server?",
        a: "No. All acoustic analysis, timestamp shifting, overlap fixing, and format conversion happen 100% locally in your browser. Zero files are uploaded or stored on any server.",
      },
      {
        q: "Does UIKEY SRT support Hindi Devanagari and other Unicode languages?",
        a: "Yes. All exports use full UTF-8 encoding (with a UTF-8 BOM for .SRT files) so Hindi, Spanish, German, Arabic, Japanese, and emoji characters render cleanly in VLC, Premiere Pro, CapCut, and YouTube.",
      },
      {
        q: "How do I fix subtitles that appear too early or too late?",
        a: "Open your subtitle file in the Studio, enter the offset in seconds (e.g. 0.500 or 1.250), and click +Shift or -Shift (or use the quick -1.0s to +1.0s buttons) to re-sync every cue instantly.",
      },
      {
        q: "What formats can I convert my SRT file into?",
        a: "You can export and convert subtitles into SubRip (.SRT), WebVTT (.VTT), clean plain text (.TXT without timestamps), timed .TXT, and synced lyrics (.LRC).",
      },
    ],
    footerPrivacy:
      "100% Private: All subtitle processing happens locally in your browser — zero files uploaded.",
  },
  es: {
    code: "es",
    label: "Español",
    href: "/es",
    privacyBadge:
      "100% Privado: Todo el procesamiento de subtítulos ocurre localmente en tu navegador — cero archivos subidos.",
    heroEyebrow: "Estudio Acústico de Subtítulos",
    heroTitle: "Genera, Edita, Sincroniza y Convierte Subtítulos SRT Online",
    heroDesc:
      "Alinea letras con audio, corrige solapamientos, desplaza tiempos (+/- ms), ajusta líneas a 42 caracteres y exporta a .SRT, .VTT, .TXT y .LRC con soporte UTF-8 completo.",
    demoCta: "⚡ Probar Demo",
    modeGenerate: "Generar desde Audio + Letra",
    modeEditImport: "Editar / Sincronizar / Convertir SRT",
    importTitle: "Importar o Pegar Subtítulos (.SRT, .VTT, .LRC)",
    importDesc:
      "Sube un archivo de subtítulos desde tu dispositivo o pega el texto SRT/VTT/LRC para editar tiempos, corregir solapamientos o convertir formatos.",
    importBtn: "Subir .SRT / .VTT / .LRC",
    importPlaceholder:
      "1\n00:00:01,000 --> 00:00:04,500\nPega tus subtítulos SRT, VTT o LRC aquí...",
    loadImportedBtn: "Abrir en el Estudio",
    guideHeading: "Cómo Editar, Sincronizar y Convertir Subtítulos SRT Online",
    guideParagraphs: [
      "Crear subtítulos precisos para YouTube, Instagram Reels y videos musicales requiere una sincronización exacta, líneas legibles y codificación UTF-8 limpia. Con UIKEY SRT Studio, todo el procesamiento se realiza 100% localmente en tu navegador mediante la API Web Audio, sin subir archivos a ningún servidor.",
      "Para generar un SRT desde una canción, sube tu archivo MP3, WAV, M4A, AAC u OGG y pega la letra. El motor acústico detecta pausas instrumentales y entradas vocales conservando cualquier idioma Unicode.",
      "Si ya tienes un archivo .SRT, .VTT o .LRC desfasado, usa la pestaña Editar / Sincronizar / Convertir para desplazar todos los tiempos (+/- segundos), eliminar solapamientos o dividir líneas largas a 42 caracteres.",
      "También puedes cargar un video o audio local para previsualizar los subtítulos en vivo y marcar tiempos en tiempo real, y luego exportar en .SRT, .VTT, .TXT o .LRC.",
    ],
    faqHeading: "Preguntas Frecuentes",
    faqs: [
      {
        q: "¿Se suben mis archivos de audio o subtítulos a un servidor?",
        a: "No. Todo el procesamiento ocurre localmente en tu navegador con cero subidas al servidor.",
      },
      {
        q: "¿Es compatible con español, acentos, ñ y otros idiomas Unicode?",
        a: "Sí. Todas las exportaciones usan codificación UTF-8 completa para garantizar compatibilidad total.",
      },
      {
        q: "¿Cómo corrijo subtítulos adelantados o atrasados?",
        a: "Usa la herramienta de desplazamiento (Sync Offset) para mover todos los tiempos hacia adelante o atrás en milisegundos con un clic.",
      },
      {
        q: "¿A qué formatos puedo convertir mi archivo SRT?",
        a: "Puedes exportar a .SRT, WebVTT (.VTT), .TXT limpio, .TXT con tiempos y letras .LRC.",
      },
    ],
    footerPrivacy:
      "100% Privado: Procesamiento local en tu navegador — cero archivos subidos.",
  },
  de: {
    code: "de",
    label: "Deutsch",
    href: "/de",
    privacyBadge:
      "100% Privat: Die gesamte Untertitel-Verarbeitung erfolgt lokal in Ihrem Browser — null Uploads.",
    heroEyebrow: "Akustik-KI & Untertitel-Studio",
    heroTitle: "SRT-Untertitel Online Erstellen, Bearbeiten, Synchronisieren & Konvertieren",
    heroDesc:
      "Synchronisieren Sie Songtexte mit Audio, beheben Sie Überlappungen, verschieben Sie Timings (+/- ms) und exportieren Sie .SRT, .VTT, .TXT & .LRC in UTF-8.",
    demoCta: "⚡ Demo Testen",
    modeGenerate: "Aus Audio + Text generieren",
    modeEditImport: "SRT Bearbeiten / Sync / Konvertieren",
    importTitle: "Vorhandene Untertitel Importieren (.SRT, .VTT, .LRC)",
    importDesc:
      "Laden Sie eine Untertiteldatei hoch oder fügen Sie SRT/VTT/LRC-Text ein, um Timings zu korrigieren, Überlappungen zu entfernen oder Formate zu konvertieren.",
    importBtn: ".SRT / .VTT / .LRC hochladen",
    importPlaceholder:
      "1\n00:00:01,000 --> 00:00:04,500\nSRT-, VTT- oder LRC-Untertitel hier einfügen...",
    loadImportedBtn: "Im Studio öffnen",
    guideHeading: "SRT-Untertitel Online Bearbeiten, Synchronisieren & Konvertieren",
    guideParagraphs: [
      "Präzise Untertitel für YouTube, Reels und Musikvideos erfordern exaktes Timing, gut lesbare Zeilenlängen und sauberes UTF-8. UIKEY SRT Studio arbeitet zu 100% lokal in Ihrem Browser über die Web Audio API — ohne Server-Uploads.",
      "Laden Sie eine Audiodatei (MP3, WAV, M4A, AAC, OGG) hoch und fügen Sie den Text ein, um automatisch synchronisierte SRT-Dateien inklusive Instrumental-Pausen zu erzeugen.",
      "Mit dem integrierten Editor können Sie bestehende .SRT-, .VTT- oder .LRC-Dateien importieren, Zeitversatz (+/- ms) korrigieren, Überlappungen beheben und lange Zeilen auf maximal 42 Zeichen umbrechen.",
      "Laden Sie optional ein lokales Video zur Live-Vorschau und exportieren Sie das Ergebnis als .SRT, .VTT, .TXT oder .LRC.",
    ],
    faqHeading: "Häufig gestellte Fragen",
    faqs: [
      {
        q: "Werden meine Dateien auf einen Server hochgeladen?",
        a: "Nein. Alle Berechnungen laufen vollständig lokal in Ihrem Browser ab.",
      },
      {
        q: "Werden Umlaute (ä, ö, ü, ß) und Unicode unterstützt?",
        a: "Ja, alle Exporte nutzen vollständiges UTF-8 für maximale Kompatibilität.",
      },
      {
        q: "Wie verschiebe ich asynchrone Untertitel?",
        a: "Nutzen Sie die Sync-Offset-Buttons (-1.0s bis +1.0s oder benutzerdefiniert), um alle Zeitstempel sofort anzupassen.",
      },
      {
        q: "Welche Exportformate werden unterstützt?",
        a: "SubRip (.SRT), WebVTT (.VTT), reiner Text (.TXT), zeitgestempelter Text und .LRC.",
      },
    ],
    footerPrivacy:
      "100% Privat: Lokale Verarbeitung im Browser — keine Dateien hochgeladen.",
  },
  hi: {
    code: "hi",
    label: "हिन्दी",
    href: "/hi",
    privacyBadge:
      "100% प्राइवेट: सभी सबटाइटल प्रोसेसिंग आपके ब्राउज़र में लोकल होती है — कोई फ़ाइल सर्वर पर अपलोड नहीं होती।",
    heroEyebrow: "एकॉस्टिक AI और सबटाइटल स्टूडियो",
    heroTitle: "ऑनलाइन SRT सबटाइटल बनाएं, एडिट करें, सिंक करें और कन्वर्ट करें",
    heroDesc:
      "गाने के बोल को वोकल वेवफॉर्म से सिंक करें, ओवरलैपिंग टाइमिंग ठीक करें, टाइम शिफ्ट (+/- ms) करें, 42 अक्षरों में लाइन तोड़ें और हिंदी देवनागरी UTF-8 के साथ .SRT, .VTT, .TXT और .LRC में डाउनलोड करें।",
    demoCta: "⚡ 1-क्लिक डेमो चलाएं",
    modeGenerate: "ऑडियो + लिरिक्स से SRT बनाएं",
    modeEditImport: "SRT एडिट / सिंक / कन्वर्ट करें",
    importTitle: "मौजूदा सबटाइटल इम्पोर्ट या पेस्ट करें (.SRT, .VTT, .LRC)",
    importDesc:
      "अपनी डिवाइस से सबटाइटल फ़ाइल अपलोड करें या नीचे SRT/VTT/LRC टेक्स्ट पेस्ट करके टाइमिंग एडिट और फॉर्मेट कन्वर्ट करें।",
    importBtn: ".SRT / .VTT / .LRC अपलोड करें",
    importPlaceholder:
      "1\n00:00:01,000 --> 00:00:04,500\nयहाँ अपना SRT, VTT या LRC सबटाइटल पेस्ट करें...",
    loadImportedBtn: "सबटाइटल स्टूडियो में खोलें",
    guideHeading: "ऑनलाइन SRT सबटाइटल एडिट, सिंक और कन्वर्ट कैसे करें",
    guideParagraphs: [
      "YouTube वीडियो, Instagram Reels और म्यूज़िक वीडियो के लिए सटीक सबटाइटल बनाना अब बेहद आसान है। UIKEY SRT Studio पूरी तरह से आपके ब्राउज़र के अंदर लोकल काम करता है — आपकी कोई भी ऑडियो या वीडियो फ़ाइल सर्वर पर अपलोड नहीं होती।",
      "नया SRT बनाने के लिए अपना MP3, WAV, M4A, AAC या OGG ऑडियो चुनें और गाने के बोल पेस्ट करें। हमारा इंजन वोकल और [INSTRUMENTAL | NO VOCAL] हिस्सों को अपने आप अलग करके सटीक टाइमस्टैम्प तैयार करता है और हिंदी देवनागरी व हिंग्लिश को 100% सुरक्षित रखता है।",
      "यदि आपके पास पहले से कोई .SRT, .VTT या .LRC फ़ाइल है, तो एडिट/सिंक टैब में जाकर +/- सेकंड शिफ्ट से टाइमिंग आगे-पीछे करें, ओवरलैप ठीक करें और लंबी लाइनों को 42 अक्षरों के मानक में विभाजित करें।",
      "अंत में आप अपना सबटाइटल .SRT (UTF-8 BOM), WebVTT (.VTT), सादा .TXT या .LRC लिरिक्स फॉर्मेट में एक क्लिक में डाउनलोड कर सकते हैं।",
    ],
    faqHeading: "अक्सर पूछे जाने वाले प्रश्न (FAQ)",
    faqs: [
      {
        q: "क्या मेरी ऑडियो या वीडियो फ़ाइल सर्वर पर अपलोड होती है?",
        a: "नहीं। सभी प्रोसेसिंग आपके ब्राउज़र में लोकल होती है — ज़ीरो सर्वर अपलोड।",
      },
      {
        q: "क्या हिंदी देवनागरी और अन्य भाषाएं सही से एक्सपोर्ट होती हैं?",
        a: "हाँ, .SRT फ़ाइलों में UTF-8 BOM शामिल होता है ताकि VLC, Premiere Pro और YouTube पर हिंदी अक्षर बिल्कुल साफ दिखें।",
      },
      {
        q: "अगर सबटाइटल वीडियो से आगे या पीछे चल रहे हों तो क्या करें?",
        a: "Sync Offset टूल में सेकंड डालें और +Shift या -Shift दबाकर एक क्लिक में पूरे सबटाइटल को सिंक करें।",
      },
      {
        q: "मैं SRT को किन फॉर्मेट में बदल सकता हूँ?",
        a: "आप .SRT, .VTT (WebVTT), .TXT (बिना टाइमस्टैम्प और टाइमस्टैम्प सहित) और .LRC में कन्वर्ट कर सकते हैं।",
      },
    ],
    footerPrivacy:
      "100% प्राइवेट: सभी प्रोसेसिंग आपके ब्राउज़र में लोकल होती है — कोई फ़ाइल अपलोड नहीं।",
  },
};
