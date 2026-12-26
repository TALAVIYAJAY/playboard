"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  Layers,
  Loader2,
  RefreshCw,
  Sparkles,
  XCircle,
} from "lucide-react";

import { Navbar } from "@/components/Navbar";

interface HealthResponse {
  status: string;
  service: string;
  version: string;
  database: {
    engine: string;
    configured: boolean;
    connected: boolean;
    lesson_count: number;
    session_count: number;
    error: string | null;
  };
  gemini: {
    configured: boolean;
    model: string;
  };
}

export default function StatusPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch("/api/py/health", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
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

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          System &amp; Integration Status
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Automatically uses <strong>SQLite</strong> locally and <strong>Neon Postgres</strong> on Vercel.
        </p>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Layers className="h-4 w-4 text-indigo-600" />
                FastAPI Backend
              </span>
              <Badge loading={loading} ok={health?.status === "ok"} />
            </div>
            <p className="mt-3 text-sm text-slate-600">
              {loading
                ? "Checking..."
                : health
                  ? `Online (${health.service} v${health.version})`
                  : `Offline (${apiError})`}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Database className="h-4 w-4 text-emerald-600" />
                Database
              </span>
              <Badge loading={loading} ok={Boolean(health?.database.connected)} />
            </div>
            <p className="mt-3 text-sm text-slate-600">
              {loading
                ? "Checking..."
                : health?.database.connected
                  ? `${health.database.engine} · ${health.database.lesson_count} lessons · ${health.database.session_count} reports`
                  : health?.database.error || "Not connected"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Sparkles className="h-4 w-4 text-amber-500" />
                Gemini API
              </span>
              <Badge loading={loading} ok={Boolean(health?.gemini.configured)} />
            </div>
            <p className="mt-3 text-sm text-slate-600">
              {loading
                ? "Checking..."
                : health?.gemini.configured
                  ? `Ready (${health.gemini.model})`
                  : "Fallback mode (no GEMINI_API_KEY)"}
            </p>
          </div>
        </section>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void checkHealth()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Re-check Connections
          </button>
          <a
            href="/api/py/docs"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Open FastAPI Docs
          </a>
        </div>
      </main>
    </div>
  );
}

function Badge({ loading, ok }: { loading: boolean; ok: boolean }) {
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
