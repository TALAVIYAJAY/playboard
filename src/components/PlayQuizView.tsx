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
  const [questionIndex, setQuestionIndex] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);

  useEffect(() => {
    setQuestionIndex(0);
    setCardIndex(0);
  }, [lesson.slug]);

  const goToQuestion = (idx: number) => {
    const clamped = Math.max(0, Math.min(exercises.length - 1, idx));
    setQuestionIndex(clamped);
    // Automatically sync paired Play Card hint with the active question
    if (playCards.length > 0) {
      setCardIndex(Math.min(clamped, playCards.length - 1));
    }
  };

  const handleReset = () => {
    setQuestionIndex(0);
    setCardIndex(0);
    onResetQuiz();
  };

  const activeEx = exercises[questionIndex] || exercises[0];
  const currentCard = playCards[cardIndex] || playCards[0];
  const isCardOpened = currentCard ? exploredIds.includes(currentCard.id) : false;

  const attemptedLabels = exercises
    .map((ex, idx) => (selectedAnswers[ex.id] !== undefined ? `Q${idx + 1}` : null))
    .filter((v): v is string => v !== null);
  const notAttemptedLabels = exercises
    .map((ex, idx) => (selectedAnswers[ex.id] === undefined ? `Q${idx + 1}` : null))
    .filter((v): v is string => v !== null);
  const answeredCount = attemptedLabels.length;
  const allAnswered = exercises.length > 0 && answeredCount === exercises.length;
  const correctCount = exercises.reduce(
    (acc, ex) => acc + (selectedAnswers[ex.id] === ex.correct_index ? 1 : 0),
    0,
  );
  const scorePct = exercises.length > 0 ? Math.round((correctCount / exercises.length) * 100) : 0;

  const chosen = activeEx ? selectedAnswers[activeEx.id] : undefined;
  const hasAnswered = chosen !== undefined;
  const isLastQuestion = questionIndex === exercises.length - 1;

  return (
    <div className="flex flex-1 flex-col gap-3">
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

      {/* Exact 72% One-by-One Quiz / 28% Synced Play Card Hint — fills remaining height */}
      <div className="grid flex-1 items-stretch gap-3.5 lg:grid-cols-[minmax(0,72fr)_minmax(240px,28fr)]">
        {/* LEFT — 72% Width: One-by-One Mastery Quiz */}
        <section
          data-tour="quiz-panel"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                {savedSessionId
                  ? "Quiz Complete"
                  : `Question ${questionIndex + 1} of ${exercises.length}`}
              </p>
              <h3 className="text-base font-bold text-slate-900">Mastery Quiz</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                Attempted: {attemptedLabels.length > 0 ? attemptedLabels.join(", ") : "None"}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                Not Attempted: {notAttemptedLabels.length > 0 ? notAttemptedLabels.join(", ") : "None"}
              </span>
              {(answeredCount > 0 || savedSessionId) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {savedSessionId ? (
            <div className="my-4 flex flex-1 flex-col justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Award className="h-10 w-10 text-amber-300" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-100">
                      Completed
                    </p>
                    <p className="text-3xl font-extrabold leading-none">{scorePct}%</p>
                    <p className="mt-1 text-xs text-indigo-100">
                      {correctCount}/{exercises.length} correct · Private to your session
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
                    onClick={handleReset}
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
            activeEx && (
              <>
                {/* Active Question Body */}
                <div className="my-4 flex-1">
                  <p className="text-base font-bold leading-snug text-slate-900 sm:text-lg">
                    {activeEx.question}
                  </p>

                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {activeEx.options.map((opt, optIdx) => {
                      const isSelected = chosen === optIdx;
                      const isRight = optIdx === activeEx.correct_index;
                      let cls =
                        "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/50";
                      if (hasAnswered) {
                        if (isRight) {
                          cls = "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-100";
                        } else if (isSelected && !isRight) {
                          cls = "border-rose-400 bg-rose-50 text-rose-900 ring-2 ring-rose-100";
                        } else {
                          cls = "border-slate-200 bg-white/60 text-slate-400";
                        }
                      }

                      return (
                        <button
                          key={`${activeEx.id}-${optIdx}`}
                          type="button"
                          disabled={hasAnswered}
                          onClick={() => onAnswerSelect(activeEx, optIdx)}
                          className={`flex min-h-[54px] w-full items-center justify-between gap-2 rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition ${cls}`}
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
                    <div
                      className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                        chosen === activeEx.correct_index
                          ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                          : "border-amber-200 bg-amber-50/70 text-amber-900"
                      }`}
                    >
                      <strong>{chosen === activeEx.correct_index ? "Correct! " : "Good try: "}</strong>
                      {activeEx.explanation}
                    </div>
                  )}
                </div>

                {/* One-by-One Question Navigation */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => goToQuestion(questionIndex - 1)}
                    disabled={questionIndex === 0}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev Question
                  </button>

                  {/* Clickable Numbered Question Status Pills (jump directly!) */}
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {exercises.map((ex, idx) => {
                      const ans = selectedAnswers[ex.id];
                      const active = idx === questionIndex;
                      const isCorrect = ans !== undefined && ans === ex.correct_index;
                      const isWrong = ans !== undefined && ans !== ex.correct_index;
                      const pillCls =
                        ans === undefined
                          ? active
                            ? "border-indigo-600 bg-indigo-600 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
                          : isCorrect
                            ? active
                              ? "border-emerald-600 bg-emerald-600 text-white ring-2 ring-emerald-200"
                              : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                            : active
                              ? "border-rose-500 bg-rose-500 text-white ring-2 ring-rose-200"
                              : "border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100";
                      return (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => goToQuestion(idx)}
                          title={
                            ans === undefined
                              ? `Q${idx + 1}: Not answered`
                              : isCorrect
                                ? `Q${idx + 1}: Correct`
                                : `Q${idx + 1}: Answered`
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${pillCls}`}
                        >
                          Q{idx + 1}
                          {isCorrect && <span aria-hidden="true">✓</span>}
                          {isWrong && <span aria-hidden="true">✕</span>}
                        </button>
                      );
                    })}
                  </div>

                  {allAnswered ? (
                    <button
                      type="button"
                      onClick={onSaveReport}
                      disabled={savingSession}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-70"
                    >
                      {savingSession && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {savingSession ? "Loading Report..." : "Finish"}
                    </button>
                  ) : isLastQuestion ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-200 px-5 py-1.5 text-xs font-bold text-slate-400"
                    >
                      Finish
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => goToQuestion(questionIndex + 1)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Next Question
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </>
            )
          )}
        </section>

        {/* RIGHT — 28% Width: Synced Stacked Play Card Hint Deck */}
        {currentCard && (
          <section
            data-tour="playcard-deck"
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                  Synced Hint Card
                </p>
                <h3 className="text-sm font-bold text-slate-900">
                  Play Card {cardIndex + 1}/{playCards.length}
                </h3>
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
                className={`relative z-10 flex h-full min-h-[175px] w-full flex-col justify-between rounded-xl border-2 p-4 text-left shadow-sm transition sm:min-h-[210px] ${
                  isCardOpened
                    ? "border-indigo-500 bg-white"
                    : "border-slate-300 bg-gradient-to-br from-white to-indigo-50/50 hover:border-indigo-400"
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
                    <p className="mt-5 text-[11px] font-bold uppercase tracking-wide text-indigo-600">
                      Need a hint? Tap card →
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
