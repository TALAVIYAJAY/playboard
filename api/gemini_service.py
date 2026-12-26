"""Targeted Gemini 3.1 Flash-Lite coaching helpers (low-token, safe fallbacks)."""

from __future__ import annotations

import json
import os
import re
from typing import Any

GEMINI_MODEL = "gemini-3.1-flash-lite"

CATALOG_TOPICS: list[tuple[str, str]] = [
    ("python-lists", "Python Lists"),
    ("python-dictionaries", "Python Dictionaries"),
    ("binary-search", "Binary Search"),
    ("stacks-lifo", "Stacks & LIFO"),
    ("rest-apis", "REST APIs & HTTP"),
    ("jwt-authentication", "JWT Authentication"),
    ("sql-inner-join", "SQL INNER JOIN"),
    ("database-indexes", "Database Indexes"),
    ("supply-and-demand", "Supply & Demand"),
    ("compound-interest", "Compound Interest"),
]

ALLOWED_TUTOR_ACTIONS: dict[str, str] = {
    "simpler": "Explain this step in super simple, beginner-friendly language (ELI5 style).",
    "analogy": "Explain this step using one vivid, everyday real-life analogy.",
    "trap": "Point out the #1 common beginner mistake on this step and how to avoid it.",
    "example": "Give one short, practical real-world example of this step in action.",
}


def is_gemini_configured() -> bool:
    return bool((os.getenv("GEMINI_API_KEY") or "").strip())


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


def _pick_next_topic(current_slug: str) -> tuple[str, str]:
    for idx, (slug, _) in enumerate(CATALOG_TOPICS):
        if slug == current_slug:
            return CATALOG_TOPICS[(idx + 1) % len(CATALOG_TOPICS)]
    return CATALOG_TOPICS[0]


def answer_step_question(
    lesson_title: str,
    step_label: str,
    step_operation: str,
    step_narration: str,
    action: str,
) -> tuple[str, str]:
    """Answer a guided preset action for the current whiteboard step."""
    instruction = ALLOWED_TUTOR_ACTIONS.get(action) or ALLOWED_TUTOR_ACTIONS["simpler"]
    api_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    if not api_key:
        return (
            f"For {step_label}, focus on '{step_operation}' — {step_narration}",
            "fallback",
        )

    prompt = (
        f"You are Nova, a warm, crystal-clear visual tutor on PlayBoard.\n"
        f"Topic: {lesson_title}\n"
        f"Current whiteboard step: {step_label} ({step_operation})\n"
        f"Step explanation: {step_narration}\n"
        f"Task: {instruction}\n\n"
        f"Reply in 2 short, friendly sentences. Plain text only, no markdown."
    )
    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(temperature=0.4, max_output_tokens=140),
        )
        text = (response.text or "").strip()
        if text:
            return text, "gemini"
    except Exception:
        pass

    return (
        f"Here is the key clue for {step_label}: '{step_operation}'. {step_narration}",
        "fallback",
    )


