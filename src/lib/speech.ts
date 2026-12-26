"use client";

export interface VoiceOption {
  name: string;
  lang: string;
  localService: boolean;
  isNatural: boolean;
}

const NATURAL_KEYWORDS = ["natural", "online", "neural", "google", "samantha", "aria", "jenny", "guy", "daniel", "karen"];

function scoreVoice(v: SpeechSynthesisVoice): number {
  const lower = v.name.toLowerCase();
  let score = 0;
  if (lower.includes("natural") || lower.includes("neural")) score += 50;
  if (lower.includes("online")) score += 30;
  if (lower.includes("google")) score += 25;
  if (lower.includes("aria") || lower.includes("jenny") || lower.includes("guy")) score += 20;
  if (lower.includes("samantha") || lower.includes("daniel") || lower.includes("karen")) score += 15;
  if (v.lang.toLowerCase() === "en-us") score += 10;
  else if (v.lang.toLowerCase() === "en-gb") score += 9;
  else if (v.lang.toLowerCase().startsWith("en")) score += 5;
  if (lower.includes("david") || lower.includes("mark") || lower.includes("zira")) score -= 10;
  return score;
}

export function getEnglishVoices(): VoiceOption[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const all = window.speechSynthesis.getVoices();
  const english = all.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const sorted = [...english].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return sorted.map((v) => ({
    name: v.name,
    lang: v.lang,
    localService: v.localService,
    isNatural: NATURAL_KEYWORDS.some((kw) => v.name.toLowerCase().includes(kw)),
  }));
}

export function stopSpeaking(): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
}

export function speakText(
  text: string,
  preferredVoiceName?: string,
  onStart?: () => void,
  onEnd?: () => void,
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.98;
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const selected =
    (preferredVoiceName ? voices.find((v) => v.name === preferredVoiceName) : undefined) ||
    voices
      .filter((v) => v.lang.toLowerCase().startsWith("en"))
      .sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];

  if (selected) {
    utterance.voice = selected;
    utterance.lang = selected.lang;
  }

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function startVoiceInput(
  onResult: (transcript: string) => void,
  onEnd: () => void,
): (() => void) | null {
  if (typeof window === "undefined") {
    onEnd();
    return null;
  }
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!RecognitionCtor) {
    onEnd();
    return null;
  }
  const recognition = new RecognitionCtor();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript?.trim();
    if (transcript) onResult(transcript);
  };
  recognition.onerror = () => onEnd();
  recognition.onend = () => onEnd();
  recognition.start();
  return () => recognition.stop();
}
