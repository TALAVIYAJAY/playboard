"use client";

import { Play } from "lucide-react";

import { VoiceOption } from "@/lib/speech";
import { AvatarMood, AvatarPersonaId } from "@/types/storyboard";

const PERSONAS: Record<
  AvatarPersonaId,
  { name: string; role: string; bg: string; accent: string; skin: string; hair: string }
> = {
  nova: {
    name: "Nova",
    role: "Friendly Mentor",
    bg: "from-indigo-600 to-violet-600",
    accent: "#6366f1",
    skin: "#fde6c4",
    hair: "#1e1b4b",
  },
  atlas: {
    name: "Atlas",
    role: "Exam Coach",
    bg: "from-emerald-600 to-teal-600",
    accent: "#10b981",
    skin: "#f3cfb0",
    hair: "#0f172a",
  },
  milo: {
    name: "Milo",
    role: "ELI5 Buddy",
    bg: "from-amber-500 to-orange-500",
    accent: "#f59e0b",
    skin: "#e8be9e",
    hair: "#451a03",
  },
};

const MOOD_LABEL: Record<AvatarMood, { label: string; badge: string }> = {
  explaining: { label: "Explaining", badge: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  thinking: { label: "Analyzing", badge: "bg-amber-50 text-amber-700 ring-amber-200" },
  cheering: { label: "Great Job!", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  curious: { label: "Think About This", badge: "bg-sky-50 text-sky-700 ring-sky-200" },
  warning: { label: "Watch Out!", badge: "bg-rose-50 text-rose-700 ring-rose-200" },
};

interface TutorAvatarProps {
  persona: AvatarPersonaId;
  onPersonaChange: (id: AvatarPersonaId) => void;
  mood: AvatarMood;
  speaking: boolean;
  message: string;
  voices: VoiceOption[];
  selectedVoice: string;
  onVoiceChange: (name: string) => void;
  onPreviewVoice: (name: string) => void;
}

export function TutorAvatar({
  persona,
  onPersonaChange,
  mood,
  speaking,
  message,
  voices,
  selectedVoice,
  onVoiceChange,
  onPreviewVoice,
}: TutorAvatarProps) {
  const cfg = PERSONAS[persona];
  const moodCfg = MOOD_LABEL[mood];

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Persona Switcher */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          AI Tutor Avatar
        </span>
        <div className="flex gap-1">
          {(Object.keys(PERSONAS) as AvatarPersonaId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onPersonaChange(id)}
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition ${
                persona === id
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {PERSONAS[id].name}
            </button>
          ))}
        </div>
      </div>

      {/* Animated SVG Stage */}
      <div
        className={`relative mt-4 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br ${cfg.bg} p-6 text-white shadow-inner`}
      >
        {/* Speaking Ripple Ring */}
        {speaking && (
          <span className="absolute h-28 w-28 animate-ping rounded-full bg-white/25" />
        )}

        <svg
          viewBox="0 0 120 120"
          className={`relative z-10 h-28 w-28 transition-transform duration-300 ${
            mood === "cheering" ? "-translate-y-1 scale-105" : ""
          } ${speaking ? "animate-bounce" : ""}`}
          style={speaking ? { animationDuration: "1.4s" } : undefined}
          aria-label={`${cfg.name} avatar`}
        >
          {/* Soft backdrop halo */}
          <circle cx="60" cy="60" r="54" fill="rgba(255,255,255,0.16)" />
          {/* Shoulders */}
          <path
            d="M26 106 C26 84, 94 84, 94 106 Z"
            fill="rgba(255,255,255,0.92)"
          />
          {/* Head */}
          <circle cx="60" cy="56" r="30" fill={cfg.skin} />
          {/* Hair cap */}
          <path
            d="M30 52 C30 28, 90 28, 90 52 C84 40, 36 40, 30 52 Z"
            fill={cfg.hair}
          />
          {/* Glasses for Atlas */}
          {persona === "atlas" && (
            <g stroke="#0f172a" strokeWidth="2.5" fill="none">
              <rect x="41" y="50" width="15" height="10" rx="3" />
              <rect x="64" y="50" width="15" height="10" rx="3" />
              <line x1="56" y1="55" x2="64" y2="55" />
            </g>
          )}
          {/* Eyes */}
          <circle cx="49" cy="55" r={mood === "warning" ? 3.8 : 3.2} fill="#0f172a" />
          <circle cx="71" cy="55" r={mood === "warning" ? 3.8 : 3.2} fill="#0f172a" />
          <circle cx="50.2" cy="53.8" r="1" fill="#ffffff" />
          <circle cx="72.2" cy="53.8" r="1" fill="#ffffff" />
          {/* Eyebrows */}
          {mood === "thinking" && (
            <path d="M43 46 L54 44 M66 44 L77 47" stroke={cfg.hair} strokeWidth="2.2" strokeLinecap="round" />
          )}
          {mood === "warning" && (
            <path d="M43 45 L54 48 M77 45 L66 48" stroke={cfg.hair} strokeWidth="2.2" strokeLinecap="round" />
          )}
          {/* Mouth */}
          {speaking ? (
            <ellipse cx="60" cy="70" rx="7" ry="5" fill="#be123c" />
          ) : mood === "cheering" ? (
            <path d="M49 67 Q60 79 71 67 Z" fill="#be123c" />
          ) : mood === "warning" ? (
            <path d="M51 73 Q60 66 69 73" stroke="#0f172a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          ) : mood === "thinking" || mood === "curious" ? (
            <line x1="53" y1="71" x2="67" y2="69" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />
          ) : (
            <path d="M50 68 Q60 76 70 68" stroke="#0f172a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          )}
          {/* Cheek blush */}
          <circle cx="40" cy="64" r="3.5" fill="rgba(244,63,94,0.22)" />
          <circle cx="80" cy="64" r="3.5" fill="rgba(244,63,94,0.22)" />
        </svg>

        <div className="relative z-10 mt-2 text-center">
          <p className="text-sm font-bold tracking-tight">{cfg.name}</p>
          <p className="text-xs text-white/80">{cfg.role}</p>
        </div>
      </div>

      {/* Mood & Speech Bubble */}
      <div className="mt-4 flex items-center justify-between">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${moodCfg.badge}`}>
          {moodCfg.label}
        </span>
        {speaking && (
          <span className="text-xs font-medium text-indigo-600">● Speaking...</span>
        )}
      </div>

      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
        “{message}”
      </div>

      {/* Browser Voice Selector & Audition Button */}
      {voices.length > 0 && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="tutor-voice-select"
              className="text-[11px] font-semibold uppercase tracking-wide text-slate-500"
            >
              Tutor Voice ({voices.length})
            </label>
            <button
              type="button"
              onClick={() => onPreviewVoice(selectedVoice)}
              className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              <Play className="h-3 w-3" />
              Test
            </button>
          </div>
          <select
            id="tutor-voice-select"
            value={selectedVoice}
            onChange={(e) => onVoiceChange(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            {voices.map((v) => (
              <option key={v.name} value={v.name}>
                {v.isNatural ? "★ " : ""}
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
