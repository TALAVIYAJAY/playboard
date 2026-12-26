"""Targeted Gemini 3.1 Flash-Lite coaching helpers (low-token, safe fallbacks)."""

from __future__ import annotations

import os
from typing import Any

GEMINI_MODEL = "gemini-3.1-flash-lite"


def is_gemini_configured() -> bool:
    return bool((os.getenv("GEMINI_API_KEY") or "").strip())


ALLOWED_TUTOR_ACTIONS: dict[str, str] = {
    "simpler": "Explain this step in super simple, beginner-friendly language (ELI5 style).",
    "analogy": "Explain this step using one vivid, everyday real-life analogy.",
    "trap": "Point out the #1 common beginner mistake on this step and how to avoid it.",
    "example": "Give one short, practical real-world example of this step in action.",
}


def answer_step_question(
    lesson_title: str,
    step_label: str,
    step_operation: str,
    step_narration: str,
    action: str,
) -> tuple[str, str]:
    """Answer a guided preset action for the current whiteboard step.

    Returns (answer_text, source) where source is 'gemini' or 'fallback'.
    """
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


def generate_coach_note(
    lesson_title: str,
    score: int,
    answers: list[dict[str, Any]],
) -> tuple[str, str]:
    """Diagnose quiz mistakes into a crisp personalized coaching note for /report/[id]."""
    wrong = [a for a in answers if not a.get("is_correct")]
    if not wrong:
        default_note = (
            f"Excellent mastery of {lesson_title} ({score}%)! "
            f"You answered every question correctly — try explaining one step aloud to lock it in long-term."
        )
    else:
        missed_summary = "; ".join(
            f"Q: {a.get('question')} (picked '{a.get('selected_option')}', correct '{a.get('correct_option')}')"
            for a in wrong[:3]
        )
        default_note = (
            f"Solid attempt on {lesson_title} ({score}%). "
            f"Review the whiteboard step covering: {wrong[0].get('correct_option')} and retry the Play Cards."
        )

    api_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    if not api_key:
        return default_note, "fallback"

    if not wrong:
        prompt = (
            f"You are an encouraging EdTech coach. A student scored {score}% (perfect!) on '{lesson_title}'. "
            f"Write 2 crisp sentences praising their mastery and suggesting one practical next concept to explore. Plain text only."
        )
    else:
        prompt = (
            f"You are an encouraging EdTech coach. A student scored {score}% on '{lesson_title}'. "
            f"Mistakes: {missed_summary}\n"
            f"Write 2 crisp sentences diagnosing the misconception kindly and giving one concrete memory tip. Plain text only."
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

    return default_note, "fallback"
