"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, ChevronDown, ChevronUp, Layers, Loader2, PlayCircle } from "lucide-react";

import { Navbar } from "@/components/Navbar";
import { PlayQuizView } from "@/components/PlayQuizView";
import { ProductTour, TourStep } from "@/components/ProductTour";
import { VisualTourView } from "@/components/VisualTourView";
import { speakText, stopSpeaking } from "@/lib/speech";
import {
  AvatarMood,
  Exercise,
  Lesson,
  LessonSummary,
  PlayCard,
  SessionAnswer,
} from "@/types/storyboard";

type SectionTab = "tour" | "quiz";

const PLAYBOARD_TOUR_STEPS: TourStep[] = [
  {
    target: "library-btn",
    title: "1. Pick Any Topic",
    description: "Click here to browse curated topics across 5 subjects. The menu auto-closes so your learning stage stays spacious.",
    tab: "tour",
  },
  {
    target: "visual-stage",
    title: "2. Meet Nova & the Whiteboard",
    description: "Watch Nova point to animated visual steps, arrays, flowcharts, and comparison bars synced with narration.",
    tab: "tour",
  },
  {
    target: "tour-controls",
    title: "3. Step & Listen Controls",
    description: "Use Back / Next (or arrow keys) to move steps. Click Listen once and voice continues automatically as you step through.",
    tab: "tour",
  },
  {
    target: "ask-nova",
    title: "4. Instant Help Buttons",
    description: "Tap Explain Simpler, Real-Life Analogy, Common Trap, or Quick Example for instant clarification on the current step.",
    tab: "tour",
  },
  {
    target: "section-tabs",
    title: "5. Switch to Practice",
    description: "Jump anytime between the Visual Tour and the Play Cards & Quiz practice studio.",
    tab: "quiz",
  },
  {
    target: "quiz-panel",
    title: "6. Synced Quiz & Report",
    description: "Answer questions one by one while the matching Play Card hint sits beside you. Finish to get a personalized AI Coach note.",
    tab: "quiz",
  },
];

