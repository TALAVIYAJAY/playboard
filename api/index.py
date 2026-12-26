import os
from pathlib import Path
from typing import Any

import psycopg
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Load .env.local for local development (Vercel injects env vars automatically)
_root = Path(__file__).resolve().parent.parent
if (_root / ".env.local").exists():
    load_dotenv(_root / ".env.local", override=False)
elif (_root / ".env").exists():
    load_dotenv(_root / ".env", override=False)

app = FastAPI(
    title="PlayBoard API",
    version="0.1.0",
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

_schema_ready = False


def get_database_url() -> str:
    return (os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL") or "").strip()


def ensure_schema(conn: psycopg.Connection[Any]) -> None:
    """Create starter PlayBoard tables idempotently on first DB connection."""
    global _schema_ready
    if _schema_ready:
        return
    with conn.cursor() as cur:
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS pb_lessons (
                id SERIAL PRIMARY KEY,
                slug TEXT UNIQUE NOT NULL,
                title TEXT NOT NULL,
                subject TEXT NOT NULL DEFAULT 'Computer Science',
                language TEXT NOT NULL DEFAULT 'en',
                storyboard JSONB NOT NULL DEFAULT '{}'::jsonb,
                is_seeded BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
            """
        )
    conn.commit()
    _schema_ready = True


def check_database() -> dict[str, Any]:
    db_url = get_database_url()
    if not db_url:
        return {"configured": False, "connected": False, "lesson_count": 0, "error": None}
    try:
        with psycopg.connect(db_url, connect_timeout=5) as conn:
            ensure_schema(conn)
            with conn.cursor() as cur:
                cur.execute("SELECT COUNT(*) FROM pb_lessons;")
                row = cur.fetchone()
                lesson_count = int(row[0]) if row else 0
        return {
            "configured": True,
            "connected": True,
            "lesson_count": lesson_count,
            "error": None,
        }
    except Exception as exc:
        return {
            "configured": True,
            "connected": False,
            "lesson_count": 0,
            "error": str(exc)[:200],
        }


@app.get("/api/py/health")
def health() -> dict[str, Any]:
    db_status = check_database()
    gemini_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    gemini_model = (os.getenv("GEMINI_MODEL") or "gemini-3.1-flash-lite").strip()
    return {
        "status": "ok",
        "service": "playboard-api",
        "version": "0.1.0",
        "database": db_status,
        "gemini": {
            "configured": bool(gemini_key),
            "model": gemini_model,
        },
    }
