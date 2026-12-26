"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Loader2,
  Printer,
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

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Studio
          </Link>
          {session && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
          )}
        </div>

        {loading ? (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-slate-200 bg-white py-16">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
            <p className="mt-3 text-sm text-slate-500">Loading Proof-of-Mastery Report...</p>
          </div>
        ) : error || !session ? (
          <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
            {error || "Report not found."}
          </div>
        ) : (
          <article className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-8 text-white">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
                    PlayBoard · Proof-of-Mastery Card
                  </p>
                  <h1 className="mt-1 text-2xl font-bold">{session.lesson_title}</h1>
                  <p className="mt-1 text-sm text-indigo-100">
                    Learner: {session.learner_name} · Report ID: <code>{session.id}</code>
                  </p>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-white/15 px-5 py-3 backdrop-blur">
                  <Award className="h-8 w-8 text-amber-300" />
                  <div>
                    <p className="text-xs font-medium text-indigo-100">Mastery Score</p>
                    <p className="text-3xl font-extrabold leading-none">{session.score}%</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4 text-center ring-1 ring-slate-200">
                  <p className="text-xs font-semibold text-slate-500">Quiz Accuracy</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {session.correct_count}/{session.total_questions}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 text-center ring-1 ring-slate-200">
                  <p className="text-xs font-semibold text-slate-500">Play Cards Explored</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">{session.cards_explored}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 text-center ring-1 ring-slate-200">
                  <p className="text-xs font-semibold text-slate-500">Language</p>
                  <p className="mt-1 text-lg font-bold uppercase text-slate-900">{session.language}</p>
                </div>
              </div>

              {session.coach_note && (
                <div className="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-700">
                    <Sparkles className="h-4 w-4" />
                    Personalized AI Mistake Coach
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-800">
                    {session.coach_note}
                  </p>
                </div>
              )}

              <h2 className="mt-6 text-sm font-bold text-slate-900">Answer Breakdown</h2>
              <div className="mt-3 space-y-3">
                {session.answers.map((ans, idx) => (
                  <div
                    key={`${ans.question_id}-${idx}`}
                    className={`rounded-xl border p-4 ${
                      ans.is_correct
                        ? "border-emerald-200 bg-emerald-50/50"
                        : "border-rose-200 bg-rose-50/50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        Q{idx + 1}. {ans.question}
                      </p>
                      {ans.is_correct ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-700">
                      Your answer: <strong>{ans.selected_option}</strong>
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
          </article>
        )}
      </main>
    </div>
  );
}
