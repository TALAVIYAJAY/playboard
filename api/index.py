"""PlayBoard FastAPI Backend — Curated Preloaded Catalog + Targeted Gemini AI + UK gTTS."""

from __future__ import annotations

import hashlib
import io
import re
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field

try:
    from . import db
    from .gemini_service import (
        GEMINI_MODEL,
        answer_step_question,
        generate_coach_brief,
        is_gemini_configured,
    )
    from .seed_data import SEED_LESSONS
except ImportError:
    import db
    from gemini_service import (
        GEMINI_MODEL,
        answer_step_question,
        generate_coach_brief,
        is_gemini_configured,
    )
    from seed_data import SEED_LESSONS

app = FastAPI(
    title="PlayBoard API",
    version="2.0.0",
    description="Preloaded Animated Visual Tours, Interactive Play Cards & Targeted Gemini AI Coach",
    docs_url="/api/py/docs",
    openapi_url="/api/py/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AskTutorRequest(BaseModel):
    lesson_title: str = Field(..., min_length=1, max_length=120)
    step_label: str = Field(..., min_length=1, max_length=80)
    step_operation: str = Field(default="", max_length=180)
    step_narration: str = Field(..., min_length=1, max_length=600)
    action: str = Field(..., pattern="^(simpler|analogy|trap|example)$")


_TUTOR_CACHE: dict[str, str] = {}


class SessionAnswer(BaseModel):
    question_id: str
    question: str
    selected_option: str
    correct_option: str
    is_correct: bool


class CreateSessionRequest(BaseModel):
    lesson_slug: str = Field(..., min_length=1, max_length=80)
    lesson_title: str = Field(..., min_length=1, max_length=120)
    learner_name: str = Field(default="Guest Learner", max_length=60)
    language: str = Field(default="en", pattern="^en$")
    score: int = Field(..., ge=0, le=100)
    correct_count: int = Field(..., ge=0, le=20)
    total_questions: int = Field(..., ge=1, le=20)
    cards_explored: int = Field(default=0, ge=0, le=20)
    answers: list[SessionAnswer] = Field(default_factory=list)


class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=600)


# Single consistent cross-browser voice: gTTS United Kingdom (co.uk)
_TTS_CACHE: dict[str, bytes] = {}
_TTS_CACHE_MAX = 64


def _bootstrap() -> None:
    db.ensure_initialized(SEED_LESSONS)


@app.get("/api/py/health")
def health() -> dict[str, Any]:
    db_info: dict[str, Any] = {
        "engine": db.get_engine_name(),
        "configured": True,
        "connected": False,
        "lesson_count": 0,
        "session_count": 0,
        "error": None,
    }
    try:
        _bootstrap()
        stats = db.get_stats()
        db_info["connected"] = True
        db_info["lesson_count"] = stats["lesson_count"]
        db_info["session_count"] = stats["session_count"]
    except Exception as exc:
        db_info["error"] = str(exc)[:200]

    return {
        "status": "ok",
        "service": "playboard-api",
        "version": "2.0.0",
        "database": db_info,
        "gemini": {
            "configured": is_gemini_configured(),
            "model": GEMINI_MODEL,
        },
    }


@app.get("/api/py/stats")
def stats() -> dict[str, Any]:
    _bootstrap()
    return db.get_stats()


@app.get("/api/py/lessons")
def list_lessons() -> dict[str, Any]:
    _bootstrap()
    lessons = db.list_lessons()
    return {"lessons": lessons, "total": len(lessons)}


@app.get("/api/py/lessons/{slug}")
def get_lesson(slug: str) -> dict[str, Any]:
    _bootstrap()
    lesson = db.get_lesson(slug)
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    return lesson


