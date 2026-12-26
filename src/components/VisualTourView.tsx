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

import { AvatarMood, BoardStep, Lesson, StepVisual } from "@/types/storyboard";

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
    <div className="space-y-6">
      {/* Guided Tour Progress Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Guided Visual Tour · Step {stepIndex + 1} of {steps.length}
            </p>
            <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900">
              {lesson.title}: {step.label}
            </h2>
          </div>

          <button
            type="button"
            onClick={speaking ? onStopVoice : onPlayVoice}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold shadow-sm transition ${
              speaking
                ? "bg-rose-600 text-white hover:bg-rose-500"
                : "bg-indigo-600 text-white hover:bg-indigo-500"
            }`}
          >
            {speaking ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                Stop Voice
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                Play Explanation
              </>
            )}
          </button>
        </div>

        {/* Smooth tour progress bar */}
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Wide Vertical Whiteboard Stage with Pointing Nova Avatar + Animated Arrow */}
      <section
        className="relative overflow-hidden rounded-3xl border border-slate-200 shadow-md"
        style={{
          backgroundImage: "radial-gradient(#cbd5e1 1.1px, transparent 1.1px)",
          backgroundSize: "22px 22px",
          backgroundColor: "#f8fafc",
        }}
      >
        <div className="grid items-center gap-6 p-6 sm:p-10 lg:grid-cols-12">
          {/* Nova Avatar Column (Points Right Into the Board!) */}
          <div className="flex flex-col items-center lg:col-span-4">
            <div className="relative flex flex-col items-center rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 px-8 py-6 text-white shadow-lg">
              {speaking && (
                <span className="absolute h-32 w-32 animate-ping rounded-full bg-white/25" />
              )}
              <svg
                viewBox="0 0 120 120"
                className={`relative z-10 h-32 w-32 transition-transform duration-300 ${
                  tutorMood === "cheering" ? "-translate-y-1 scale-105" : ""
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
                  <path
                    d="M51 73 Q60 66 69 73"
                    stroke="#0f172a"
                    strokeWidth="2.6"
                    fill="none"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M50 68 Q60 76 70 68"
                    stroke="#0f172a"
                    strokeWidth="2.6"
                    fill="none"
                    strokeLinecap="round"
                  />
                )}
                {/* Pointing hand toward whiteboard */}
                <path
                  d="M90 88 L112 74"
                  stroke="#ffffff"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <circle cx="112" cy="74" r="5" fill="#fde68a" />
              </svg>
              <p className="relative z-10 mt-1 text-base font-bold">Nova</p>
              <p className="relative z-10 text-xs text-white/80">
                {speaking ? "● Speaking (UK Voice)..." : "AI Visual Tutor"}
              </p>

              {/* Animated pointing arrow bridging Avatar → Whiteboard */}
              <div className="pointer-events-none absolute -right-7 top-1/2 hidden -translate-y-1/2 lg:flex">
                <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow-lg ring-4 ring-white">
                  <ArrowRight className="h-6 w-6" />
                </div>
              </div>
            </div>

            {/* Speech Bubble */}
            <div className="mt-4 w-full rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700 shadow-sm">
              “{tutorMessage}”
            </div>
          </div>

          {/* Spacious Visual Whiteboard Column */}
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <code className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-emerald-300 shadow-sm sm:text-sm">
                {step.operation}
              </code>
              {step.visual.badge && (
                <span className="rounded-full bg-white px-3.5 py-1 text-xs font-bold text-indigo-700 shadow-sm ring-1 ring-indigo-200">
                  {step.visual.badge}
                </span>
              )}
            </div>

            {/* Big Visual Stage */}
            <div className="mt-5 flex min-h-[260px] flex-col justify-center rounded-2xl bg-white/95 p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
              <TourVisual visual={step.visual} />
            </div>

            {/* Code / Formula Strip */}
            {lesson.storyboard.code_snippet && (
              <div className="mt-4 rounded-xl bg-slate-950 px-5 py-3.5 shadow-inner">
                <pre className="overflow-x-auto text-xs leading-relaxed text-slate-200 sm:text-sm">
                  <code>{lesson.storyboard.code_snippet}</code>
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Step Navigation Bar (No Auto-Play) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-6 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectStep(Math.max(0, stepIndex - 1))}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev Step
            </button>

            <button
              type="button"
              onClick={speaking ? onStopVoice : onPlayVoice}
              className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white shadow-sm transition ${
                speaking ? "bg-rose-600 hover:bg-rose-500" : "bg-indigo-600 hover:bg-indigo-500"
              }`}
            >
              {speaking ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Stop
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Play Step {stepIndex + 1}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelectStep(Math.min(steps.length - 1, stepIndex + 1))}
              disabled={stepIndex === steps.length - 1}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Next Step
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onContinueToQuiz}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500"
          >
            Go to Play Cards &amp; Quiz
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Bottom Row: Key Takeaways Summary (Preloaded) + Private Ask Nova AI */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Key Takeaways Summary
          </h3>
          <ul className="mt-3 space-y-2.5">
            {(lesson.storyboard.tour_summary || [lesson.summary]).map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-indigo-900">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              Ask Nova About Step {stepIndex + 1}
            </h3>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
              Private · Gemini AI
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Confused by this step? Answers are private to your screen and never affect other users.
          </p>

          <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`e.g. Why does "${step.label}" work this way?`}
              className="flex-1 rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="submit"
              disabled={asking || question.trim().length < 2}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {asking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Ask
            </button>
          </form>

          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={asking}
              onClick={() => void askTutor("Explain this step with a super simple everyday analogy.")}
              className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200 transition hover:bg-indigo-100 disabled:opacity-50"
            >
              Explain Simpler
            </button>
            <button
              type="button"
              disabled={asking}
              onClick={() => void askTutor("Where do beginners usually make a mistake on this step?")}
              className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200 transition hover:bg-indigo-100 disabled:opacity-50"
            >
              Common Trap?
            </button>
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
        <p className="mb-5 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
          {visual.title}
        </p>
        <div className="flex flex-wrap items-end justify-center gap-4">
          {visual.items.map((item, idx) => {
            const active = highlights.has(idx);
            const ptr = pointers[String(idx)];
            return (
              <div
                key={`${idx}-${item}`}
                className="flex flex-col items-center transition-all duration-300"
              >
                <span
                  className={`mb-2 min-h-[22px] rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                    ptr ? "bg-indigo-600 text-white shadow-sm animate-bounce" : "text-transparent"
                  }`}
                  style={ptr ? { animationDuration: "2s" } : undefined}
                >
                  {ptr || "."}
                </span>
                <div
                  className={`flex min-w-[96px] items-center justify-center rounded-2xl border-2 px-5 py-4 text-base font-extrabold shadow-sm transition-all duration-300 ${
                    active
                      ? "-translate-y-2 scale-105 border-indigo-600 bg-indigo-50 text-indigo-900 ring-4 ring-indigo-100"
                      : "border-slate-300 bg-white text-slate-800"
                  }`}
                >
                  {item}
                </div>
                <span className="mt-2 font-mono text-xs font-bold text-slate-500">[{idx}]</span>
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
        <p className="mb-5 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
          {visual.title}
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-3">
          {visual.nodes.map((node, idx) => {
            const active = idx === visual.active_index;
            return (
              <div key={node.id} className="flex items-center gap-3">
                <div
                  className={`min-w-[160px] rounded-2xl border-2 px-5 py-5 text-center transition-all duration-300 ${
                    active
                      ? "-translate-y-2 scale-105 border-indigo-600 bg-indigo-50 text-indigo-900 shadow-lg ring-4 ring-indigo-100"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <p className="text-base font-bold">{node.label}</p>
                  {node.sub && <p className="mt-1 text-xs text-slate-500">{node.sub}</p>}
                </div>
                {idx < visual.nodes.length - 1 && (
                  <div className="hidden flex-col items-center sm:flex">
                    {visual.arrow_label &&
                      idx === Math.min(visual.active_index, visual.nodes.length - 2) && (
                        <span className="mb-1 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                          {visual.arrow_label}
                        </span>
                      )}
                    <ArrowRight
                      className={`h-6 w-6 transition-transform ${
                        idx <= visual.active_index
                          ? "translate-x-0.5 text-indigo-600"
                          : "text-slate-300"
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

  const accentMap: Record<string, string> = {
    indigo: "bg-indigo-600",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500",
  };

  return (
    <div>
      <p className="mb-5 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
        {visual.title}
      </p>
      <div className="space-y-5">
        {visual.bars.map((bar) => (
          <div key={bar.label}>
            <div className="mb-1.5 flex items-center justify-between text-sm font-bold text-slate-700">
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
