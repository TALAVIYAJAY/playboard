"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Sparkles,
  XCircle,
} from "lucide-react";

import { Navbar } from "@/components/Navbar";
import { MasterySession } from "@/types/storyboard";

export default function ReportPage() {
  const params = useParams<{ id: string }>();
  const [session, setSession] = useState<MasterySession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bonusChoice, setBonusChoice] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/py/sessions/${params.id}`, { cache: "no-store" });
        if (!res.ok) throw new Error("Mastery report not found");
        const data: MasterySession = await res.json();
        setSession(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load report");
      } finally {
        setLoading(false);
      }
    }
    if (params.id) void load();
  }, [params.id]);

  const brief = session?.coach_brief;
  const bq = brief?.bonus_question;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Studio
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 flex flex-col items-center rounded-2xl border border-slate-200 bg-white py-16">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
            <p className="mt-3 text-sm text-slate-500">Loading Mastery Report...</p>
          </div>
        ) : error || !session ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
            {error || "Report not found."}
          </div>
        ) : (
          <article className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-5 text-white">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-100">
                    PlayBoard · Proof-of-Mastery Report
                  </p>
                  <h1 className="mt-0.5 text-2xl font-bold">{session.lesson_title}</h1>
                  <p className="mt-0.5 text-xs text-indigo-100">
                    {session.correct_count}/{session.total_questions} correct · {session.cards_explored} Play Cards explored
                  </p>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-2.5 backdrop-blur">
                  <Award className="h-7 w-7 text-amber-300" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-indigo-100">Score</p>
                    <p className="text-2xl font-extrabold leading-none">{session.score}%</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 p-5">
              {/* 4-Part AI Mastery Coach Brief */}
              {brief ? (
                <div className="grid gap-3 md:grid-cols-12">
                  {/* Diagnosis + Memory Hook */}
                  <div className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 md:col-span-7">
                    <div>
                      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-indigo-700">
                        <Sparkles className="h-3.5 w-3.5" />
                        AI Coach Diagnosis
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                        {brief.diagnosis}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white/90 px-3 py-2.5 ring-1 ring-indigo-100">
                      <p className="flex items-center gap-1 text-[11px] font-bold text-amber-700">
                        <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                        Memory Hook
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                        {brief.memory_hook}
                      </p>
                    </div>
                  </div>

                  {/* Recommended Next Topic */}
                  <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 md:col-span-5">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                        Recommended Next Topic
                      </p>
                      <p className="mt-1 text-base font-extrabold text-slate-900">
                        {brief.next_topic_title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700">
                        {brief.next_topic_reason}
                      </p>
                    </div>
                    <Link
                      href={`/?topic=${brief.next_topic_slug}`}
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
                    >
                      Start {brief.next_topic_title}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {/* Interactive Bonus AI Follow-Up Question */}
                  {bq && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 md:col-span-12">
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-indigo-700">
                          <Sparkles className="h-3.5 w-3.5" />
                          Bonus AI Follow-Up Check
                        </p>
                        {bonusChoice !== null && (
                          <span
                            className={`text-xs font-bold ${
                              bonusChoice === bq.correct_index ? "text-emerald-600" : "text-rose-600"
                            }`}
                          >
                            {bonusChoice === bq.correct_index ? "Nailed it!" : "Review below"}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-slate-900">{bq.question}</p>
                      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                        {bq.options.map((opt, idx) => {
                          const answered = bonusChoice !== null;
                          const isSelected = bonusChoice === idx;
                          const isRight = idx === bq.correct_index;
                          let cls =
                            "border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/50";
                          if (answered) {
                            if (isRight) cls = "border-emerald-500 bg-emerald-50 text-emerald-900";
                            else if (isSelected) cls = "border-rose-400 bg-rose-50 text-rose-900";
                            else cls = "border-slate-200 bg-white/60 text-slate-400";
                          }
                          return (
                            <button
                              key={`${idx}-${opt}`}
                              type="button"
                              disabled={answered}
                              onClick={() => setBonusChoice(idx)}
                              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${cls}`}
                            >
                              <span>{opt}</span>
                              {answered && isRight && (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              )}
                              {answered && isSelected && !isRight && (
                                <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {bonusChoice !== null && (
                        <p className="mt-2 text-xs text-slate-600">{bq.explanation}</p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                session.coach_note && (
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-700">
                      <Sparkles className="h-4 w-4" />
                      AI Coach Note
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                      {session.coach_note}
                    </p>
                  </div>
                )
              )}

              {/* Answer Breakdown */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Answer Breakdown
                </h2>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  {session.answers.map((ans, idx) => (
                    <div
                      key={`${ans.question_id}-${idx}`}
                      className={`rounded-xl border p-3 ${
                        ans.is_correct
                          ? "border-emerald-200 bg-emerald-50/50"
                          : "border-rose-200 bg-rose-50/50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-900">
                          Q{idx + 1}. {ans.question}
                        </p>
                        {ans.is_correct ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-slate-700">
                        Picked: <strong>{ans.selected_option}</strong>
                        {!ans.is_correct && (
                          <>
                            {" · "}Correct: <strong className="text-emerald-700">{ans.correct_option}</strong>
                          </>
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
