"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Loader2,
  Play,
  Sparkles,
  Square,
  Zap,
} from "lucide-react";

import { AvatarMood, Lesson, StepVisual } from "@/types/storyboard";

type TutorAction = "simpler" | "analogy" | "trap" | "example";

const TUTOR_ACTIONS: Array<{ id: TutorAction; label: string; icon: typeof Sparkles }> = [
  { id: "simpler", label: "Explain Simpler", icon: Sparkles },
  { id: "analogy", label: "Real-Life Analogy", icon: Lightbulb },
  { id: "trap", label: "Common Trap", icon: AlertTriangle },
  { id: "example", label: "Quick Example", icon: Zap },
];

interface VisualTourViewProps {
  lesson: Lesson;
  stepIndex: number;
  speaking: boolean;
  tutorMessage: string;
  tutorMood: AvatarMood;
  onSelectStep: (idx: number) => void;
  onPlayVoice: () => void;
  onStopVoice: () => void;
  onTutorReply: (answer: string, mood: AvatarMood) => void;
  onContinueToQuiz: () => void;
}

export function VisualTourView({
  lesson,
  stepIndex,
  speaking,
  tutorMessage,
  tutorMood,
  onSelectStep,
  onPlayVoice,
  onStopVoice,
  onTutorReply,
  onContinueToQuiz,
}: VisualTourViewProps) {
  const [askingAction, setAskingAction] = useState<TutorAction | null>(null);

  const steps = lesson.storyboard.steps;
  const step = steps[stepIndex] || steps[0];
  const progressPct = Math.round(((stepIndex + 1) / Math.max(1, steps.length)) * 100);

  // Keyboard shortcuts: Left/Right arrows move steps, Space toggles Listen/Stop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (e.key === "ArrowLeft" && stepIndex > 0) {
        onSelectStep(stepIndex - 1);
      } else if (e.key === "ArrowRight" && stepIndex < steps.length - 1) {
        onSelectStep(stepIndex + 1);
      } else if (e.code === "Space" && target?.tagName !== "BUTTON") {
        e.preventDefault();
        if (speaking) onStopVoice();
        else onPlayVoice();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepIndex, steps.length, speaking, onSelectStep, onPlayVoice, onStopVoice]);

  const askTutor = async (action: TutorAction) => {
    if (!step) return;
    const mood: AvatarMood = action === "trap" ? "warning" : "explaining";
    // Instant 0ms pre-generated tip saved directly in DB storyboard
    const preloadedTip = step.tips?.[action];
    if (preloadedTip) {
      onTutorReply(preloadedTip, mood);
      return;
    }

    setAskingAction(action);
    try {
      const res = await fetch("/api/py/tutor/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lesson_title: lesson.title,
          step_label: step.label,
          step_operation: step.operation,
          step_narration: step.narration,
          action,
        }),
      });
      if (!res.ok) throw new Error("Unable to reach tutor");
      const data = (await res.json()) as { answer: string };
      onTutorReply(data.answer, mood);
    } catch {
      onTutorReply(
        "Try reviewing the highlighted step on the board — I'm right here whenever you want another hint!",
        "curious",
      );
    } finally {
      setAskingAction(null);
    }
  };

  if (!step) return null;

  return (
    <div className="flex flex-1 flex-col gap-3">
      {/* Main Full-Height Whiteboard + Pointing Nova Stage */}
      <section
        className="flex flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 shadow-sm"
        style={{
          backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          backgroundColor: "#f8fafc",
        }}
      >
        {/* Slim Progress Header (No duplicate play button) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-4 py-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Step {stepIndex + 1}/{steps.length}
            </span>
            <h2 className="text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
              {lesson.title}: {step.label}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden h-1.5 w-28 overflow-hidden rounded-full bg-slate-200 sm:block">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="hidden text-[10px] font-medium text-slate-400 md:inline">
              ← / → keys · Space
            </span>
          </div>
        </div>

        {/* Center Stage Grid — stacks cleanly on mobile, expands on desktop */}
        <div className="grid flex-1 items-center gap-3 p-3 sm:gap-4 sm:p-4 lg:grid-cols-12">
          {/* Nova Pointing Avatar */}
          <div className="flex flex-col items-center lg:col-span-3">
            <div className="relative flex w-full flex-row items-center gap-3 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 px-4 py-3 text-white shadow-md lg:flex-col lg:gap-0 lg:py-4">
              {speaking && (
                <span className="absolute left-4 h-16 w-16 animate-ping rounded-full bg-white/25 lg:left-auto lg:h-20 lg:w-20" />
              )}
              <svg
                viewBox="0 0 120 120"
                className={`relative z-10 h-14 w-14 shrink-0 transition-transform duration-300 sm:h-16 sm:w-16 lg:h-20 lg:w-20 ${
                  tutorMood === "cheering" ? "-translate-y-0.5 scale-105" : ""
                } ${speaking ? "animate-bounce" : ""}`}
                style={speaking ? { animationDuration: "1.4s" } : undefined}
                aria-label="Nova pointing at whiteboard"
              >
                <circle cx="60" cy="60" r="54" fill="rgba(255,255,255,0.16)" />
                <path d="M26 106 C26 84, 94 84, 94 106 Z" fill="rgba(255,255,255,0.92)" />
                <circle cx="60" cy="56" r="30" fill="#fde6c4" />
                <path d="M30 52 C30 28, 90 28, 90 52 C84 40, 36 40, 30 52 Z" fill="#1e1b4b" />
                <circle cx="49" cy="55" r={tutorMood === "warning" ? 3.8 : 3.2} fill="#0f172a" />
                <circle cx="71" cy="55" r={tutorMood === "warning" ? 3.8 : 3.2} fill="#0f172a" />
                <circle cx="50.2" cy="53.8" r="1" fill="#ffffff" />
                <circle cx="72.2" cy="53.8" r="1" fill="#ffffff" />
                {speaking ? (
                  <ellipse cx="60" cy="70" rx="7" ry="5" fill="#be123c" />
                ) : tutorMood === "cheering" ? (
                  <path d="M49 67 Q60 79 71 67 Z" fill="#be123c" />
                ) : tutorMood === "warning" ? (
                  <path d="M51 73 Q60 66 69 73" stroke="#0f172a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                ) : (
                  <path d="M50 68 Q60 76 70 68" stroke="#0f172a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                )}
                <path d="M90 88 L112 74" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
                <circle cx="112" cy="74" r="5" fill="#fde68a" />
              </svg>
              <div className="relative z-10 text-left lg:text-center">
                <p className="text-sm font-bold leading-tight">Nova</p>
                <p className="text-[10px] text-white/80">
                  {speaking ? "● Speaking..." : "AI Visual Tutor"}
                </p>
              </div>

              {/* Animated pointing arrow into the board */}
              <div className="pointer-events-none absolute -right-5 top-1/2 hidden -translate-y-1/2 lg:flex">
                <div className="flex h-9 w-9 animate-pulse items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow-md ring-2 ring-white">
                  <ArrowRight className="h-5 w-5" />
                </div>
              </div>
            </div>

            <div className="mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 shadow-sm">
              “{tutorMessage}”
            </div>
          </div>

          {/* Spacious Visual Whiteboard */}
          <div className="flex h-full flex-col justify-center lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <code className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-emerald-300">
                {step.operation}
              </code>
              {step.visual.badge && (
                <span className="rounded-full bg-white px-3 py-0.5 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200">
                  {step.visual.badge}
                </span>
              )}
            </div>

            <div className="mt-2.5 flex min-h-[155px] flex-1 flex-col justify-center rounded-xl bg-white/95 p-3.5 shadow-sm ring-1 ring-slate-200 sm:min-h-[180px] sm:p-5">
              <TourVisual visual={step.visual} />
            </div>

            {lesson.storyboard.code_snippet && (
              <div className="mt-2.5 rounded-xl bg-slate-950 px-4 py-2">
                <pre className="overflow-x-auto text-xs leading-snug text-slate-200">
                  <code>{lesson.storyboard.code_snippet}</code>
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Single Clear Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectStep(Math.max(0, stepIndex - 1))}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={speaking ? onStopVoice : onPlayVoice}
              className={`inline-flex items-center gap-1.5 rounded-lg px-5 py-1.5 text-xs font-bold text-white shadow-sm transition ${
                speaking ? "bg-rose-600 hover:bg-rose-500" : "bg-indigo-600 hover:bg-indigo-500"
              }`}
            >
              {speaking ? (
                <>
                  <Square className="h-3 w-3 fill-current" />
                  Stop
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" />
                  Listen
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onSelectStep(Math.min(steps.length - 1, stepIndex + 1))}
              disabled={stepIndex === steps.length - 1}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onContinueToQuiz}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 sm:w-auto sm:py-1.5"
          >
            Play Cards &amp; Quiz
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Bottom Strip: Key Takeaways + Preset-Only Ask Nova Buttons (No Free Text!) */}
      <div className="grid gap-3 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm lg:col-span-6">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
            Key Takeaways
          </p>
          <ul className="mt-1.5 space-y-1">
            {(lesson.storyboard.tour_summary || [lesson.summary]).map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs leading-snug text-slate-700">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-3 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              Ask Nova About Step {stepIndex + 1}
            </p>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
              Instant · 0ms
            </span>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            {TUTOR_ACTIONS.map((item) => {
              const Icon = item.icon;
              const isLoading = askingAction === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={askingAction !== null}
                  onClick={() => void askTutor(item.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-800 shadow-sm transition hover:border-indigo-400 hover:bg-indigo-600 hover:text-white disabled:opacity-60"
                >
                  {isLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Icon className="h-3.5 w-3.5" />
                  )}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function TourVisual({ visual }: { visual: StepVisual }) {
  if (visual.type === "array") {
    const highlights = new Set(visual.highlights || []);
    const pointers = visual.pointers || {};
    return (
      <div>
        <p className="mb-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
          {visual.title}
        </p>
        <div className="flex flex-wrap items-end justify-center gap-3.5">
          {visual.items.map((item, idx) => {
            const active = highlights.has(idx);
            const ptr = pointers[String(idx)];
            return (
              <div key={`${idx}-${item}`} className="flex flex-col items-center transition-all duration-300">
                <span
                  className={`mb-1.5 min-h-[20px] rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    ptr ? "bg-indigo-600 text-white shadow-sm animate-bounce" : "text-transparent"
                  }`}
                  style={ptr ? { animationDuration: "2s" } : undefined}
                >
                  {ptr || "."}
                </span>
                <div
                  className={`flex min-w-[72px] items-center justify-center rounded-xl border-2 px-3 py-2.5 text-xs font-extrabold shadow-sm transition-all duration-300 sm:min-w-[96px] sm:px-5 sm:py-3.5 sm:text-sm ${
                    active
                      ? "-translate-y-1.5 scale-105 border-indigo-600 bg-indigo-50 text-indigo-900 ring-4 ring-indigo-100"
                      : "border-slate-300 bg-white text-slate-800"
                  }`}
                >
                  {item}
                </div>
                <span className="mt-1.5 font-mono text-[11px] font-bold text-slate-500">[{idx}]</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.type === "flow") {
    return (
      <div>
        <p className="mb-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
          {visual.title}
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-2.5">
          {visual.nodes.map((node, idx) => {
            const active = idx === visual.active_index;
            return (
              <div key={node.id} className="flex flex-col items-center gap-2 sm:flex-row sm:gap-2.5">
                <div
                  className={`w-full min-w-[140px] rounded-xl border-2 px-4 py-3 text-center transition-all duration-300 sm:w-auto sm:min-w-[155px] sm:py-4 ${
                    active
                      ? "-translate-y-1 scale-105 border-indigo-600 bg-indigo-50 text-indigo-900 shadow-md ring-4 ring-indigo-100"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <p className="text-sm font-bold">{node.label}</p>
                  {node.sub && <p className="mt-0.5 text-[11px] text-slate-500">{node.sub}</p>}
                </div>
                {idx < visual.nodes.length - 1 && (
                  <>
                    <ArrowDown
                      className={`h-4 w-4 sm:hidden ${idx <= visual.active_index ? "text-indigo-600" : "text-slate-300"}`}
                    />
                    <div className="hidden flex-col items-center sm:flex">
                      {visual.arrow_label && idx === Math.min(visual.active_index, visual.nodes.length - 2) && (
                        <span className="mb-0.5 rounded-full bg-indigo-600 px-2 py-0.5 text-[9px] font-bold text-white">
                          {visual.arrow_label}
                        </span>
                      )}
                      <ArrowRight
                        className={`h-5 w-5 ${idx <= visual.active_index ? "text-indigo-600" : "text-slate-300"}`}
                      />
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const accentMap: Record<string, string> = {
    indigo: "bg-indigo-600",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500",
  };

  return (
    <div>
      <p className="mb-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
        {visual.title}
      </p>
      <div className="space-y-4">
        {visual.bars.map((bar) => (
          <div key={bar.label}>
            <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-700">
              <span>{bar.label}</span>
              <span className="text-slate-500">{bar.note || `${bar.value}%`}</span>
            </div>
            <div className="h-7 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  accentMap[bar.accent || "indigo"] || "bg-indigo-600"
                }`}
                style={{ width: `${Math.max(8, Math.min(100, bar.value))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