export default function StudioPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SectionTab>("tour");
  const [subjectFilter, setSubjectFilter] = useState<string>("All");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);

  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(true);
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  const [stepIndex, setStepIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [audioSticky, setAudioSticky] = useState(false);

  const [tutorMood, setTutorMood] = useState<AvatarMood>("explaining");
  const [tutorMessage, setTutorMessage] = useState(
    "Press Play Explanation to hear Nova explain this step!",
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

  const clearQuizState = useCallback(() => {
    setSelectedAnswers({});
    setSavedSessionId(null);
    setSavedCoachNote(null);
  }, []);

  const resetLessonState = useCallback(
    (lesson: Lesson) => {
      stopSpeaking();
      setSpeaking(false);
      setAudioSticky(false);
      setActiveLesson(lesson);
      setActiveTab("tour");
      setStepIndex(0);
      setExploredIds([]);
      setLibraryOpen(false);
      clearQuizState();
      const firstStep = lesson.storyboard.steps[0];
      setTutorMood(firstStep?.avatar_mood || "explaining");
      setTutorMessage(firstStep?.narration || lesson.storyboard.intro);
    },
    [clearQuizState],
  );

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
        const topicParam =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("topic")
            : null;
        const preferred =
          (topicParam ? sorted.find((l) => l.slug === topicParam) : undefined) ||
          sorted.find((l) => l.slug === "python-lists") ||
          sorted[0];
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

  const playVoiceNow = useCallback((text: string) => {
    speakText(
      text,
      () => setSpeaking(true),
      () => setSpeaking(false),
    );
  }, []);

  const handleStopVoice = useCallback(() => {
    stopSpeaking();
    setSpeaking(false);
    setAudioSticky(false);
  }, []);

  const handleSelectStep = useCallback(
    (idx: number) => {
      if (!activeLesson) return;
      const step = activeLesson.storyboard.steps[idx];
      if (!step) return;
      stopSpeaking();
      setSpeaking(false);
      setStepIndex(idx);
      setTutorMood(step.avatar_mood);
      setTutorMessage(step.narration);
      // Sticky Audio: once user clicks Listen, Back/Next auto-speaks the new step!
      if (audioSticky) {
        playVoiceNow(step.narration);
      }
    },
    [activeLesson, audioSticky, playVoiceNow],
  );

  const handleSwitchTab = (tab: SectionTab) => {
    handleStopVoice();
    setActiveTab(tab);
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
      router.push(`/report/${saved.id}`);
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : "Could not save mastery report");
    } finally {
      setSavingSession(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-slate-50 lg:h-screen lg:overflow-hidden">
      <Navbar
        onLogoClick={() => {
          setLibraryOpen(false);
          setTourOpen(false);
          setSubjectFilter("All");
          const home = lessons.find((l) => l.slug === "python-lists") || lessons[0];
          if (home) {
            if (activeLesson?.slug === home.slug) {
              resetLessonState(activeLesson);
            } else {
              void loadLessonBySlug(home.slug);
            }
          }
        }}
        onStartTour={
          activeLesson && !loadingLesson
            ? () => {
                setLibraryOpen(false);
                setActiveTab("tour");
                setTourOpen(true);
              }
            : undefined
        }
      />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-3 py-2.5 sm:px-6 lg:min-h-0">
        {/* Compact Top Control Bar: Collapsible Library + 2-Tab Switcher on 1 Line */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
          {/* Collapsible Library Toggle */}
          <button
            type="button"
            data-tour="library-btn"
            onClick={() => setLibraryOpen((o) => !o)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:border-indigo-300 hover:bg-indigo-50"
          >
            <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
            <span>{activeLesson ? activeLesson.title : "Curated Library"}</span>
            {activeLesson && (
              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
                {activeLesson.subject}
              </span>
            )}
            <span className="ml-1 inline-flex items-center gap-0.5 text-[11px] font-semibold text-indigo-600">
              {libraryOpen ? "Hide" : `Topics (${lessons.length})`}
              {libraryOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </span>
          </button>

          {/* 2-Section Switcher */}
          {activeLesson && !loadingLesson && (
            <div data-tour="section-tabs" className="inline-flex w-full rounded-xl bg-slate-100 p-0.5 sm:w-auto">
              <button
                type="button"
                onClick={() => handleSwitchTab("tour")}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition sm:flex-none sm:px-3.5 ${
                  activeTab === "tour"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <PlayCircle className="h-3.5 w-3.5" />
                1. Visual Tour
              </button>
              <button
                type="button"
                onClick={() => handleSwitchTab("quiz")}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition sm:flex-none sm:px-3.5 ${
                  activeTab === "quiz"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                2. Play Cards &amp; Quiz
              </button>
            </div>
          )}
        </div>

        {/* Collapsible Curated Library Panel */}
        {libraryOpen && (
          <section className="mt-2 rounded-2xl border border-indigo-200 bg-white p-3.5 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-700">
                Choose a Topic ({lessons.length} Topics · 5 Subjects)
              </p>
              <div className="flex flex-wrap gap-1">
                {subjects.map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setSubjectFilter(subj)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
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

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {filteredLessons.map((lesson) => {
                const selected = activeLesson?.slug === lesson.slug;
                return (
                  <button
                    key={lesson.slug}
                    type="button"
                    onClick={() => void loadLessonBySlug(lesson.slug)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
                    }`}
                  >
                    <span>{lesson.title}</span>
                    <span
                      className={`rounded px-1 py-0.5 text-[10px] ${
                        selected ? "bg-white/20 text-white" : "bg-white text-slate-500"
                      }`}
                    >
                      {lesson.subject}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {apiNotice && (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
            {apiNotice}
          </p>
        )}

        {/* Main Viewport Stage */}
        <div className="mt-2.5 flex flex-1 flex-col lg:min-h-0">
          {loadingLesson ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-slate-500">
              <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
              <p className="mt-2 text-xs font-medium">Loading PlayBoard Studio...</p>
            </div>
          ) : activeLesson ? (
            activeTab === "tour" ? (
              <VisualTourView
                lesson={activeLesson}
                stepIndex={stepIndex}
                speaking={speaking}
                tutorMessage={tutorMessage}
                tutorMood={tutorMood}
                onSelectStep={handleSelectStep}
                onPlayVoice={() => {
                  const step = activeLesson.storyboard.steps[stepIndex];
                  const textToSpeak = tutorMessage || step?.narration || "";
                  if (textToSpeak) {
                    setAudioSticky(true);
                    playVoiceNow(textToSpeak);
                  }
                }}
                onStopVoice={handleStopVoice}
                onTutorReply={(answer, mood) => {
                  setTutorMood(mood);
                  setTutorMessage(answer);
                  if (audioSticky) {
                    playVoiceNow(answer);
                  }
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
                onResetQuiz={clearQuizState}
                onBackToTour={() => handleSwitchTab("tour")}
              />
            )
          ) : (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
              Could not load lessons from <code>/api/py/lessons</code>.
            </div>
          )}
        </div>
      </main>

      {/* Animated Spotlight Product Tour */}
      {activeLesson && !loadingLesson && (
        <ProductTour
          open={tourOpen}
          steps={PLAYBOARD_TOUR_STEPS}
          onStepChange={(step) => {
            if (step.tab && step.tab !== activeTab) {
              handleSwitchTab(step.tab);
            }
          }}
          onClose={() => setTourOpen(false)}
        />
      )}
    </div>
  );
}
