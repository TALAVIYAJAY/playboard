"use client";

import { FormEvent, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Play,
  Send,
  Sparkles,
  Square,
} from "lucide-react";

import { AvatarMood, Lesson, StepVisual } from "@/types/storyboard";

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
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);

  const steps = lesson.storyboard.steps;
  const step = steps[stepIndex] || steps[0];
  const progressPct = Math.round(((stepIndex + 1) / Math.max(1, steps.length)) * 100);

  const askTutor = async (textToAsk: string) => {
    const cleaned = textToAsk.trim();
    if (!cleaned || !step) return;
    setAsking(true);
    try {
      const res = await fetch("/api/py/tutor/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lesson_title: lesson.title,
          step_label: step.label,
          step_operation: step.operation,
          step_narration: step.narration,
          question: cleaned,
        }),
      });
      if (!res.ok) throw new Error("Unable to reach tutor");
      const data = (await res.json()) as { answer: string };
      onTutorReply(data.answer, "explaining");
      setQuestion("");
    } catch {
      onTutorReply(
        "Try re-reading the highlighted step on the board — I'm right here if you want to ask again!",
        "curious",
      );
    } finally {
      setAsking(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void askTutor(question);
  };

  if (!step) return null;

  return (
    <div className="space-y-2">
      {/* Main Compact Whiteboard + Pointing Nova Stage */}
      <section
        className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm"
        style={{
          backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          backgroundColor: "#f8fafc",
        }}
      >
        {/* Slim Progress Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-4 py-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Step {stepIndex + 1}/{steps.length}
            </span>
            <h2 className="text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
              {lesson.title}: {step.label}
            </h2>
            <div className="hidden h-1.5 w-28 overflow-hidden rounded-full bg-slate-200 sm:block">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={speaking ? onStopVoice : onPlayVoice}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition ${
              speaking ? "bg-rose-600 hover:bg-rose-500" : "bg-indigo-600 hover:bg-indigo-500"
            }`}
          >
            {speaking ? (
              <>
                <Square className="h-3 w-3 fill-current" />
                Stop Voice
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current" />
                Play Explanation
              </>
            )}
          </button>
        </div>

        {/* Center Stage Grid */}
        <div className="grid items-center gap-3 p-3 lg:grid-cols-12">
          {/* Nova Pointing Avatar (Left, ~25%) */}
          <div className="flex flex-col items-center lg:col-span-3">
            <div className="relative flex w-full flex-col items-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 px-3 py-2.5 text-white shadow-md">
              {speaking && (
                <span className="absolute h-16 w-16 animate-ping rounded-full bg-white/25" />
              )}
              <svg
                viewBox="0 0 120 120"
                className={`relative z-10 h-16 w-16 transition-transform duration-300 ${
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
              <p className="relative z-10 text-sm font-bold leading-tight">Nova</p>
              <p className="relative z-10 text-[10px] text-white/80">
                {speaking ? "● Speaking (UK)" : "AI Visual Tutor"}
              </p>

              {/* Animated pointing arrow into the board */}
              <div className="pointer-events-none absolute -right-5 top-1/2 hidden -translate-y-1/2 lg:flex">
                <div className="flex h-9 w-9 animate-pulse items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow-md ring-2 ring-white">
                  <ArrowRight className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Compact Speech Bubble */}
            <div className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] leading-snug text-slate-700 shadow-sm">
              “{tutorMessage}”
            </div>
          </div>

          {/* Spacious Visual Whiteboard (Right, ~75%) */}
          <div className="lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <code className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                {step.operation}
              </code>
              {step.visual.badge && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 ring-1 ring-indigo-200">
                  {step.visual.badge}
                </span>
              )}
            </div>

            <div className="mt-2 flex min-h-[145px] flex-col justify-center rounded-xl bg-white/95 p-3 shadow-sm ring-1 ring-slate-200 sm:p-3.5">
              <TourVisual visual={step.visual} />
            </div>

            {lesson.storyboard.code_snippet && (
              <div className="mt-2 rounded-xl bg-slate-950 px-3.5 py-1.5">
                <pre className="overflow-x-auto text-[11px] leading-tight text-slate-200">
                  <code>{lesson.storyboard.code_snippet}</code>
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Compact Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectStep(Math.max(0, stepIndex - 1))}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              onClick={speaking ? onStopVoice : onPlayVoice}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold text-white transition ${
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
                  Play Step {stepIndex + 1}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onSelectStep(Math.min(steps.length - 1, stepIndex + 1))}
              disabled={stepIndex === steps.length - 1}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onContinueToQuiz}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
          >
            Play Cards &amp; Quiz
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Compact Bottom Strip: Key Takeaways + Ask Nova Side-by-Side */}
      <div className="grid gap-2.5 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-sm lg:col-span-6">
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
            Key Takeaways
          </p>
          <ul className="mt-1 space-y-0.5">
            {(lesson.storyboard.tour_summary || [lesson.summary]).map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-700">
                <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 px-3.5 py-2 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1 text-xs font-bold text-indigo-900">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              Ask Nova About Step {stepIndex + 1}
            </p>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={asking}
                onClick={() => void askTutor("Explain this step with a super simple everyday analogy.")}
                className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-100 disabled:opacity-50"
              >
                Simpler?
              </button>
              <button
                type="button"
                disabled={asking}
                onClick={() => void askTutor("Where do beginners usually make a mistake on this step?")}
                className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-100 disabled:opacity-50"
              >
                Common Trap?
              </button>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="mt-2 flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask privately about "${step.label}"...`}
              className="flex-1 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={asking || question.trim().length < 2}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {asking ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
              Ask
            </button>
          </form>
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
        <p className="mb-3 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {visual.title}
        </p>
        <div className="flex flex-wrap items-end justify-center gap-3">
          {visual.items.map((item, idx) => {
            const active = highlights.has(idx);
            const ptr = pointers[String(idx)];
            return (
              <div key={`${idx}-${item}`} className="flex flex-col items-center transition-all duration-300">
                <span
                  className={`mb-1 min-h-[18px] rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    ptr ? "bg-indigo-600 text-white shadow-sm animate-bounce" : "text-transparent"
                  }`}
                  style={ptr ? { animationDuration: "2s" } : undefined}
                >
                  {ptr || "."}
                </span>
                <div
                  className={`flex min-w-[88px] items-center justify-center rounded-xl border-2 px-4 py-3 text-sm font-extrabold shadow-sm transition-all duration-300 ${
                    active
                      ? "-translate-y-1.5 scale-105 border-indigo-600 bg-indigo-50 text-indigo-900 ring-4 ring-indigo-100"
                      : "border-slate-300 bg-white text-slate-800"
                  }`}
                >
                  {item}
                </div>
                <span className="mt-1 font-mono text-[11px] font-bold text-slate-500">[{idx}]</span>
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
        <p className="mb-3 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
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
                      ? "-translate-y-1.5 scale-105 border-indigo-600 bg-indigo-50 text-indigo-900 shadow-md ring-4 ring-indigo-100"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <p className="text-sm font-bold">{node.label}</p>
                  {node.sub && <p className="mt-0.5 text-[11px] text-slate-500">{node.sub}</p>}
                </div>
                {idx < visual.nodes.length - 1 && (
                  <div className="hidden flex-col items-center sm:flex">
                    {visual.arrow_label && idx === Math.min(visual.active_index, visual.nodes.length - 2) && (
                      <span className="mb-0.5 rounded-full bg-indigo-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                        {visual.arrow_label}
                      </span>
                    )}
                    <ArrowRight
                      className={`h-5 w-5 ${idx <= visual.active_index ? "text-indigo-600" : "text-slate-300"}`}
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

  const accentMap: Record<string, string> = {
    indigo: "bg-indigo-600",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500",
  };

  return (
    <div>
      <p className="mb-3 text-center text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {visual.title}
      </p>
      <div className="space-y-3.5">
        {visual.bars.map((bar) => (
          <div key={bar.label}>
            <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-700">
              <span>{bar.label}</span>
              <span className="text-slate-500">{bar.note || `${bar.value}%`}</span>
            </div>
            <div className="h-6 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200">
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
