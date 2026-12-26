import { LanguageCode } from "@/types/storyboard";

export const UI_STRINGS: Record<
  LanguageCode,
  {
    tagline: string;
    studio: string;
    pricing: string;
    status: string;
    askPlaceholder: string;
    generateBtn: string;
    generating: string;
    play: string;
    pause: string;
    prev: string;
    next: string;
    voiceOn: string;
    voiceOff: string;
    playCardsTitle: string;
    exercisesTitle: string;
    submitQuiz: string;
    viewReport: string;
    stepOf: (cur: number, total: number) => string;
    cachedBadge: string;
    seededBadge: string;
  }
> = {
  en: {
    tagline: "Animated AI Whiteboard · Tutor Avatar · Play Cards",
    studio: "Studio",
    pricing: "Pricing",
    status: "Status",
    askPlaceholder: "Ask any topic (e.g. Recursion, Photosynthesis, JWT Auth)...",
    generateBtn: "Animate Lesson",
    generating: "Drawing...",
    play: "Auto-Play",
    pause: "Pause",
    prev: "Prev",
    next: "Next",
    voiceOn: "Voice On",
    voiceOff: "Voice Off",
    playCardsTitle: "Interactive Play Cards",
    exercisesTitle: "Quick Mastery Check",
    submitQuiz: "Save Mastery Report",
    viewReport: "Open Shareable Report",
    stepOf: (c, t) => `Step ${c} of ${t}`,
    cachedBadge: "Cached · 0 API calls",
    seededBadge: "Hero Demo",
  },
};