def generate_coach_brief(
    lesson_slug: str,
    lesson_title: str,
    score: int,
    answers: list[dict[str, Any]],
) -> tuple[dict[str, Any], str]:
    """Generate a rich 4-part personalized AI Mastery Coach Brief in 1 single call."""
    wrong = [a for a in answers if not a.get("is_correct")]
    fallback_slug, fallback_title = _pick_next_topic(lesson_slug)

    if not wrong:
        fallback_brief: dict[str, Any] = {
            "diagnosis": (
                f"Excellent mastery of {lesson_title} ({score}%)! "
                f"You answered every question accurately on this attempt."
            ),
            "memory_hook": "Explain the core rule aloud in one plain sentence to lock it into long-term memory.",
            "next_topic_slug": fallback_slug,
            "next_topic_title": fallback_title,
            "next_topic_reason": f"Build on your momentum by exploring {fallback_title} next.",
            "bonus_question": {
                "question": f"What is the best habit after scoring {score}% on {lesson_title}?",
                "options": [
                    "Apply it in one tiny real example",
                    "Never revisit the topic again",
                    "Skip understanding edge cases",
                    "Memorize keywords without context",
                ],
                "correct_index": 0,
                "explanation": "Applying a concept in a concrete example solidifies recall far better than passive review.",
            },
        }
    else:
        first_wrong = wrong[0]
        fallback_brief = {
            "diagnosis": (
                f"Solid effort on {lesson_title} ({score}%). "
                f"Your main gap was mixing up '{first_wrong.get('selected_option')}' instead of '{first_wrong.get('correct_option')}'."
            ),
            "memory_hook": f"Pause and verify the rule behind '{first_wrong.get('correct_option')}' before picking an option.",
            "next_topic_slug": fallback_slug,
            "next_topic_title": fallback_title,
            "next_topic_reason": f"Once you review {lesson_title}, {fallback_title} connects naturally.",
            "bonus_question": {
                "question": f"Quick re-check: {first_wrong.get('question')}",
                "options": [
                    str(first_wrong.get("correct_option")),
                    str(first_wrong.get("selected_option")),
                    "None of the above",
                    "Depends on browser",
                ],
                "correct_index": 0,
                "explanation": f"The accurate answer is '{first_wrong.get('correct_option')}'.",
            },
        }

    api_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    if not api_key:
        return fallback_brief, "fallback"

    topic_menu = ", ".join(f"{slug} ({title})" for slug, title in CATALOG_TOPICS if slug != lesson_slug)
    if not wrong:
        perf_text = f"Perfect score ({score}%) — answered all {len(answers)} questions correctly."
    else:
        perf_text = "; ".join(
            f"Q: {a.get('question')} (picked '{a.get('selected_option')}', correct '{a.get('correct_option')}')"
            for a in wrong[:3]
        )

    prompt = (
        f"You are PlayBoard's AI Mastery Coach. Return ONLY valid JSON (no markdown fences).\n"
        f"Topic: {lesson_title} (slug: {lesson_slug})\n"
        f"Score: {score}%\n"
        f"Performance: {perf_text}\n"
        f"Available next topics: {topic_menu}\n\n"
        f"Schema:\n"
        f"{{\n"
        f'  "diagnosis": "2 crisp sentences praising strength and naming exact misconception or next stretch.",\n'
        f'  "memory_hook": "1 vivid, concrete memory trick (max 22 words).",\n'
        f'  "next_topic_slug": "one slug strictly from Available next topics",\n'
        f'  "next_topic_reason": "1 short sentence why this next topic fits.",\n'
        f'  "bonus_question": {{\n'
        f'    "question": "1 fresh follow-up MCQ re-testing the weak spot or stretching mastery",\n'
        f'    "options": ["opt1", "opt2", "opt3", "opt4"],\n'
        f'    "correct_index": 0,\n'
        f'    "explanation": "1 short sentence explaining why."\n'
        f"  }}\n"
        f"}}"
    )

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.4,
                max_output_tokens=360,
                response_mime_type="application/json",
            ),
        )
        parsed = _extract_json(response.text or "")
        slug_map = dict(CATALOG_TOPICS)
        chosen_slug = str(parsed.get("next_topic_slug") or "")
        if chosen_slug not in slug_map or chosen_slug == lesson_slug:
            chosen_slug, chosen_title = fallback_slug, fallback_title
        else:
            chosen_title = slug_map[chosen_slug]

        bq = parsed.get("bonus_question") or {}
        bq_options = bq.get("options") if isinstance(bq.get("options"), list) and len(bq.get("options")) == 4 else fallback_brief["bonus_question"]["options"]
        bq_correct = int(bq.get("correct_index", 0))
        if bq_correct < 0 or bq_correct > 3:
            bq_correct = 0

        brief = {
            "diagnosis": str(parsed.get("diagnosis") or fallback_brief["diagnosis"])[:400],
            "memory_hook": str(parsed.get("memory_hook") or fallback_brief["memory_hook"])[:220],
            "next_topic_slug": chosen_slug,
            "next_topic_title": chosen_title,
            "next_topic_reason": str(parsed.get("next_topic_reason") or fallback_brief["next_topic_reason"])[:200],
            "bonus_question": {
                "question": str(bq.get("question") or fallback_brief["bonus_question"]["question"])[:260],
                "options": [str(o)[:120] for o in bq_options],
                "correct_index": bq_correct,
                "explanation": str(bq.get("explanation") or fallback_brief["bonus_question"]["explanation"])[:220],
            },
        }
        return brief, "gemini"
    except Exception:
        return fallback_brief, "fallback"
