"""Stateless Gemini 3.1 Flash-Lite storyboard generator with safe fallback."""

from __future__ import annotations

import json
import os
import re
from typing import Any

GEMINI_MODEL = "gemini-3.1-flash-lite"

LANGUAGE_LABELS = {
    "en": "English",
    "vi": "Vietnamese (Tiếng Việt)",
    "hi": "Hindi (हिन्दी)",
}


def slugify_topic(topic: str, language: str = "en") -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "-", topic.strip().lower()).strip("-")
    if not cleaned:
        cleaned = "custom-topic"
    cleaned = cleaned[:48]
    return cleaned if language == "en" else f"{cleaned}-{language}"


def is_gemini_configured() -> bool:
    return bool((os.getenv("GEMINI_API_KEY") or "").strip())


def _fallback_lesson(topic: str, language: str) -> dict[str, Any]:
    """Deterministic fallback so live demos never crash on missing key or 429."""
    clean_title = topic.strip().title()[:60] or "Core Concept"
    slug = slugify_topic(clean_title, language)
    return {
        "slug": slug,
        "title": clean_title,
        "subject": "Custom Topic",
        "mode": "flow",
        "language": language,
        "difficulty": "Beginner",
        "summary": f"Structured visual breakdown of {clean_title} (instant fallback mode).",
        "storyboard": {
            "intro": f"Let's break down {clean_title} step by step on the whiteboard so it clicks instantly!",
            "code_snippet": f"Concept: {clean_title}\n1. Define → 2. Visualize → 3. Practice",
            "steps": [
                {
                    "id": 1,
                    "label": "Core Idea",
                    "operation": f"Understand {clean_title}",
                    "narration": f"Start with the big picture: what real-world problem does {clean_title} solve?",
                    "avatar_mood": "explaining",
                    "visual": {
                        "type": "flow",
                        "title": f"{clean_title} — Step Flow",
                        "nodes": [
                            {"id": "1", "label": "Input / Trigger", "sub": "Why it starts"},
                            {"id": "2", "label": clean_title[:20], "sub": "Core mechanism"},
                            {"id": "3", "label": "Outcome", "sub": "What you get"},
                        ],
                        "active_index": 0,
                        "arrow_label": "causes",
                        "badge": "Step 1 of 3",
                    },
                },
                {
                    "id": 2,
                    "label": "How It Works",
                    "operation": "Connect the moving parts",
                    "narration": f"Focus on the middle step of {clean_title}: this is where inputs transform into useful results.",
                    "avatar_mood": "thinking",
                    "visual": {
                        "type": "flow",
                        "title": f"{clean_title} — Core Process",
                        "nodes": [
                            {"id": "1", "label": "Input / Trigger", "sub": "Prepared data"},
                            {"id": "2", "label": clean_title[:20], "sub": "Active rule"},
                            {"id": "3", "label": "Outcome", "sub": "Next step"},
                        ],
                        "active_index": 1,
                        "arrow_label": "transforms",
                        "badge": "Step 2 of 3",
                    },
                },
                {
                    "id": 3,
                    "label": "Real-World Result",
                    "operation": "Apply & verify",
                    "narration": f"Now check the output! Whenever you can predict the outcome of {clean_title}, you truly master it.",
                    "avatar_mood": "cheering",
                    "visual": {
                        "type": "flow",
                        "title": f"{clean_title} — Result",
                        "nodes": [
                            {"id": "1", "label": "Input / Trigger", "sub": "Verified"},
                            {"id": "2", "label": clean_title[:20], "sub": "Executed"},
                            {"id": "3", "label": "Outcome", "sub": "Mastered!"},
                        ],
                        "active_index": 2,
                        "arrow_label": "produces",
                        "badge": "Step 3 of 3",
                    },
                },
            ],
            "play_cards": [
                {
                    "id": "analogy",
                    "kind": "analogy",
                    "title": "Simple Analogy",
                    "prompt": f"Think of {clean_title} as a recipe.",
                    "detail": "You start with ingredients (input), follow a clear rule (process), and serve a repeatable result (output).",
                    "avatar_mood": "explaining",
                },
                {
                    "id": "mistake",
                    "kind": "mistake",
                    "title": "Study Tip",
                    "prompt": "Avoid memorizing words only.",
                    "detail": f"Draw {clean_title} in 3 boxes on paper and explain each arrow aloud in your own words.",
                    "avatar_mood": "warning",
                },
            ],
            "exercises": [
                {
                    "id": "fb-q1",
                    "question": f"What is the best first step when learning {clean_title}?",
                    "options": [
                        "Memorize rare edge cases",
                        "Identify its input, core rule, and output",
                        "Skip examples completely",
                        "Ignore diagrams",
                    ],
                    "correct_index": 1,
                    "explanation": "Mapping input → core rule → output builds a reliable mental model before diving into details.",
                }
            ],
        },
    }


