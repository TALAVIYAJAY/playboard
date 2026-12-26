"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Loader2, Mic, MicOff, Sparkles, Wand2 } from "lucide-react";

import { Navbar } from "@/components/Navbar";
import { PlayCardsDeck } from "@/components/PlayCardsDeck";
import { TutorAvatar } from "@/components/TutorAvatar";
import { Whiteboard } from "@/components/Whiteboard";
import { UI_STRINGS } from "@/lib/i18n";
import { getEnglishVoices, speakText, startVoiceInput, stopSpeaking, VoiceOption } from "@/lib/speech";
import {
  AvatarMood,
  AvatarPersonaId,
  Exercise,
  LanguageCode,
  Lesson,
  LessonSummary,
  PlayCard,
  SessionAnswer,
} from "@/types/storyboard";

export default function StudioPage() {
  const language: LanguageCode = "en";
  const [persona, setPersona] = useState<AvatarPersonaId>("nova");
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(true);
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  const [topicInput, setTopicInput] = useState("");
  const [generating, setGenerating] = useState(false);
  const [listening, setListening] = useState(false);

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const [avatarMood, setAvatarMood] = useState<AvatarMood>("explaining");
  const [avatarMessage, setAvatarMessage] = useState(
    "Pick a hero topic or ask anything — I'll draw it live on the whiteboard!",
  );

  const [exploredIds, setExploredIds] = useState<string[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [savingSession, setSavingSession] = useState(false);
  const [savedSessionId, setSavedSessionId] = useState<string | null>(null);

  const t = UI_STRINGS[language];

  const resetLessonState = useCallback((lesson: Lesson) => {
    stopSpeaking();
    setActiveLesson(lesson);
    setStepIndex(0);
    setIsPlaying(false);
    setExploredIds([]);
    setSelectedAnswers({});
    setSavedSessionId(null);
    const firstStep = lesson.storyboard.steps[0];
    setAvatarMood(firstStep?.avatar_mood || "explaining");
    setAvatarMessage(firstStep?.narration || lesson.storyboard.intro);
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
        if (!res.ok) throw new Error("Backend offline — start FastAPI locally or visit live Vercel URL.");
        const data = (await res.json()) as { lessons: LessonSummary[] };
        setLessons(data.lessons || []);
        const firstSlug = data.lessons?.[0]?.slug;
        if (firstSlug) {
          await loadLessonBySlug(firstSlug);
        } else {
          setLoadingLesson(false);
        }
      } catch (err) {
        setApiNotice(err instanceof Error ? err.message : "Unable to connect to /api/py/lessons");
        setLoadingLesson(false);
      }
    }
    void init();
    return () => stopSpeaking();
  }, [loadLessonBySlug]);

  useEffect(() => {
    const loadVoices = () => {
      const list = getEnglishVoices();
      setVoices(list);
      setSelectedVoice((prev) => (prev && list.some((v) => v.name === prev) ? prev : list[0]?.name || ""));
    };
    loadVoices();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
      return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    }
    return undefined;
  }, []);

  // Sync tutor narration & optional browser speech on step change
  const handleSelectStep = useCallback(
    (idx: number) => {
      if (!activeLesson) return;
      const step = activeLesson.storyboard.steps[idx];
      if (!step) return;
      setStepIndex(idx);
      setAvatarMood(step.avatar_mood);
      setAvatarMessage(step.narration);
      if (voiceEnabled) {
        speakText(
          step.narration,
          selectedVoice,
          () => setSpeaking(true),
          () => setSpeaking(false),
        );
      }
    },
    [activeLesson, selectedVoice, voiceEnabled],
  );

  // Auto-play timer for whiteboard steps
  useEffect(() => {
    if (!isPlaying || !activeLesson) return;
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
          setAvatarMood(step.avatar_mood);
          setAvatarMessage(step.narration);
          if (voiceEnabled) {
            speakText(
              step.narration,
              selectedVoice,
              () => setSpeaking(true),
              () => setSpeaking(false),
            );
          }
        }
        return next;
      });
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeLesson, voiceEnabled, selectedVoice]);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = topicInput.trim();
    if (cleaned.length < 2) return;
    setGenerating(true);
    setApiNotice(null);
    try {
      const res = await fetch("/api/py/lessons/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: cleaned, language }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        lesson: Lesson;
        cached: boolean;
        source: string;
      };
      resetLessonState(data.lesson);
      setLessons((prev) => {
        if (prev.some((l) => l.slug === data.lesson.slug)) return prev;
        return [data.lesson, ...prev];
      });
      setApiNotice(
        data.cached
          ? `Loaded from cache (0 Gemini API calls!) — "${data.lesson.title}"`
          : data.source === "gemini"
            ? `Generated live with Gemini 3.1 Flash-Lite and cached — "${data.lesson.title}"`
            : `Instant fallback whiteboard ready for "${data.lesson.title}"`,
      );
      setTopicInput("");
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : "Could not generate lesson");
    } finally {
      setGenerating(false);
    }
  };

  const handleVoicePrompt = () => {
    if (listening) {
      setListening(false);
      return;
    }
    setListening(true);
    startVoiceInput(
      (transcript) => setTopicInput(transcript),
      () => setListening(false),
    );
  };

  const handleCardClick = (card: PlayCard) => {
    setExploredIds((prev) => (prev.includes(card.id) ? prev : [...prev, card.id]));
    setAvatarMood(card.avatar_mood);
    setAvatarMessage(card.detail);
    if (voiceEnabled) {
      speakText(
        card.detail,
        selectedVoice,
        () => setSpeaking(true),
        () => setSpeaking(false),
      );
    }
  };

  const handleAnswerSelect = (
    exercise: Exercise,
    optionIdx: number,
    mood: AvatarMood,
    message: string,
  ) => {
    setSelectedAnswers((prev) => ({ ...prev, [exercise.id]: optionIdx }));
    setAvatarMood(mood);
    setAvatarMessage(message);
    if (voiceEnabled) {
      speakText(
        message,
        selectedVoice,
        () => setSpeaking(true),
        () => setSpeaking(false),
      );
    }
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
          language,
          score,
          correct_count: correctCount,
          total_questions: exercises.length,
          cards_explored: exploredIds.length,
          answers,
        }),
      });
      if (!res.ok) throw new Error("Failed to save report");
      const saved = (await res.json()) as { id: string };
      setSavedSessionId(saved.id);
    } catch (err) {
      setApiNotice(err instanceof Error ? err.message : "Could not save mastery report");
    } finally {
      setSavingSession(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar language={language} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Custom Topic Generator Bar */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <form onSubmit={(e) => void handleGenerate(e)} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Sparkles className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-500" />
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder={t.askPlaceholder}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <button
                type="button"
                onClick={handleVoicePrompt}
                title="Speak topic (browser mic)"
                className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 transition ${
                  listening
                    ? "bg-rose-100 text-rose-600"
                    : "text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                }`}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
            </div>
            <button
              type="submit"
              disabled={generating || topicInput.trim().length < 2}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              {generating ? t.generating : t.generateBtn}
            </button>
          </form>

          {/* Topic Selector Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {lessons.map((lesson) => {
              const selected = activeLesson?.slug === lesson.slug;
              return (
                <button
                  key={lesson.slug}
                  type="button"
                  onClick={() => void loadLessonBySlug(lesson.slug)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    selected
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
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
            <p className="mt-3 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-800">
              {apiNotice}
            </p>
          )}
        </section>

        {/* Main 3-Zone Stage */}
        {loadingLesson ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-slate-500">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            <p className="mt-3 text-sm font-medium">Loading PlayBoard Studio...</p>
          </div>
        ) : activeLesson ? (
          <section className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left: Reactive Tutor Avatar */}
            <div className="lg:col-span-3">
              <TutorAvatar
                persona={persona}
                onPersonaChange={setPersona}
                mood={avatarMood}
                speaking={speaking}
                message={avatarMessage}
                voices={voices}
                selectedVoice={selectedVoice}
                onVoiceChange={(name) => {
                  setSelectedVoice(name);
                  speakText(
                    avatarMessage,
                    name,
                    () => setSpeaking(true),
                    () => setSpeaking(false),
                  );
                }}
                onPreviewVoice={(name) => {
                  speakText(
                    `Hi! I am your PlayBoard tutor. Let's visualize ${activeLesson.title} together.`,
                    name,
                    () => setSpeaking(true),
                    () => setSpeaking(false),
                  );
                }}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  {activeLesson.is_seeded ? t.seededBadge : t.cachedBadge}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  {activeLesson.difficulty}
                </span>
              </div>
            </div>

            {/* Center: Interactive Animated Whiteboard */}
            <div className="lg:col-span-6">
              <Whiteboard
                title={activeLesson.title}
                codeSnippet={activeLesson.storyboard.code_snippet}
                steps={activeLesson.storyboard.steps}
                stepIndex={stepIndex}
                isPlaying={isPlaying}
                voiceEnabled={voiceEnabled}
                language={language}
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
                        selectedVoice,
                        () => setSpeaking(true),
                        () => setSpeaking(false),
                      );
                    }
                  }
                }}
              />
            </div>

            {/* Right: Play Cards & Exercises */}
            <div className="lg:col-span-3">
              <PlayCardsDeck
                playCards={activeLesson.storyboard.play_cards}
                exercises={activeLesson.storyboard.exercises}
                exploredIds={exploredIds}
                selectedAnswers={selectedAnswers}
                savedSessionId={savedSessionId}
                savingSession={savingSession}
                language={language}
                onCardClick={handleCardClick}
                onAnswerSelect={handleAnswerSelect}
                onSaveReport={() => void handleSaveReport()}
              />
            </div>
          </section>
        ) : (
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
            Could not load lessons from <code>/api/py/lessons</code>. On local dev, start FastAPI with{" "}
            <code>uvicorn api.index:app --reload --port 8000</code> (or test live on Vercel).
          </div>
        )}
      </main>
    </div>
  );
}
