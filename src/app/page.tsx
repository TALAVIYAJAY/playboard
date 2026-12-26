"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  Layers,
  Loader2,
  RefreshCw,
  Sparkles,
  TvMinimalPlay,
  XCircle,
} from "lucide-react";

interface HealthResponse {
  status: string;
  service: string;
  version: string;
  database: {
    configured: boolean;
    connected: boolean;
    lesson_count: number;
    error: string | null;
  };
  gemini: {
    configured: boolean;
    model: string;
  };
}

export default function HomePage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch("/api/py/health", { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data: HealthResponse = await res.json();
      setHealth(data);
    } catch (err) {
      setHealth(null);
      setApiError(err instanceof Error ? err.message : "Could not reach /api/py/health");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  const dbConnected = Boolean(health?.database.connected);
  const geminiReady = Boolean(health?.gemini.configured);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50/40 px-6 py-14">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <TvMinimalPlay className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">PlayBoard</h1>
              <p className="text-sm text-slate-500">
                Interactive AI Whiteboard · Tutor Avatar · Play-Card Learning
              </p>
            </div>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
            Starter Setup Live
          </span>
        </div>

        {/* Hero Summary */}
        <section className="mt-10">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Every question becomes an animated whiteboard lesson.
          </h2>
          <p className="mt-3 max-w-2xl text-base text-slate-600">
            Deployment verification page for Vercel, Neon Serverless Postgres, FastAPI, and Gemini API.
            Once these checks are green, we will plug in the animated whiteboard, tutor avatar, and play cards.
          </p>
        </section>

        {/* System Status Grid */}
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          {/* FastAPI */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Layers className="h-4 w-4 text-indigo-600" />
                FastAPI Backend
              </span>
              <StatusBadge loading={loading} ok={Boolean(health?.status === "ok")} />
            </div>
            <p className="mt-3 text-sm text-slate-600">
              {loading
                ? "Checking /api/py/health..."
                : health
                  ? `Online (${health.service} v${health.version})`
                  : `Offline (${apiError || "local Next.js only"})`}
            </p>
          </div>

          {/* Neon Postgres */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Database className="h-4 w-4 text-emerald-600" />
                Neon Postgres
              </span>
              <StatusBadge loading={loading} ok={dbConnected} />
            </div>
            <p className="mt-3 text-sm text-slate-600">
              {loading
                ? "Checking DATABASE_URL..."
                : dbConnected
                  ? `Connected · ${health?.database.lesson_count ?? 0} lessons cached`
                  : health?.database.configured
                    ? `Connection error: ${health.database.error}`
                    : "Not connected yet — add Neon in Vercel Storage"}
            </p>
          </div>

          {/* Gemini API */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Sparkles className="h-4 w-4 text-amber-500" />
                Gemini API
              </span>
              <StatusBadge loading={loading} ok={geminiReady} />
            </div>
            <p className="mt-3 text-sm text-slate-600">
              {loading
                ? "Checking GEMINI_API_KEY..."
                : geminiReady
                  ? `Key configured (${health?.gemini.model})`
                  : "Missing GEMINI_API_KEY in env vars"}
            </p>
          </div>
        </section>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void checkHealth()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Re-check Connections
          </button>
          <a
            href="/api/py/docs"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Open FastAPI Docs
          </a>
        </div>

        {/* Upcoming Modules Preview */}
        <section className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Next: PlayBoard Core MVP
          </h3>
          <div className="mt-4 grid gap-3 text-sm text-slate-700 sm:grid-cols-3">
            <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
              <p className="font-semibold text-slate-900">1. Animated Whiteboard</p>
              <p className="mt-1 text-slate-600">
                Visual arrays, flowcharts &amp; step highlights driven by JSON storyboards.
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
              <p className="font-semibold text-slate-900">2. Reactive Tutor Avatar</p>
              <p className="mt-1 text-slate-600">
                Expressive SVG tutor synced with browser speech (zero concurrent API limits).
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
              <p className="font-semibold text-slate-900">3. Interactive Play Cards</p>
              <p className="mt-1 text-slate-600">
                Clickable analogies, predict-the-output challenges &amp; multilingual support.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function StatusBadge({ loading, ok }: { loading: boolean; ok: boolean }) {
  if (loading) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
        <Loader2 className="h-3 w-3 animate-spin" /> Checking
      </span>
    );
  }
  if (ok) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" /> Ready
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
      <XCircle className="h-3.5 w-3.5" /> Pending
    </span>
  );
}
