# PlayBoard

**Every question becomes an animated whiteboard lesson** — powered by a reactive AI tutor avatar, visual step-by-step whiteboard diagrams, interactive play cards, and shareable Proof-of-Mastery reports.

Built for the **Agora Edtech Sprint (HCM) / VisionTech Hackathon**.

> **Live Demo:** https://playboard-six.vercel.app

## Why PlayBoard Stands Out
- **Animated Whiteboard Studio:** Visualizes concepts as animated **Array/List boxes** (`Python Lists`, `Binary Search`), **Flowcharts** (`REST APIs & HTTP`), and **Comparison Meters** (`SQL INNER JOIN`, `Supply & Demand`) — synced with step-by-step narration and Auto-Play controls.
- **Predefined Reactive SVG Tutor Avatar:** Switch between **Nova** (Friendly Mentor), **Atlas** (Exam Coach), and **Milo** (ELI5 Buddy). The avatar reacts live to concepts, hints, and quiz answers, with dynamic **United Kingdom English voice (`gTTS`, `tld="co.uk"`)** via `/api/py/tts` — identical across every browser with zero Gemini quota used.
- **Interactive Play Cards & Quizzes:** Clickable **Real-Life Analogy**, **Common Mistake**, and **Pro Tip** cards + multiple-choice mastery checks that save a shareable **Proof-of-Mastery Report** (`/report/[id]`).
- **Limit-Proof AI Architecture:** 5 hero demos are pre-seeded in DB (**0 API calls**). Custom topics use **1 stateless `gemini-3.1-flash-lite` call**, cache the JSON storyboard permanently in the database, and fall back deterministically if a key is missing or rate-limited — zero Gemini Live WebSocket concurrency bottlenecks!
- **Commercial Model Built In:** Visit `/pricing` for the B2C Freemium (\$0/\$9/mo) + B2B Schools/LMS Plugin (\$2/student/semester) monetization strategy and unit economics.

## Tech Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend:** FastAPI (`/api/py/*`), Pydantic, `google-genai` (`gemini-3.1-flash-lite`)
- **Database:** Dual-engine — **SQLite (`playboard.db`) locally**, **Neon Serverless Postgres** automatically on Vercel when `DATABASE_URL` is set
- **Voice:** Dynamic `gTTS` (`en`, `tld="co.uk"`) via `/api/py/tts` with in-memory caching — identical UK English voice in every browser, zero Gemini quota used
- **Hosting:** Unified Vercel deployment (`vercel.json` routes `/api/py/*` → `api/index.py`)

## API Endpoints
| Method | Route | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/py/health` | Health check (DB engine, lesson/report counts, Gemini readiness) |
| `GET` | `/api/py/lessons` | List all seeded & cached custom lessons |
| `GET` | `/api/py/lessons/{slug}` | Fetch a full storyboard lesson |
| `POST` | `/api/py/lessons/generate` | Generate (or load cached) animated lesson with Gemini 3.1 Flash-Lite |
| `POST` | `/api/py/sessions` | Save a completed quiz & return shareable report ID |
| `GET` | `/api/py/sessions/{id}` | Fetch a shareable Proof-of-Mastery Report |
| `POST` | `/api/py/tts` | Dynamic UK English MP3 synthesis (`gTTS`, cached) |
| `GET` | `/api/py/stats` | Lightweight platform usage stats |

## Local Development (Zero DB Config Needed!)
```bash
# 1. Install frontend deps & run Next.js
npm install
npm run dev

# 2. Optional: run FastAPI locally (auto-creates local playboard.db SQLite)
pip install -r requirements.txt
uvicorn api.index:app --reload --port 8000
```
Add `GEMINI_API_KEY` to `.env.local` for live AI lesson generation (without it, deterministic fallback storyboards still work seamlessly).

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
- Browser Web Speech API (`SpeechRecognition` & `speechSynthesis`)