@app.post("/api/py/tutor/ask")
def ask_tutor(req: AskTutorRequest) -> dict[str, Any]:
    """Private preset-action coaching for the current whiteboard step (cached, zero spam)."""
    cache_key = f"{req.lesson_title}::{req.step_label}::{req.action}".lower()
    cached = _TUTOR_CACHE.get(cache_key)
    if cached:
        return {"answer": cached, "source": "cache"}

    answer, source = answer_step_question(
        lesson_title=req.lesson_title,
        step_label=req.step_label,
        step_operation=req.step_operation,
        step_narration=req.step_narration,
        action=req.action,
    )
    if source == "gemini":
        _TUTOR_CACHE[cache_key] = answer
    return {"answer": answer, "source": source}


@app.post("/api/py/sessions")
def create_session(req: CreateSessionRequest) -> dict[str, Any]:
    import json

    _bootstrap()
    payload = req.model_dump()
    brief, coach_source = generate_coach_brief(
        lesson_slug=req.lesson_slug,
        lesson_title=req.lesson_title,
        score=req.score,
        answers=payload["answers"],
    )
    # Persist full JSON brief inside coach_note column (backward-compatible)
    payload["coach_note"] = json.dumps(brief, ensure_ascii=False)
    saved = db.save_session(payload)
    saved["coach_brief"] = brief
    saved["coach_note"] = brief["diagnosis"]
    saved["coach_source"] = coach_source
    return saved


@app.get("/api/py/sessions/{session_id}")
def get_session(session_id: str) -> dict[str, Any]:
    import json

    _bootstrap()
    session = db.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Mastery report not found")

    raw_note = session.get("coach_note") or ""
    if isinstance(raw_note, str) and raw_note.strip().startswith("{"):
        try:
            brief = json.loads(raw_note)
            session["coach_brief"] = brief
            session["coach_note"] = brief.get("diagnosis", "")
        except Exception:
            session["coach_brief"] = None
    else:
        session["coach_brief"] = None
    return session


def _normalize_for_tts(text: str) -> str:
    """Prevent gTTS from expanding code terms like pop(1) -> 'population 1'."""
    replacements = [
        (r"\bpop\s*\(\s*(\d+)\s*\)", r"pop \1"),
        (r"\bpop\s*\(\s*\)", "pop method"),
        (r"\bappend\s*\(\s*([^)]*)\s*\)", r"append \1"),
        (r"\bdict\b", "dictionary"),
        (r"\barr\b", "array"),
        (r"\blen\s*\(", "length of ("),
        (r"\bO\(1\)", "constant time"),
        (r"\bO\(n\)", "linear time"),
        (r"\bO\(log n\)", "log n time"),
        (r"\bSQL\b", "S Q L"),
        (r"\bJWT\b", "J W T"),
        (r"\bAPI\b", "A P I"),
        (r"\bHTTP\b", "H T T P"),
    ]
    out = text
    for pattern, repl in replacements:
        out = re.sub(pattern, repl, out, flags=re.IGNORECASE)
    return out


@app.post("/api/py/tts")
def synthesize_tts(req: TTSRequest) -> Response:
    """Dynamic cross-browser TTS using a single United Kingdom English voice (gTTS)."""
    clean_text = " ".join(req.text.split())
    if not clean_text:
        raise HTTPException(status_code=400, detail="Text is required")

    spoken_text = _normalize_for_tts(clean_text)
    cache_key = hashlib.sha256(spoken_text.encode("utf-8")).hexdigest()
    audio_bytes = _TTS_CACHE.get(cache_key)
    if audio_bytes is None:
        try:
            from gtts import gTTS

            buf = io.BytesIO()
            gTTS(text=spoken_text, lang="en", tld="co.uk", slow=False).write_to_fp(buf)
            audio_bytes = buf.getvalue()
        except Exception as exc:
            raise HTTPException(status_code=503, detail=f"TTS unavailable: {str(exc)[:120]}") from exc

        if len(_TTS_CACHE) >= _TTS_CACHE_MAX:
            _TTS_CACHE.pop(next(iter(_TTS_CACHE)))
        _TTS_CACHE[cache_key] = audio_bytes

    return Response(
        content=audio_bytes,
        media_type="audio/mpeg",
        headers={"Cache-Control": "public, max-age=86400"},
    )
