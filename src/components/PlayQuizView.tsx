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

  // Reset deck position cleanly when switching topics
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
    <div className="space-y-6">
      {/* Top Recap Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-violet-50 p-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
            Section 2 · Play Cards Deck &amp; Private Quiz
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

      {/* Play Cards — True One-by-One Card Deck */}
      {currentCard && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">Play Cards Deck</h3>
              <p className="text-xs text-slate-500">
                Card {cardIndex + 1} of {playCards.length} · {exploredIds.length} revealed
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {playCards.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCardIndex(idx)}
                  aria-label={`Go to card ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === cardIndex ? "w-7 bg-indigo-600" : "w-2.5 bg-slate-200 hover:bg-slate-300"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Stacked Deck Visual */}
          <div className="relative mx-auto mt-5 max-w-2xl pb-3">
            {/* Subtle background cards for physical deck feel */}
            {playCards.length > 2 && (
              <div className="absolute inset-x-6 bottom-0 top-4 rounded-2xl border border-slate-200 bg-slate-100" />
            )}
            {playCards.length > 1 && (
              <div className="absolute inset-x-3 bottom-1.5 top-2 rounded-2xl border border-slate-200 bg-slate-50 shadow-sm" />
            )}

            {/* Active Front Card */}
            <button
              type="button"
              onClick={() => onCardClick(currentCard)}
              className={`relative z-10 flex min-h-[200px] w-full flex-col justify-between rounded-2xl border-2 p-6 text-left shadow-md transition sm:p-8 ${
                isCardOpened
                  ? "border-indigo-500 bg-white"
                  : "border-slate-300 bg-gradient-to-br from-white to-indigo-50/40 hover:border-indigo-400"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
                    {currentCard.kind === "mistake" ? (
                      <AlertTriangle className="h-4 w-4 text-rose-500" />
                    ) : currentCard.kind === "tip" ? (
                      <Sparkles className="h-4 w-4 text-amber-500" />
                    ) : (
                      <Lightbulb className="h-4 w-4 text-indigo-500" />
                    )}
                    {currentCard.title}
                  </span>
                  {isCardOpened && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                      Revealed
                    </span>
                  )}
                </div>

                <p className="mt-4 text-lg font-extrabold tracking-tight text-slate-900">
                  {currentCard.prompt}
                </p>

                {isCardOpened ? (
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {currentCard.detail}
                  </p>
                ) : (
                  <p className="mt-6 text-xs font-bold uppercase tracking-wider text-indigo-600">
                    Tap card to reveal answer →
                  </p>
                )}
              </div>
            </button>
          </div>

          {/* Deck Back / Forward Controls */}
          <div className="mx-auto mt-4 flex max-w-2xl items-center justify-between">
            <button
              type="button"
              onClick={() => setCardIndex((prev) => Math.max(0, prev - 1))}
              disabled={cardIndex === 0}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev Card
            </button>
            <button
              type="button"
              onClick={() => setCardIndex((prev) => Math.min(playCards.length - 1, prev + 1))}
              disabled={cardIndex === playCards.length - 1}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-40"
            >
              Next Card
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* Quiz Section with Private One-Go Completion & Reset */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Mastery Quiz</h3>
            <p className="text-xs text-slate-500">
              Private to your current session — never visible to other visitors.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              {answeredCount}/{exercises.length} answered
            </span>
            {(answeredCount > 0 || savedSessionId) && (
              <button
                type="button"
                onClick={onResetQuiz}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Quiz
              </button>
            )}
          </div>
        </div>

        {/* Quiz Questions (hidden once saved in one go, replaced by clean finish card!) */}
        {savedSessionId ? (
          <div className="mt-5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Award className="h-9 w-9 text-amber-300" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-100">
                    Attempt Completed
                  </p>
                  <p className="text-3xl font-extrabold">{scorePct}% Mastery</p>
                  <p className="mt-0.5 text-xs text-indigo-100">
                    {correctCount}/{exercises.length} correct · Summary clears when you reset or switch topics.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/report/${savedSessionId}`}
                  className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
                >
                  Open Shareable Report →
                </Link>
                <button
                  type="button"
                  onClick={onResetQuiz}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/25"
                >
                  <RotateCcw className="h-4 w-4" />
                  Start Fresh
                </button>
              </div>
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
        ) : (
          <>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {exercises.map((ex, qIdx) => {
                const chosen = selectedAnswers[ex.id];
                const hasAnswered = chosen !== undefined;
                return (
                  <div
                    key={ex.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                  >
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
                      <p className="mt-3 text-xs leading-relaxed text-slate-600">
                        {ex.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {allAnswered && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                    All Questions Answered
                  </p>
                  <p className="text-lg font-extrabold text-slate-900">
                    Score: {scorePct}% ({correctCount}/{exercises.length} correct)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSaveReport}
                  disabled={savingSession}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-70"
                >
                  {savingSession && <Loader2 className="h-4 w-4 animate-spin" />}
                  {savingSession ? "Generating AI Coach Note..." : "Finish & Get AI Coach Note"}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
