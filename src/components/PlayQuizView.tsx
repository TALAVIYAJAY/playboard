"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Sparkles,
  XCircle,
} from "lucide-react";

import { Exercise, Lesson, PlayCard } from "@/types/storyboard";

interface PlayQuizViewProps {
  lesson: Lesson;
  exploredIds: string[];
  selectedAnswers: Record<string, number>;
  savedSessionId: string | null;
  savedCoachNote: string | null;
  savingSession: boolean;
  onCardClick: (card: PlayCard) => void;
  onAnswerSelect: (exercise: Exercise, optionIdx: number) => void;
  onSaveReport: () => void;
  onBackToTour: () => void;
}

export function PlayQuizView({
  lesson,
  exploredIds,
  selectedAnswers,
  savedSessionId,
  savedCoachNote,
  savingSession,
  onCardClick,
  onAnswerSelect,
  onSaveReport,
  onBackToTour,
}: PlayQuizViewProps) {
  const { play_cards: playCards, exercises, quiz_summary: quizSummary } = lesson.storyboard;
  const answeredCount = Object.keys(selectedAnswers).length;
  const allAnswered = exercises.length > 0 && answeredCount === exercises.length;
  const correctCount = exercises.reduce(
    (acc, ex) => acc + (selectedAnswers[ex.id] === ex.correct_index ? 1 : 0),
    0,
  );
  const scorePct = exercises.length > 0 ? Math.round((correctCount / exercises.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Quick Recap Banner (Preloaded) */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-violet-50 p-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
            Section 2 · Quick Recap &amp; Mastery Check
          </p>
          <p className="mt-1 text-sm font-medium text-slate-800">
            {quizSummary || lesson.summary}
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToTour}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-indigo-700 shadow-sm ring-1 ring-indigo-200 hover:bg-indigo-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Visual Tour
        </button>
      </div>

      {/* Play Cards Grid (Spacious Full Width) */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Interactive Play Cards</h3>
          <span className="text-xs font-semibold text-slate-500">
            {exploredIds.length}/{playCards.length} explored
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {playCards.map((card) => {
            const opened = exploredIds.includes(card.id);
            const icon =
              card.kind === "mistake" ? (
                <AlertTriangle className="h-5 w-5 text-rose-500" />
              ) : card.kind === "tip" ? (
                <Sparkles className="h-5 w-5 text-amber-500" />
              ) : (
                <Lightbulb className="h-5 w-5 text-indigo-500" />
              );

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onCardClick(card)}
                className={`flex h-full flex-col justify-between rounded-2xl border p-5 text-left transition shadow-sm ${
                  opened
                    ? "border-indigo-400 bg-white ring-2 ring-indigo-100"
                    : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-indigo-300"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
                      {icon}
                      {card.title}
                    </span>
                    {opened && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-700">{card.prompt}</p>
                  {opened ? (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{card.detail}</p>
                  ) : (
                    <p className="mt-3 text-xs font-semibold text-indigo-600">
                      Click card to reveal insight →
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quiz Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Mastery Quiz</h3>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            {answeredCount}/{exercises.length} answered
          </span>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {exercises.map((ex, qIdx) => {
            const chosen = selectedAnswers[ex.id];
            const hasAnswered = chosen !== undefined;
            return (
              <div key={ex.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                <p className="text-sm font-bold text-slate-900">
                  Q{qIdx + 1}. {ex.question}
                </p>
                <div className="mt-3 space-y-2">
                  {ex.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isRight = optIdx === ex.correct_index;
                    let cls =
                      "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40";
                    if (hasAnswered) {
                      if (isRight) {
                        cls = "border-emerald-400 bg-emerald-50 text-emerald-900";
                      } else if (isSelected && !isRight) {
                        cls = "border-rose-400 bg-rose-50 text-rose-900";
                      } else {
                        cls = "border-slate-200 bg-white/60 text-slate-400";
                      }
                    }

                    return (
                      <button
                        key={`${ex.id}-${optIdx}`}
                        type="button"
                        disabled={hasAnswered}
                        onClick={() => onAnswerSelect(ex, optIdx)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${cls}`}
                      >
                        <span>{opt}</span>
                        {hasAnswered && isRight && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                        {hasAnswered && isSelected && !isRight && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {hasAnswered && (
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{ex.explanation}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Save Report + AI Mistake Coach Result */}
        {allAnswered && (
          <div className="mt-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Award className="h-8 w-8 text-amber-300" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-100">
                    Your Mastery Score
                  </p>
                  <p className="text-3xl font-extrabold">{scorePct}%</p>
                </div>
              </div>

              {savedSessionId ? (
                <Link
                  href={`/report/${savedSessionId}`}
                  className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                >
                  Open Shareable Report →
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={onSaveReport}
                  disabled={savingSession}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50 disabled:opacity-70"
                >
                  {savingSession && <Loader2 className="h-4 w-4 animate-spin" />}
                  {savingSession ? "Generating AI Coach Note..." : "Save Report + AI Coach Note"}
                </button>
              )}
            </div>

            {savedCoachNote && (
              <div className="mt-4 rounded-xl bg-white/15 p-4 text-sm leading-relaxed text-white backdrop-blur">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Mistake Coach Diagnosis
                </p>
                <p>{savedCoachNote}</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
