"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BookOpen, Layers, Loader2, PlayCircle, Sparkles } from "lucide-react";

import { Navbar } from "@/components/Navbar";
import { PlayQuizView } from "@/components/PlayQuizView";
import { VisualTourView } from "@/components/VisualTourView";
import { speakText, stopSpeaking } from "@/lib/speech";
import {
  AvatarMood,
  AvatarPersonaId,
  Exercise,
  Lesson,
  LessonSummary,
  PlayCard,
  SessionAnswer,
} from "@/types/storyboard";

type SectionTab = "tour" | "quiz";

export default function StudioPage() {
  const [persona, setPersona] = useState<AvatarPersonaId>("nova");
  const [activeTab, setActiveTab] = useState<SectionTab>("tour");
  const [subjectFilter, setSubjectFilter] = useState<string>("All");

  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(true);
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const [tutorMood, setTutorMood] = useState<AvatarMood>("explaining");
  const [tutorMessage, setTutorMessage] = useState(
    "Pick any topic below to start a guided visual tour!",
  );

  const [exploredIds, setExploredIds] = useState<string[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [savingSession, setSavingSession] = useState(false);
  const [savedSessionId, setSavedSessionId] = useState<string | null>(null);
  const [savedCoachNote, setSavedCoachNote] = useState<string | null>(null);

  const subjects = useMemo(() => {
    const unique = Array.from(new Set(lessons.map((l) => l.subject)));
    return ["All", ...unique];
  }, [lessons]);

  const filteredLessons = useMemo(() => {
    if (subjectFilter === "All") return lessons;
    return lessons.filter((l) => l.subject === subjectFilter);
  }, [lessons, subjectFilter]);

  const resetLessonState = useCallback((lesson: Lesson) => {
    stopSpeaking();
    setSpeaking(false);
    setActiveLesson(lesson);
    setActiveTab("tour");
    setStepIndex(0);
    setIsPlaying(false);
    setExploredIds([]);
    setSelectedAnswers({});
    setSavedSessionId(null);
    setSavedCoachNote(null);
    const firstStep = lesson.storyboard.steps[0];
    setTutorMood(firstStep?.avatar_mood || "explaining");
    setTutorMessage(firstStep?.narration || lesson.storyboard.intro);
  }, []);

  const loadLessonBySlug = useCallback(
    async (slug: string) => {
      setLoadingLesson(true);
      setApiNotice(null);
      try {
        const res = await fetch(`/api/py/lessons/${slug}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: Lesson = await res.json();
        resetLessonState(data);
      } catch (err) {
        setApiNotice(err instanceof Error ? err.message : "Failed to load lesson");
      } finally {
        setLoadingLesson(false);
      }
    },
    [resetLessonState],
  );

  useEffect(() => {
    async function init() {
      setLoadingLesson(true);
      try {
        const res = await fetch("/api/py/lessons", { cache: "no-store" });
        if (!res.ok) {
          throw new Error("Backend offline — start FastAPI locally or visit live Vercel URL.");
        }
        const data = (await res.json()) as { lessons: LessonSummary[] };
        const sorted = data.lessons || [];
        setLessons(sorted);
        const preferred =
          sorted.find((l) => l.slug === "python-lists") || sorted[0];
        if (preferred) {
          await loadLessonBySlug(preferred.slug);
        } else {
          setLoadingLesson(false);
        }
      } catch (err) {
        setApiNotice(err instanceof Error ? err.message : "Unable to load catalog");
        setLoadingLesson(false);
      }
    }
    void init();
    return () => stopSpeaking();
  }, [loadLessonBySlug]);

  const speakIfEnabled = useCallback(
    (text: string) => {
      if (!voiceEnabled) return;
      speakText(
        text,
        () => setSpeaking(true),
        () => setSpeaking(false),
      );
    },
    [voiceEnabled],
  );

  const handleSelectStep = useCallback(
    (idx: number) => {
      if (!activeLesson) return;
      const step = activeLesson.storyboard.steps[idx];
      if (!step) return;
      setStepIndex(idx);
      setTutorMood(step.avatar_mood);
      setTutorMessage(step.narration);
      speakIfEnabled(step.narration);
    },
    [activeLesson, speakIfEnabled],
  );

  // Auto-play timer for Guided Visual Tour
  useEffect(() => {
    if (!isPlaying || !activeLesson || activeTab !== "tour") return;
    const total = activeLesson.storyboard.steps.length;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        const next = prev + 1;
        if (next >= total) {
          setIsPlaying(false);
          return prev;
        }
        const step = activeLesson.storyboard.steps[next];
        if (step) {
          setTutorMood(step.avatar_mood);
          setTutorMessage(step.narration);
          speakIfEnabled(step.narration);
        }
        return next;
      });
    }, 3800);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeLesson, activeTab, speakIfEnabled]);

  const handleSwitchTab = (tab: SectionTab) => {
    setActiveTab(tab);
    if (tab !== "tour") {
      setIsPlaying(false);
      stopSpeaking();
      setSpeaking(false);
    }
  };

  const handleCardClick = (card: PlayCard) => {
    setExploredIds((prev) => (prev.includes(card.id) ? prev : [...prev, card.id]));
  };

  const handleAnswerSelect = (exercise: Exercise, optionIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [exercise.id]: optionIdx }));
  };

  const handleSaveReport = async () => {
    if (!activeLesson) return;
    setSavingSession(true);
    const exercises = activeLesson.storyboard.exercises;
    const answers: SessionAnswer[] = exercises.map((ex) => {
      const idx = selectedAnswers[ex.id] ?? -1;
      return {
        question_id: ex.id,
        question: ex.question,
        selected_option: ex.options[idx] || "—",
        correct_option: ex.options[ex.correct_index],
        is_correct: idx === ex.correct_index,
      };
    });
    const correctCount = answers.filter((a) => a.is_correct).length;
    const score = exercises.length > 0 ? Math.round((correctCount / exercises.length) * 100) : 0;

    try {
      const res = await fetch("/api/py/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lesson_slug: activeLesson.slug,
          lesson_title: activeLesson.title,
          learner_name: "Guest Learner",
          language: "en",
          score,
          correct_count: correctCount,
          total_questions: exercises.length,
          cards_explored: exploredIds.length,
          answers,
        }),
      });
      if (!res.ok) throw new Error("Failed to save report");
      const saved = (await res.json()) as { id: string; coach_note?: string };
      setSavedSessionId(saved.id);
      setSavedCoachNote(saved.coach_note || null);
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : "Could not save mastery report");
    } finally {
      setSavingSession(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Curated Read-Only Catalog (Zero cross-user pollution) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-indigo-600" />
              <h1 className="text-sm font-bold text-slate-900">
                Curated Library ({lessons.length} Topics · 5 Subjects)
              </h1>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {subjects.map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSubjectFilter(subj)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    subjectFilter === subj
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap gap-2">
            {filteredLessons.map((lesson) => {
              const selected = activeLesson?.slug === lesson.slug;
              return (
                <button
                  key={lesson.slug}
                  type="button"
                  onClick={() => void loadLessonBySlug(lesson.slug)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    selected
                      ? "bg-slate-900 text-white shadow-sm"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
                  }`}
                >
                  <span>{lesson.title}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] ${
                      selected ? "bg-white/20 text-white" : "bg-white text-slate-500"
                    }`}
                  >
                    {lesson.subject}
                  </span>
                </button>
              );
            })}
          </div>

          {apiNotice && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
              {apiNotice}
            </p>
          )}
        </section>

        {/* Clean 2-Section Switcher */}
        {activeLesson && !loadingLesson && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
              <button
                type="button"
                onClick={() => handleSwitchTab("tour")}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                  activeTab === "tour"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <PlayCircle className="h-4 w-4" />
                1. Visual Tour
              </button>
              <button
                type="button"
                onClick={() => handleSwitchTab("quiz")}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                  activeTab === "quiz"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Layers className="h-4 w-4" />
                2. Play Cards &amp; Quiz
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <Sparkles className="h-3.5 w-3.5" />
              Preloaded · Instant Switching (0 LLM Calls)
            </span>
          </div>
        )}

        {/* Active Section */}
        <div className="mt-5">
          {loadingLesson ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white py-24 text-slate-500">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
              <p className="mt-3 text-sm font-medium">Loading PlayBoard Studio...</p>
            </div>
          ) : activeLesson ? (
            activeTab === "tour" ? (
              <VisualTourView
                lesson={activeLesson}
                persona={persona}
                onPersonaChange={setPersona}
                stepIndex={stepIndex}
                isPlaying={isPlaying}
                voiceEnabled={voiceEnabled}
                speaking={speaking}
                tutorMessage={tutorMessage}
                tutorMood={tutorMood}
                onSelectStep={handleSelectStep}
                onTogglePlay={() => setIsPlaying((p) => !p)}
                onToggleVoice={() => {
                  if (voiceEnabled) {
                    stopSpeaking();
                    setSpeaking(false);
                    setVoiceEnabled(false);
                  } else {
                    setVoiceEnabled(true);
                    const step = activeLesson.storyboard.steps[stepIndex];
                    if (step) {
                      speakText(
                        step.narration,
                        () => setSpeaking(true),
                        () => setSpeaking(false),
                      );
                    }
                  }
                }}
                onTutorReply={(answer, mood) => {
                  setTutorMood(mood);
                  setTutorMessage(answer);
                  speakIfEnabled(answer);
                }}
                onContinueToQuiz={() => handleSwitchTab("quiz")}
              />
            ) : (
              <PlayQuizView
                lesson={activeLesson}
                exploredIds={exploredIds}
                selectedAnswers={selectedAnswers}
                savedSessionId={savedSessionId}
                savedCoachNote={savedCoachNote}
                savingSession={savingSession}
                onCardClick={handleCardClick}
                onAnswerSelect={handleAnswerSelect}
                onSaveReport={() => void handleSaveReport()}
                onBackToTour={() => handleSwitchTab("tour")}
              />
            )
          ) : (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
              Could not load lessons from <code>/api/py/lessons</code>. Start FastAPI locally with{" "}
              <code>uvicorn api.index:app --reload --port 8000</code> or test live on Vercel.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
