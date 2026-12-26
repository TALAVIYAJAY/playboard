"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Sparkles,
  XCircle,
} from "lucide-react";

import { UI_STRINGS } from "@/lib/i18n";
import { AvatarMood, Exercise, LanguageCode, PlayCard } from "@/types/storyboard";

interface PlayCardsDeckProps {
  playCards: PlayCard[];
  exercises: Exercise[];
  exploredIds: string[];
  selectedAnswers: Record<string, number>;
  savedSessionId: string | null;
  savingSession: boolean;
  language: LanguageCode;
  onCardClick: (card: PlayCard) => void;
  onAnswerSelect: (exercise: Exercise, optionIdx: number, mood: AvatarMood, message: string) => void;
  onSaveReport: () => void;
}

export function PlayCardsDeck({
  playCards,
  exercises,
  exploredIds,
  selectedAnswers,
  savedSessionId,
  savingSession,
  language,
  onCardClick,
  onAnswerSelect,
  onSaveReport,
}: PlayCardsDeckProps) {
  const t = UI_STRINGS[language];
  const answeredCount = Object.keys(selectedAnswers).length;
  const allAnswered = exercises.length > 0 && answeredCount === exercises.length;

  const correctCount = exercises.reduce((acc, ex) => {
    return acc + (selectedAnswers[ex.id] === ex.correct_index ? 1 : 0);
  }, 0);
  const scorePct = exercises.length > 0 ? Math.round((correctCount / exercises.length) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Play Cards */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">{t.playCardsTitle}</h3>
          <span className="text-xs font-medium text-slate-500">
            {exploredIds.length}/{playCards.length} explored
          </span>
        </div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
          {playCards.map((card) => {
            const opened = exploredIds.includes(card.id);
            const icon =
              card.kind === "mistake" ? (
                <AlertTriangle className="h-4 w-4 text-rose-500" />
              ) : card.kind === "tip" ? (
                <Sparkles className="h-4 w-4 text-amber-500" />
              ) : (
                <Lightbulb className="h-4 w-4 text-indigo-500" />
              );

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onCardClick(card)}
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  opened
                    ? "border-indigo-300 bg-indigo-50/50"
                    : "border-slate-200 bg-slate-50/60 hover:border-indigo-300 hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    {icon}
                    {card.title}
                  </span>
                  {opened && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                </div>
                <p className="mt-1 text-xs font-medium text-slate-700">{card.prompt}</p>
                {opened && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{card.detail}</p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Quiz Exercises */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">{t.exercisesTitle}</h3>
          <span className="text-xs font-semibold text-indigo-600">
            {answeredCount}/{exercises.length} answered
          </span>
        </div>

        <div className="mt-4 space-y-4">
          {exercises.map((ex, qIdx) => {
            const chosen = selectedAnswers[ex.id];
            const hasAnswered = chosen !== undefined;
            return (
              <div key={ex.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
                <p className="text-xs font-bold text-slate-800">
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
                        onClick={() =>
                          onAnswerSelect(
                            ex,
                            optIdx,
                            optIdx === ex.correct_index ? "cheering" : "warning",
                            optIdx === ex.correct_index
                              ? `Spot on! ${ex.explanation}`
                              : `Close! ${ex.explanation}`,
                          )
                        }
                        className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${cls}`}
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
                  <p className="mt-2 text-xs text-slate-600">{ex.explanation}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Score & Shareable Mastery Report */}
        {allAnswered && (
          <div className="mt-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 p-4 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-300" />
                <div>
                  <p className="text-xs font-semibold text-white/80">Mastery Score</p>
                  <p className="text-xl font-bold">{scorePct}%</p>
                </div>
              </div>
              <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold">
                {correctCount}/{exercises.length} correct
              </span>
            </div>

            {savedSessionId ? (
              <Link
                href={`/report/${savedSessionId}`}
                className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-white px-4 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50"
              >
                {t.viewReport}
              </Link>
            ) : (
              <button
                type="button"
                onClick={onSaveReport}
                disabled={savingSession}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-70"
              >
                {savingSession && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {t.submitQuiz}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
