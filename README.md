# PlayBoard

**A spacious, two-stage interactive visual learning studio** — preloaded animated whiteboard tours with a pointing AI tutor avatar, consistent UK voice narration (`gTTS`), interactive Play Cards, and targeted `gemini-3.1-flash-lite` AI coaching.

Built for the **Agora Edtech Sprint (HCM) / VisionTech Hackathon**.

> **Live Demo:** https://playboard-six.vercel.app

## What Makes PlayBoard v2 Stand Out
- **Zero-Clutter 2-Section Experience:**
  1. **Section 1 — Visual Tour (Default):** Wide, spacious whiteboard stage with animated Array, Flowchart, and Comparison visuals, the **Nova** SVG tutor avatar pointing with an animated arrow, manual step controls, **Play Explanation** (UK English `gTTS` voice starts immediately), and preloaded **Key Takeaways** summary.
  2. **Section 2 — Play Cards & Quiz:** Stacked **one-by-one Play Cards deck** (Prev/Next + tap to reveal), private **Mastery Quiz** with **Reset Quiz**, and immutable **Proof-of-Mastery Report** (`/report/[id]`).
- **100% Preloaded Catalog (Zero Cross-User Pollution, Zero Login):** 10 curated topics across **5 subjects** (*Python, Algorithms, Backend, Databases, Economics*) load in **0ms** and switch between sections with **0 LLM API calls**. Nothing one user does ever alters another user's library.
- **Smart, Targeted Gemini AI (10x Lower Quota Burn):** Instead of re-generating textbook definitions, **`gemini-3.1-flash-lite`** is saved strictly for personalized coaching:
  - **`POST /api/py/tutor/ask`** — Private contextual Q&A about the exact whiteboard step (*Explain Simpler*, *Common Trap?*).
  - **`POST /api/py/sessions`** — Generates a personalized **AI Mistake Coach** diagnosis stored inside the learner's own `/report/[id]`.
- **Consistent Cross-Browser Voice:** Dynamic `gTTS` (**United Kingdom**, `tld="co.uk"`) via `/api/py/tts` with in-memory SHA-256 caching — identical natural voice across Chrome, Edge, Safari, Firefox, and mobile.
- **Built-In Business Model:** Visit `/pricing` for the B2C Freemium (\$0 / \$9/mo) + B2B Schools/LMS Plugin (\$2/student/semester) strategy.

## Tech Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend:** FastAPI (`/api/py/*`), Pydantic, `google-genai` (`gemini-3.1-flash-lite`), `gTTS`
- **Database:** Dual-engine — **SQLite (`playboard.db`) locally**, **Neon Serverless Postgres** automatically on Vercel when `DATABASE_URL` is set
- **Hosting:** Unified Vercel deployment (`vercel.json` routes `/api/py/*` → `api/index.py`)

## API Endpoints
| Method | Route | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/py/health` | Health check (DB engine, lesson/report counts, Gemini readiness) |
| `GET` | `/api/py/lessons` | List the curated 10-topic, 5-subject library |
| `GET` | `/api/py/lessons/{slug}` | Fetch a full storyboard lesson (Section 1 + Section 2) |
| `POST` | `/api/py/tutor/ask` | Private contextual Gemini Q&A for the current whiteboard step |
| `POST` | `/api/py/sessions` | Save quiz report + generate personalized AI Mistake Coach note |
| `GET` | `/api/py/sessions/{id}` | Fetch a shareable Proof-of-Mastery Report |
| `POST` | `/api/py/tts` | Dynamic UK English MP3 synthesis (`gTTS`, cached) |

## Environment Variables (Vercel)
| Variable | Description |
| :--- | :--- |
| `GEMINI_API_KEY` | Google AI Studio API key (server-side only; model `gemini-3.1-flash-lite`) |
| `DATABASE_URL` | Auto-injected by Vercel Storage (Neon Free Postgres) |

## Third-Party Acknowledgments
- [Next.js](https://nextjs.org/) & [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)
- [FastAPI](https://fastapi.tiangolo.com/) & [Pydantic](https://docs.pydantic.dev/)
- [Neon Serverless Postgres](https://neon.tech/) & [psycopg](https://www.psycopg.org/)
- [Google Gemini API (`google-genai`)](https://ai.google.dev/)
- [gTTS (Google Text-to-Speech)](https://gtts.readthedocs.io/)
