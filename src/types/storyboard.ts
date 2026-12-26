export type LanguageCode = "en";

export type AvatarMood = "explaining" | "thinking" | "cheering" | "curious" | "warning";

export type AvatarPersonaId = "nova";

export interface ArrayVisual {
  type: "array";
  title: string;
  items: string[];
  highlights?: number[];
  pointers?: Record<string, string>;
  badge?: string;
}

export interface FlowNode {
  id: string;
  label: string;
  sub?: string;
}

export interface FlowVisual {
  type: "flow";
  title: string;
  nodes: FlowNode[];
  active_index: number;
  arrow_label?: string;
  badge?: string;
}

export interface CompareBar {
  label: string;
  value: number;
  note?: string;
  accent?: "indigo" | "emerald" | "amber" | "rose";
}

export interface CompareVisual {
  type: "compare";
  title: string;
  bars: CompareBar[];
  badge?: string;
}

export type StepVisual = ArrayVisual | FlowVisual | CompareVisual;

export type TutorAction = "simpler" | "analogy" | "trap" | "example";

export interface BoardStep {
  id: number;
  label: string;
  operation: string;
  narration: string;
  avatar_mood: AvatarMood;
  visual: StepVisual;
  tips?: Partial<Record<TutorAction, string>>;
}

export interface PlayCard {
  id: string;
  kind: "analogy" | "mistake" | "tip";
  title: string;
  prompt: string;
  detail: string;
  avatar_mood: AvatarMood;
}

export interface Exercise {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface Storyboard {
  intro: string;
  code_snippet?: string;
  tour_summary?: string[];
  quiz_summary?: string;
  steps: BoardStep[];
  play_cards: PlayCard[];
  exercises: Exercise[];
}

export interface LessonSummary {
  slug: string;
  title: string;
  subject: string;
  mode: "array" | "flow" | "compare";
  language: LanguageCode;
  difficulty: string;
  summary: string;
  is_seeded: boolean;
  source: string;
  created_at: string;
}

export interface Lesson extends LessonSummary {
  storyboard: Storyboard;
}

export interface SessionAnswer {
  question_id: string;
  question: string;
  selected_option: string;
  correct_option: string;
  is_correct: boolean;
}

export interface CoachBonusQuestion {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface CoachBrief {
  diagnosis: string;
  memory_hook: string;
  next_topic_slug: string;
  next_topic_title: string;
  next_topic_reason: string;
  bonus_question: CoachBonusQuestion;
}

export interface MasterySession {
  id: string;
  lesson_slug: string;
  lesson_title: string;
  learner_name: string;
  language: LanguageCode;
  score: number;
  correct_count: number;
  total_questions: number;
  cards_explored: number;
  answers: SessionAnswer[];
  coach_note?: string;
  coach_brief?: CoachBrief | null;
  coach_source?: string;
  created_at: string;
}
