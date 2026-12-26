"""PlayBoard FastAPI Backend — Unified Vercel Serverless & Local SQLite."""

from __future__ import annotations

import hashlib
import io
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field

try:
    from . import db
    from .gemini_service import GEMINI_MODEL, generate_storyboard_lesson, is_gemini_configured, slugify_topic
    from .seed_data import SEED_LESSONS
except ImportError:
    import db
    from gemini_service import GEMINI_MODEL, generate_storyboard_lesson, is_gemini_configured, slugify_topic
    from seed_data import SEED_LESSONS

app = FastAPI(
    title="PlayBoard API",
    version="1.0.0",
    description="Interactive AI Whiteboard, Tutor Avatar & Play-Card Learning Engine",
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


class GenerateLessonRequest(BaseModel):
    topic: str = Field(..., min_length=2, max_length=120)
    language: str = Field(default="en", pattern="^en$")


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
        "version": "1.0.0",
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


@app.post("/api/py/lessons/generate")
def generate_lesson(req: GenerateLessonRequest) -> dict[str, Any]:
    _bootstrap()
    slug = slugify_topic(req.topic, req.language)
    existing = db.get_lesson(slug)
    if existing:
        return {"lesson": existing, "cached": True, "source": existing["source"]}

    lesson_data, source = generate_storyboard_lesson(req.topic, req.language)
    saved = db.save_lesson(lesson_data, source=source)
    return {"lesson": saved, "cached": False, "source": source}


@app.post("/api/py/sessions")
def create_session(req: CreateSessionRequest) -> dict[str, Any]:
    _bootstrap()
    saved = db.save_session(req.model_dump())
    return saved


@app.get("/api/py/sessions/{session_id}")
def get_session(session_id: str) -> dict[str, Any]:
    _bootstrap()
    session = db.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Mastery report not found")
    return session


@app.post("/api/py/tts")
def synthesize_tts(req: TTSRequest) -> Response:
    """Dynamic cross-browser TTS using a single United Kingdom English voice (gTTS)."""
    clean_text = " ".join(req.text.split())
    if not clean_text:
        raise HTTPException(status_code=400, detail="Text is required")

    cache_key = hashlib.sha256(clean_text.encode("utf-8")).hexdigest()
    audio_bytes = _TTS_CACHE.get(cache_key)
    if audio_bytes is None:
        try:
            from gtts import gTTS

            buf = io.BytesIO()
            gTTS(text=clean_text, lang="en", tld="co.uk", slow=False).write_to_fp(buf)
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
