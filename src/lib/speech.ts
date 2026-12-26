"use client";

let currentAudio: HTMLAudioElement | null = null;
let currentObjectUrl: string | null = null;
let activeRequestId = 0;

export function stopSpeaking(): void {
  activeRequestId += 1;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.src = "";
    currentAudio = null;
  }
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
}

export function speakText(
  text: string,
  onStart?: () => void,
  onEnd?: () => void,
): void {
  const cleaned = text.trim();
  if (typeof window === "undefined" || !cleaned) {
    onEnd?.();
    return;
  }

  stopSpeaking();
  const reqId = activeRequestId;

  void (async () => {
    try {
      const res = await fetch("/api/py/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleaned }),
      });
      if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
      const blob = await res.blob();
      if (reqId !== activeRequestId) return;

      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      currentObjectUrl = url;
      currentAudio = audio;

      audio.onplay = () => {
        if (reqId === activeRequestId) onStart?.();
      };
      audio.onended = () => {
        if (reqId === activeRequestId) {
          stopSpeaking();
          onEnd?.();
        }
      };
      audio.onerror = () => {
        if (reqId === activeRequestId) {
          stopSpeaking();
          onEnd?.();
        }
      };

      await audio.play();
    } catch {
      if (reqId === activeRequestId) {
        onEnd?.();
      }
    }
  })();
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
  recognition.lang = "en-GB";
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
