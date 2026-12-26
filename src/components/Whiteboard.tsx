"use client";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";

import { UI_STRINGS } from "@/lib/i18n";
import { BoardStep, LanguageCode, StepVisual } from "@/types/storyboard";

interface WhiteboardProps {
  title: string;
  codeSnippet?: string;
  steps: BoardStep[];
  stepIndex: number;
  isPlaying: boolean;
  voiceEnabled: boolean;
  language: LanguageCode;
  onSelectStep: (idx: number) => void;
  onTogglePlay: () => void;
  onToggleVoice: () => void;
}

export function Whiteboard({
  title,
  codeSnippet,
  steps,
  stepIndex,
  isPlaying,
  voiceEnabled,
  language,
  onSelectStep,
  onTogglePlay,
  onToggleVoice,
}: WhiteboardProps) {
  const t = UI_STRINGS[language];
  const step = steps[stepIndex] || steps[0];

  if (!step) {
    return null;
  }

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            {t.stepOf(stepIndex + 1, steps.length)} · {step.label}
          </p>
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
        </div>
        <button
          type="button"
          onClick={onToggleVoice}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            voiceEnabled
              ? "bg-indigo-600 text-white hover:bg-indigo-500"
              : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
          }`}
        >
          {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          {voiceEnabled ? t.voiceOn : t.voiceOff}
        </button>
      </div>

      {/* Grid Whiteboard Canvas */}
      <div
        className="relative flex min-h-[290px] flex-col justify-between p-6"
        style={{
          backgroundImage:
            "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "18px 18px",
          backgroundColor: "#f8fafc",
        }}
      >
        {/* Active Operation Pill */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <code className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-emerald-300 shadow-sm">
            {step.operation}
          </code>
          {step.visual.badge && (
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm ring-1 ring-indigo-200">
              {step.visual.badge}
            </span>
          )}
        </div>

        {/* Visual Diagram Stage */}
        <div className="my-6">
          <VisualRenderer visual={step.visual} />
        </div>

        {/* Step Progress Dots */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectStep(idx)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                idx === stepIndex
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
              }`}
            >
              {idx + 1}. {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Mini Snippet */}
      {codeSnippet && (
        <div className="border-t border-slate-200 bg-slate-950 px-5 py-3">
          <pre className="overflow-x-auto text-xs leading-relaxed text-slate-200">
            <code>{codeSnippet}</code>
          </pre>
        </div>
      )}

      {/* Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-3">
        <button
          type="button"
          onClick={() => onSelectStep(Math.max(0, stepIndex - 1))}
          disabled={stepIndex === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          {t.prev}
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {isPlaying ? t.pause : t.play}
        </button>

        <button
          type="button"
          onClick={() => onSelectStep(Math.min(steps.length - 1, stepIndex + 1))}
          disabled={stepIndex === steps.length - 1}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
        >
          {t.next}
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function VisualRenderer({ visual }: { visual: StepVisual }) {
  if (visual.type === "array") {
    const highlights = new Set(visual.highlights || []);
    const pointers = visual.pointers || {};
    return (
      <div className="rounded-xl bg-white/90 p-5 shadow-sm ring-1 ring-slate-200">
        <p className="mb-4 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
          {visual.title}
        </p>
        <div className="flex flex-wrap items-end justify-center gap-3">
          {visual.items.map((item, idx) => {
            const isActive = highlights.has(idx);
            const ptr = pointers[String(idx)];
            return (
              <div
                key={`${idx}-${item}`}
                className="flex flex-col items-center transition-all duration-300"
              >
                <span
                  className={`mb-1.5 min-h-[20px] rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    ptr
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-transparent"
                  }`}
                >
                  {ptr || "."}
                </span>
                <div
                  className={`flex min-w-[78px] items-center justify-center rounded-xl border-2 px-4 py-3.5 text-sm font-bold shadow-sm transition-all duration-300 ${
                    isActive
                      ? "-translate-y-1 border-indigo-600 bg-indigo-50 text-indigo-900 ring-4 ring-indigo-100"
                      : "border-slate-300 bg-white text-slate-800"
                  }`}
                >
                  {item}
                </div>
                <span className="mt-1.5 font-mono text-[11px] font-semibold text-slate-500">
                  [{idx}]
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.type === "flow") {
    return (
      <div className="rounded-xl bg-white/90 p-5 shadow-sm ring-1 ring-slate-200">
        <p className="mb-4 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
          {visual.title}
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-2">
          {visual.nodes.map((node, idx) => {
            const active = idx === visual.active_index;
            return (
              <div key={node.id} className="flex items-center gap-2">
                <div
                  className={`min-w-[140px] rounded-xl border-2 px-4 py-3.5 text-center transition-all duration-300 ${
                    active
                      ? "-translate-y-1 border-indigo-600 bg-indigo-50 text-indigo-900 shadow-md ring-4 ring-indigo-100"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <p className="text-sm font-bold">{node.label}</p>
                  {node.sub && <p className="mt-0.5 text-[11px] text-slate-500">{node.sub}</p>}
                </div>
                {idx < visual.nodes.length - 1 && (
                  <div className="hidden flex-col items-center sm:flex">
                    {visual.arrow_label && idx === Math.min(visual.active_index, visual.nodes.length - 2) && (
                      <span className="mb-0.5 rounded bg-indigo-600 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                        {visual.arrow_label}
                      </span>
                    )}
                    <ArrowRight
                      className={`h-5 w-5 ${
                        idx <= visual.active_index ? "text-indigo-600" : "text-slate-300"
                      }`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Compare bars visual
  const accentMap: Record<string, string> = {
    indigo: "bg-indigo-600",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500",
  };

  return (
    <div className="rounded-xl bg-white/90 p-5 shadow-sm ring-1 ring-slate-200">
      <p className="mb-4 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
        {visual.title}
      </p>
      <div className="space-y-4">
        {visual.bars.map((bar) => (
          <div key={bar.label}>
            <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>{bar.label}</span>
              <span className="text-slate-500">{bar.note || `${bar.value}%`}</span>
            </div>
            <div className="h-5 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  accentMap[bar.accent || "indigo"] || "bg-indigo-600"
                }`}
                style={{ width: `${Math.max(6, Math.min(100, bar.value))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
