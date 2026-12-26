"""Dual-engine database layer: SQLite locally, Neon Postgres on Vercel."""

from __future__ import annotations

import json
import os
import sqlite3
import uuid
from pathlib import Path
from typing import Any

try:
    import psycopg
except ImportError:
    psycopg = None  # type: ignore[assignment]
from dotenv import load_dotenv

_ROOT = Path(__file__).resolve().parent.parent
if (_ROOT / ".env.local").exists():
    load_dotenv(_ROOT / ".env.local", override=False)
elif (_ROOT / ".env").exists():
    load_dotenv(_ROOT / ".env", override=False)

_SQLITE_PATH = _ROOT / "playboard.db"
_schema_initialized = False


def get_database_url() -> str:
    return (os.getenv("DATABASE_URL") or os.getenv("POSTGRES_URL") or "").strip()


def is_postgres() -> bool:
    return bool(get_database_url())


def get_engine_name() -> str:
    return "postgresql" if is_postgres() else "sqlite"


def _connect_pg() -> Any:
    if psycopg is None:
        raise RuntimeError("psycopg is not installed; required when DATABASE_URL is set.")
    return psycopg.connect(get_database_url(), connect_timeout=6)


def _connect_sqlite() -> sqlite3.Connection:
    conn = sqlite3.connect(str(_SQLITE_PATH), timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def _exec(
    conn: Any,
    pg_mode: bool,
    sql: str,
    params: tuple[Any, ...] = (),
) -> Any:
    query = sql if pg_mode else sql.replace("%s", "?")
    cur = conn.cursor()
    cur.execute(query, params)
    return cur


def _ensure_schema_on_conn(conn: Any, pg_mode: bool) -> None:
    if pg_mode:
        _exec(
            conn,
            True,
            """
            CREATE TABLE IF NOT EXISTS pb_lessons (
                id SERIAL PRIMARY KEY,
                slug TEXT UNIQUE NOT NULL,
                title TEXT NOT NULL,
                subject TEXT NOT NULL DEFAULT 'Computer Science',
                mode TEXT NOT NULL DEFAULT 'array',
                language TEXT NOT NULL DEFAULT 'en',
                difficulty TEXT NOT NULL DEFAULT 'Beginner',
                summary TEXT NOT NULL DEFAULT '',
                storyboard_json TEXT NOT NULL DEFAULT '{}',
                is_seeded BOOLEAN NOT NULL DEFAULT FALSE,
                source TEXT NOT NULL DEFAULT 'seeded',
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
            """,
        )
        _exec(
            conn,
            True,
            """
            CREATE TABLE IF NOT EXISTS pb_sessions (
                id TEXT PRIMARY KEY,
                lesson_slug TEXT NOT NULL,
                lesson_title TEXT NOT NULL,
                learner_name TEXT NOT NULL DEFAULT 'Guest Learner',
                language TEXT NOT NULL DEFAULT 'en',
                score INTEGER NOT NULL DEFAULT 0,
                correct_count INTEGER NOT NULL DEFAULT 0,
                total_questions INTEGER NOT NULL DEFAULT 0,
                cards_explored INTEGER NOT NULL DEFAULT 0,
                answers_json TEXT NOT NULL DEFAULT '[]',
                coach_note TEXT NOT NULL DEFAULT '',
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
            """,
        )
        _exec(
            conn,
            True,
            "ALTER TABLE pb_sessions ADD COLUMN IF NOT EXISTS coach_note TEXT NOT NULL DEFAULT '';",
        )
    else:
        _exec(
            conn,
            False,
            """
            CREATE TABLE IF NOT EXISTS pb_lessons (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT UNIQUE NOT NULL,
                title TEXT NOT NULL,
                subject TEXT NOT NULL DEFAULT 'Computer Science',
                mode TEXT NOT NULL DEFAULT 'array',
                language TEXT NOT NULL DEFAULT 'en',
                difficulty TEXT NOT NULL DEFAULT 'Beginner',
                summary TEXT NOT NULL DEFAULT '',
                storyboard_json TEXT NOT NULL DEFAULT '{}',
                is_seeded INTEGER NOT NULL DEFAULT 0,
                source TEXT NOT NULL DEFAULT 'seeded',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            """,
        )
        _exec(
            conn,
            False,
            """
            CREATE TABLE IF NOT EXISTS pb_sessions (
                id TEXT PRIMARY KEY,
                lesson_slug TEXT NOT NULL,
                lesson_title TEXT NOT NULL,
                learner_name TEXT NOT NULL DEFAULT 'Guest Learner',
                language TEXT NOT NULL DEFAULT 'en',
                score INTEGER NOT NULL DEFAULT 0,
                correct_count INTEGER NOT NULL DEFAULT 0,
                total_questions INTEGER NOT NULL DEFAULT 0,
                cards_explored INTEGER NOT NULL DEFAULT 0,
                answers_json TEXT NOT NULL DEFAULT '[]',
                coach_note TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            """,
        )
        try:
            _exec(conn, False, "ALTER TABLE pb_sessions ADD COLUMN coach_note TEXT NOT NULL DEFAULT '';")
        except Exception:
            pass
    conn.commit()


def ensure_initialized(seed_lessons: list[dict[str, Any]] | None = None) -> None:
    """Idempotently create tables and seed hero lessons."""
    global _schema_initialized
    if _schema_initialized and seed_lessons is None:
        return
    pg_mode = is_postgres()
    conn = _connect_pg() if pg_mode else _connect_sqlite()
    try:
        _ensure_schema_on_conn(conn, pg_mode)
        if seed_lessons:
            for lesson in seed_lessons:
                storyboard_str = json.dumps(lesson["storyboard"], ensure_ascii=False)
                if pg_mode:
                    _exec(
                        conn,
                        True,
                        """
                        INSERT INTO pb_lessons
                            (slug, title, subject, mode, language, difficulty, summary, storyboard_json, is_seeded, source)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, TRUE, 'seeded')
                        ON CONFLICT (slug) DO UPDATE SET
                            title = EXCLUDED.title,
                            subject = EXCLUDED.subject,
                            mode = EXCLUDED.mode,
                            difficulty = EXCLUDED.difficulty,
                            summary = EXCLUDED.summary,
                            storyboard_json = EXCLUDED.storyboard_json,
                            is_seeded = TRUE;
                        """,
                        (
                            lesson["slug"],
                            lesson["title"],
                            lesson["subject"],
                            lesson["mode"],
                            lesson.get("language", "en"),
                            lesson.get("difficulty", "Beginner"),
                            lesson.get("summary", ""),
                            storyboard_str,
                        ),
                    )
                else:
                    _exec(
                        conn,
                        False,
                        """
                        INSERT INTO pb_lessons
                            (slug, title, subject, mode, language, difficulty, summary, storyboard_json, is_seeded, source)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 1, 'seeded')
                        ON CONFLICT(slug) DO UPDATE SET
                            title = excluded.title,
                            subject = excluded.subject,
                            mode = excluded.mode,
                            difficulty = excluded.difficulty,
                            summary = excluded.summary,
                            storyboard_json = excluded.storyboard_json,
                            is_seeded = 1;
                        """,
                        (
                            lesson["slug"],
                            lesson["title"],
                            lesson["subject"],
                            lesson["mode"],
                            lesson.get("language", "en"),
                            lesson.get("difficulty", "Beginner"),
                            lesson.get("summary", ""),
                            storyboard_str,
                        ),
                    )
            conn.commit()
        _schema_initialized = True
    finally:
        conn.close()


def _row_to_lesson_summary(row: Any, pg_mode: bool) -> dict[str, Any]:
    if pg_mode:
        return {
            "slug": row[0],
            "title": row[1],
            "subject": row[2],
            "mode": row[3],
            "language": row[4],
            "difficulty": row[5],
            "summary": row[6],
            "is_seeded": bool(row[7]),
            "source": row[8],
            "created_at": row[9].isoformat() if hasattr(row[9], "isoformat") else str(row[9]),
        }
    return {
        "slug": row["slug"],
        "title": row["title"],
        "subject": row["subject"],
        "mode": row["mode"],
        "language": row["language"],
        "difficulty": row["difficulty"],
        "summary": row["summary"],
        "is_seeded": bool(row["is_seeded"]),
        "source": row["source"],
        "created_at": str(row["created_at"]),
    }


def list_lessons() -> list[dict[str, Any]]:
    pg_mode = is_postgres()
    conn = _connect_pg() if pg_mode else _connect_sqlite()
    try:
        _ensure_schema_on_conn(conn, pg_mode)
        where_clause = "WHERE is_seeded = TRUE" if pg_mode else "WHERE is_seeded = 1"
        cur = _exec(
            conn,
            pg_mode,
            f"""
            SELECT slug, title, subject, mode, language, difficulty, summary, is_seeded, source, created_at
            FROM pb_lessons
            {where_clause}
            ORDER BY subject ASC, title ASC
            LIMIT 100;
            """,
        )
        rows = cur.fetchall()
        return [_row_to_lesson_summary(r, pg_mode) for r in rows]
    finally:
        conn.close()


def get_lesson(slug: str) -> dict[str, Any] | None:
    pg_mode = is_postgres()
    conn = _connect_pg() if pg_mode else _connect_sqlite()
    try:
        _ensure_schema_on_conn(conn, pg_mode)
        cur = _exec(
            conn,
            pg_mode,
            """
            SELECT slug, title, subject, mode, language, difficulty, summary, storyboard_json, is_seeded, source, created_at
            FROM pb_lessons
            WHERE slug = %s
            LIMIT 1;
            """,
            (slug,),
        )
        row = cur.fetchone()
        if not row:
            return None
        if pg_mode:
            sb_raw = row[7]
            return {
                "slug": row[0],
                "title": row[1],
                "subject": row[2],
                "mode": row[3],
                "language": row[4],
                "difficulty": row[5],
                "summary": row[6],
                "storyboard": json.loads(sb_raw) if isinstance(sb_raw, str) else sb_raw,
                "is_seeded": bool(row[8]),
                "source": row[9],
                "created_at": row[10].isoformat() if hasattr(row[10], "isoformat") else str(row[10]),
            }
        return {
            "slug": row["slug"],
            "title": row["title"],
            "subject": row["subject"],
            "mode": row["mode"],
            "language": row["language"],
            "difficulty": row["difficulty"],
            "summary": row["summary"],
            "storyboard": json.loads(row["storyboard_json"]),
            "is_seeded": bool(row["is_seeded"]),
            "source": row["source"],
            "created_at": str(row["created_at"]),
        }
    finally:
        conn.close()


def save_lesson(lesson: dict[str, Any], source: str = "gemini") -> dict[str, Any]:
    pg_mode = is_postgres()
    conn = _connect_pg() if pg_mode else _connect_sqlite()
    try:
        _ensure_schema_on_conn(conn, pg_mode)
        sb_str = json.dumps(lesson["storyboard"], ensure_ascii=False)
        if pg_mode:
            _exec(
                conn,
                True,
                """
                INSERT INTO pb_lessons
                    (slug, title, subject, mode, language, difficulty, summary, storyboard_json, is_seeded, source)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, FALSE, %s)
                ON CONFLICT (slug) DO UPDATE SET
                    storyboard_json = EXCLUDED.storyboard_json,
                    source = EXCLUDED.source;
                """,
                (
                    lesson["slug"],
                    lesson["title"],
                    lesson["subject"],
                    lesson["mode"],
                    lesson.get("language", "en"),
                    lesson.get("difficulty", "Beginner"),
                    lesson.get("summary", ""),
                    sb_str,
                    source,
                ),
            )
        else:
            _exec(
                conn,
                False,
                """
                INSERT INTO pb_lessons
                    (slug, title, subject, mode, language, difficulty, summary, storyboard_json, is_seeded, source)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 0, %s)
                ON CONFLICT(slug) DO UPDATE SET
                    storyboard_json = excluded.storyboard_json,
                    source = excluded.source;
                """,
                (
                    lesson["slug"],
                    lesson["title"],
                    lesson["subject"],
                    lesson["mode"],
                    lesson.get("language", "en"),
                    lesson.get("difficulty", "Beginner"),
                    lesson.get("summary", ""),
                    sb_str,
                    source,
                ),
            )
        conn.commit()
    finally:
        conn.close()
    saved = get_lesson(lesson["slug"])
    assert saved is not None
    return saved


def save_session(payload: dict[str, Any]) -> dict[str, Any]:
    session_id = uuid.uuid4().hex[:12]
    pg_mode = is_postgres()
    conn = _connect_pg() if pg_mode else _connect_sqlite()
    try:
        _ensure_schema_on_conn(conn, pg_mode)
        answers_str = json.dumps(payload.get("answers", []), ensure_ascii=False)
        _exec(
            conn,
            pg_mode,
            """
            INSERT INTO pb_sessions
                (id, lesson_slug, lesson_title, learner_name, language, score, correct_count, total_questions, cards_explored, answers_json, coach_note)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s);
            """,
            (
                session_id,
                payload["lesson_slug"],
                payload["lesson_title"],
                payload.get("learner_name") or "Guest Learner",
                payload.get("language", "en"),
                int(payload.get("score", 0)),
                int(payload.get("correct_count", 0)),
                int(payload.get("total_questions", 0)),
                int(payload.get("cards_explored", 0)),
                answers_str,
                str(payload.get("coach_note") or ""),
            ),
        )
        conn.commit()
    finally:
        conn.close()
    result = get_session(session_id)
    assert result is not None
    return result


def get_session(session_id: str) -> dict[str, Any] | None:
    pg_mode = is_postgres()
    conn = _connect_pg() if pg_mode else _connect_sqlite()
    try:
        _ensure_schema_on_conn(conn, pg_mode)
        cur = _exec(
            conn,
            pg_mode,
            """
            SELECT id, lesson_slug, lesson_title, learner_name, language, score, correct_count, total_questions, cards_explored, answers_json, coach_note, created_at
            FROM pb_sessions
            WHERE id = %s
            LIMIT 1;
            """,
            (session_id,),
        )
        row = cur.fetchone()
        if not row:
            return None
        if pg_mode:
            ans_raw = row[9]
            return {
                "id": row[0],
                "lesson_slug": row[1],
                "lesson_title": row[2],
                "learner_name": row[3],
                "language": row[4],
                "score": int(row[5]),
                "correct_count": int(row[6]),
                "total_questions": int(row[7]),
                "cards_explored": int(row[8]),
                "answers": json.loads(ans_raw) if isinstance(ans_raw, str) else ans_raw,
                "coach_note": str(row[10] or ""),
                "created_at": row[11].isoformat() if hasattr(row[11], "isoformat") else str(row[11]),
            }
        return {
            "id": row["id"],
            "lesson_slug": row["lesson_slug"],
            "lesson_title": row["lesson_title"],
            "learner_name": row["learner_name"],
            "language": row["language"],
            "score": int(row["score"]),
            "correct_count": int(row["correct_count"]),
            "total_questions": int(row["total_questions"]),
            "cards_explored": int(row["cards_explored"]),
            "answers": json.loads(row["answers_json"]),
            "coach_note": str(row["coach_note"] or ""),
            "created_at": str(row["created_at"]),
        }
    finally:
        conn.close()


def get_stats() -> dict[str, Any]:
    pg_mode = is_postgres()
    conn = _connect_pg() if pg_mode else _connect_sqlite()
    try:
        _ensure_schema_on_conn(conn, pg_mode)
        cur1 = _exec(conn, pg_mode, "SELECT COUNT(*) FROM pb_lessons;")
        lesson_count = int((cur1.fetchone() or [0])[0])
        cur2 = _exec(conn, pg_mode, "SELECT COUNT(*), COALESCE(AVG(score), 0) FROM pb_sessions;")
        sess_row = cur2.fetchone() or (0, 0)
        return {
            "engine": get_engine_name(),
            "lesson_count": lesson_count,
            "session_count": int(sess_row[0] or 0),
            "avg_score": round(float(sess_row[1] or 0), 1),
        }
    finally:
        conn.close()