def _extract_json(raw_text: str) -> dict[str, Any]:
    text = raw_text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        text = text[start : end + 1]
    return json.loads(text)


def generate_storyboard_lesson(topic: str, language: str = "en") -> tuple[dict[str, Any], str]:
    """Generate a structured whiteboard lesson using Gemini 3.1 Flash-Lite.

    Returns (lesson_dict, source_label) where source_label is 'gemini' or 'fallback'.
    """
    lang_code = language if language in LANGUAGE_LABELS else "en"
    lang_name = LANGUAGE_LABELS[lang_code]
    api_key = (os.getenv("GEMINI_API_KEY") or "").strip()

    if not api_key:
        return _fallback_lesson(topic, lang_code), "fallback"

    prompt = f"""
You are PlayBoard, an expert visual tutor who explains concepts on an animated whiteboard.
Generate a concise, engaging visual lesson for the topic: "{topic.strip()}".
Language for ALL learner-facing text (title, summary, intro, narration, card titles/details, questions/options): {lang_name}.

Return ONLY valid JSON matching this exact structure (no markdown fences):
{{
  "title": "Short clean title",
  "subject": "Subject name",
  "mode": "array" | "flow" | "compare",
  "difficulty": "Beginner" | "Intermediate",
  "summary": "One crisp sentence describing what the learner will see.",
  "storyboard": {{
    "intro": "Short friendly greeting introducing the topic.",
    "code_snippet": "2-4 line mini example, formula, or rule.",
    "steps": [
      {{
        "id": 1,
        "label": "2-3 word step title",
        "operation": "short expression or action",
        "narration": "1-2 clear sentences the tutor speaks aloud.",
        "avatar_mood": "explaining" | "thinking" | "cheering" | "curious" | "warning",
        "visual": {{
          "type": "array",
          "title": "Short board title",
          "items": ["item1", "item2", "item3"],
          "highlights": [0],
          "pointers": {{"0": "tag"}},
          "badge": "short pill"
        }}
      }}
    ],
    "play_cards": [
      {{
        "id": "analogy",
        "kind": "analogy" | "mistake" | "tip",
        "title": "Short card title",
        "prompt": "One catchy line",
        "detail": "2 clear sentences explaining it.",
        "avatar_mood": "explaining" | "warning" | "cheering"
      }}
    ],
    "exercises": [
      {{
        "id": "q1",
        "question": "Clear multiple-choice question testing understanding",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correct_index": 0,
        "explanation": "1 short sentence explaining why."
      }}
    ]
  }}
}}

Rules for visual object in each step (choose the best visual type for each step):
- For "type": "array" -> include items (3-6 short strings), highlights (list of 0-based ints), pointers (dict of index-string to short tag), badge.
- For "type": "flow" -> include nodes (3 objects with id, label, sub), active_index (0, 1, or 2), arrow_label, badge.
- For "type": "compare" -> include bars (2-3 objects with label, value 10-100 int, note, accent in "indigo"|"emerald"|"amber"|"rose"), badge.

Generate 3 steps, 2 play_cards, and 2 exercises. Keep all text punchy and beginner-friendly.
"""

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.4,
                response_mime_type="application/json",
            ),
        )
        parsed = _extract_json(response.text or "")
        sb = parsed.get("storyboard") or {}
        if not sb.get("steps") or not sb.get("exercises"):
            return _fallback_lesson(topic, lang_code), "fallback"

        mode = parsed.get("mode") if parsed.get("mode") in {"array", "flow", "compare"} else "flow"
        title = str(parsed.get("title") or topic.strip().title())[:70]
        lesson = {
            "slug": slugify_topic(topic, lang_code),
            "title": title,
            "subject": str(parsed.get("subject") or "General")[:40],
            "mode": mode,
            "language": lang_code,
            "difficulty": str(parsed.get("difficulty") or "Beginner")[:24],
            "summary": str(parsed.get("summary") or f"Visual walkthrough of {title}")[:180],
            "storyboard": {
                "intro": str(sb.get("intro") or f"Let's explore {title}!"),
                "code_snippet": str(sb.get("code_snippet") or ""),
                "steps": sb.get("steps", [])[:4],
                "play_cards": sb.get("play_cards", [])[:3],
                "exercises": sb.get("exercises", [])[:2],
            },
        }
        return lesson, "gemini"
    except Exception:
        return _fallback_lesson(topic, lang_code), "fallback"
