"use client";

import { useState } from "react";
import { BookMarked, Compass, GitCompareArrows, X, Zap } from "lucide-react";

type GuideView = "menu" | "compare" | "cheatsheet";

const COMPARISONS = [
  {
    title: "Python List vs Dictionary",
    left: "List: ordered items by index [0, 1, 2], O(n) search.",
    right: "Dict: key → value pairs, O(1) average lookup.",
  },
  {
    title: "Binary vs Linear Search",
    left: "Linear: checks one by one, works unsorted, O(n).",
    right: "Binary: cuts sorted data in half each step, O(log n).",
  },
  {
    title: "INNER JOIN vs LEFT JOIN",
    left: "INNER: keeps ONLY rows matching in both tables.",
    right: "LEFT: keeps all left rows (NULL if no match).",
  },
  {
    title: "Simple vs Compound Interest",
    left: "Simple: grows on original principal only (linear).",
    right: "Compound: earns interest on interest (exponential).",
  },
];

const CHEAT_SHEET = [
  { subject: "Python", rule: "Indexing starts at 0 · slice [start:stop] excludes stop · use .get() on dicts." },
  { subject: "Algorithms", rule: "Binary Search needs sorted order · Stacks follow LIFO (push/pop O(1))." },
  { subject: "Backend", rule: "GET reads, POST creates · 200 OK, 404 Not Found, 429 Rate Limit · JWTs are signed, not encrypted." },
  { subject: "Databases", rule: "B-Tree indexes speed reads (O(log n)) but add slight overhead on writes." },
  { subject: "Economics", rule: "Demand > Supply → Price ↑ · Rule of 72: years to double ≈ 72 ÷ rate%." },
];

interface QuickGuideWidgetProps {
  onStartTour: () => void;
}

export function QuickGuideWidget({ onStartTour }: QuickGuideWidgetProps) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<GuideView>("menu");

  const handleClose = () => {
    setOpen(false);
    setView("menu");
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {/* Floating Popover Panel */}
      {open && (
        <div className="mb-2.5 w-[310px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-900 px-4 py-2.5 text-white">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold">
              <Zap className="h-3.5 w-3.5 text-amber-300" />
              Quick Study Guide
            </span>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-md p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close Quick Study Guide"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-[320px] overflow-y-auto p-3">
            {view === "menu" && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onStartTour();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-left transition hover:bg-indigo-100"
                >
                  <Compass className="h-4 w-4 shrink-0 text-indigo-600" />
                  <div>
                    <p className="text-xs font-bold text-indigo-900">How to Use PlayBoard</p>
                    <p className="text-[11px] text-indigo-700/80">Start animated spotlight tour</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setView("compare")}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition hover:border-indigo-300 hover:bg-white"
                >
                  <GitCompareArrows className="h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Compare Concepts</p>
                    <p className="text-[11px] text-slate-500">Key differences side-by-side</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setView("cheatsheet")}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition hover:border-indigo-300 hover:bg-white"
                >
                  <BookMarked className="h-4 w-4 shrink-0 text-amber-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Quick Cheat-Sheet</p>
                    <p className="text-[11px] text-slate-500">Core rules across all 5 subjects</p>
                  </div>
                </button>
              </div>
            )}

            {view === "compare" && (
              <div className="space-y-2">
                {COMPARISONS.map((c) => (
                  <div key={c.title} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                    <p className="text-xs font-bold text-slate-900">{c.title}</p>
                    <p className="mt-1 text-[11px] text-slate-700">• {c.left}</p>
                    <p className="mt-0.5 text-[11px] text-indigo-700">• {c.right}</p>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setView("menu")}
                  className="w-full rounded-lg bg-slate-100 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  ← Back to Menu
                </button>
              </div>
            )}

            {view === "cheatsheet" && (
              <div className="space-y-2">
                {CHEAT_SHEET.map((item) => (
                  <div key={item.subject} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-indigo-700">
                      {item.subject}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-700">{item.rule}</p>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setView("menu")}
                  className="w-full rounded-lg bg-slate-100 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  ← Back to Menu
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Trigger Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow-lg ring-2 ring-white transition hover:bg-indigo-600"
        >
          <Zap className="h-3.5 w-3.5 text-amber-300" />
          Study Guide
        </button>
      </div>
    </div>
  );
}
