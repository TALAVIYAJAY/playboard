# PlayBoard

**Every question becomes an animated whiteboard lesson** — powered by a reactive AI tutor avatar, visual step-by-step whiteboard diagrams, and interactive play cards.

Built for the **Agora Edtech Sprint (HCM) / VisionTech Hackathon**.

## Tech Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend:** FastAPI (`/api/py/*`), Pydantic, `psycopg` (PostgreSQL), `google-genai`
- **Database:** Neon Serverless Postgres (auto-migrating schema)
- **AI:** Google Gemini API (`gemini-3.1-flash-lite` stateless REST + Neon caching for high concurrency)
- **Hosting:** Unified Vercel deployment (`vercel.json` routes `/api/py/*` → `api/index.py`)

## Local Setup
1. Copy `.env.example` to `.env.local` and fill in `GEMINI_API_KEY` (and optional `DATABASE_URL`).
2. Install frontend dependencies:
   ```bash
   npm install
   npm run dev
   ```
3. Install Python dependencies (optional for local FastAPI testing):
   ```bash
   pip install -r requirements.txt
   uvicorn api.index:app --reload --port 8000
   ```

## Environment Variables
| Variable | Description |
| :--- | :--- |
| `GEMINI_API_KEY` | Google AI Studio API key (server-side only) |
| `DATABASE_URL` | Neon Serverless Postgres connection string (auto-injected by Vercel Storage) |
| `GEMINI_MODEL` | Optional model override (default: `gemini-3.1-flash-lite`) |

## Third-Party Acknowledgments
- [Next.js](https://nextjs.org/) & [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [Neon Serverless Postgres](https://neon.tech/)
- [Google Gemini API](https://ai.google.dev/)
