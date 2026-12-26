"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Loader2,
  RotateCcw,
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
  onResetQuiz: () => void;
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
  onResetQuiz,
  onBackToTour,
}: PlayQuizViewProps) {
  const { play_cards: playCards, exercises, quiz_summary: quizSummary } = lesson.storyboard;
  const [cardIndex, setCardIndex] = useState(0);

  useEffect(() => {
    setCardIndex(0);
  }, [lesson.slug]);

  const currentCard = playCards[cardIndex] || playCards[0];
  const isCardOpened = currentCard ? exploredIds.includes(currentCard.id) : false;

  const answeredCount = Object.keys(selectedAnswers).length;
  const allAnswered = exercises.length > 0 && answeredCount === exercises.length;
  const correctCount = exercises.reduce(
    (acc, ex) => acc + (selectedAnswers[ex.id] === ex.correct_index ? 1 : 0),
    0,
  );
  const scorePct = exercises.length > 0 ? Math.round((correctCount / exercises.length) * 100) : 0;

  return (
    <div className="space-y-3">
      {/* Compact 1-line Recap Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5">
        <p className="text-xs font-medium text-slate-800 sm:text-sm">
          <strong className="text-indigo-700">Quick Recap:</strong> {quizSummary || lesson.summary}
        </p>
        <button
          type="button"
          onClick={onBackToTour}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Tour
        </button>
      </div>

      {/* Exact 72% Quiz / 28% Play Cards Split */}
      <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,72fr)_minmax(240px,28fr)]">
        {/* LEFT — 72% Width: Mastery Quiz */}
        <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 sm:text-base">Mastery Quiz</h3>
              <p className="text-[11px] text-slate-500">
                Private to your tab — clears on reset or topic switch.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                {answeredCount}/{exercises.length}
              </span>
              {(answeredCount > 0 || savedSessionId) && (
                <button
                  type="button"
                  onClick={onResetQuiz}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {savedSessionId ? (
            <div className="mt-4 flex flex-1 flex-col justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-5 text-white shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Award className="h-9 w-9 text-amber-300" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-100">
                      Completed
                    </p>
                    <p className="text-3xl font-extrabold leading-none">{scorePct}%</p>
                    <p className="mt-1 text-xs text-indigo-100">
                      {correctCount}/{exercises.length} correct
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/report/${savedSessionId}`}
                    className="inline-flex items-center rounded-xl bg-white px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
                  >
                    Open Report →
                  </Link>
                  <button
                    type="button"
                    onClick={onResetQuiz}
                    className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/30 hover:bg-white/25"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Start Fresh
                  </button>
                </div>
              </div>
              {savedCoachNote && (
                <div className="mt-4 rounded-xl bg-white/15 p-3.5 text-xs leading-relaxed text-white sm:text-sm">
                  <p className="mb-1 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-amber-200">
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Mistake Coach
                  </p>
                  <p>{savedCoachNote}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-3 flex flex-1 flex-col justify-between gap-3">
              <div className="grid gap-3 md:grid-cols-2">
                {exercises.map((ex, qIdx) => {
                  const chosen = selectedAnswers[ex.id];
                  const hasAnswered = chosen !== undefined;
                  return (
                    <div
                      key={ex.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                    >
                      <p className="text-xs font-bold text-slate-900 sm:text-sm">
                        Q{qIdx + 1}. {ex.question}
                      </p>
                      <div className="mt-2.5 space-y-1.5">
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
                              className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${cls}`}
                            >
                              <span>{opt}</span>
                              {hasAnswered && isRight && (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              )}
                              {hasAnswered && isSelected && !isRight && (
                                <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {hasAnswered && (
                        <p className="mt-2 text-[11px] leading-snug text-slate-600">
                          {ex.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {allAnswered && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
                  <p className="text-sm font-extrabold text-slate-900">
                    Score: {scorePct}%{" "}
                    <span className="text-xs font-semibold text-indigo-700">
                      ({correctCount}/{exercises.length} correct)
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={onSaveReport}
                    disabled={savingSession}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-70"
                  >
                    {savingSession && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {savingSession ? "Generating Coach Note..." : "Finish & Get AI Coach Note"}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {/* RIGHT — 28% Width: Compact Stacked Play Cards Deck */}
        {currentCard && (
          <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Play Cards</h3>
                <p className="text-[11px] text-slate-500">
                  {cardIndex + 1} / {playCards.length} · {exploredIds.length} revealed
                </p>
              </div>
              <div className="flex items-center gap-1">
                {playCards.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCardIndex(idx)}
                    aria-label={`Card ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === cardIndex ? "w-5 bg-indigo-600" : "w-2 bg-slate-200 hover:bg-slate-300"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="relative my-3 flex-1 pb-2">
              {playCards.length > 2 && (
                <div className="absolute inset-x-4 bottom-0 top-3 rounded-xl border border-slate-200 bg-slate-100" />
              )}
              {playCards.length > 1 && (
                <div className="absolute inset-x-2 bottom-1 top-1.5 rounded-xl border border-slate-200 bg-slate-50" />
              )}
              <button
                type="button"
                onClick={() => onCardClick(currentCard)}
                className={`relative z-10 flex h-full min-h-[190px] w-full flex-col justify-between rounded-xl border-2 p-4 text-left shadow-sm transition ${
                  isCardOpened
                    ? "border-indigo-500 bg-white"
                    : "border-slate-300 bg-gradient-to-br from-white to-indigo-50/40 hover:border-indigo-400"
                }`}
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-800">
                    {currentCard.kind === "mistake" ? (
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
                    ) : currentCard.kind === "tip" ? (
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    ) : (
                      <Lightbulb className="h-3.5 w-3.5 text-indigo-500" />
                    )}
                    {currentCard.title}
                  </span>
                  <p className="mt-3 text-sm font-bold leading-snug text-slate-900">
                    {currentCard.prompt}
                  </p>
                  {isCardOpened ? (
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                      {currentCard.detail}
                    </p>
                  ) : (
                    <p className="mt-4 text-[11px] font-bold uppercase tracking-wide text-indigo-600">
                      Tap to reveal →
                    </p>
                  )}
                </div>
                {isCardOpened && (
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Revealed
                  </span>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setCardIndex((prev) => Math.max(0, prev - 1))}
                disabled={cardIndex === 0}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => setCardIndex((prev) => Math.min(playCards.length - 1, prev + 1))}
                disabled={cardIndex === playCards.length - 1}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
