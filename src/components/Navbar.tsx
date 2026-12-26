"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TvMinimalPlay } from "lucide-react";

import { UI_STRINGS } from "@/lib/i18n";
import { LanguageCode } from "@/types/storyboard";

interface NavbarProps {
  language?: LanguageCode;
  onLanguageChange?: (lang: LanguageCode) => void;
}

const LANG_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: "en", label: "EN" },
  { code: "vi", label: "VI" },
  { code: "hi", label: "HI" },
];

export function Navbar({ language = "en", onLanguageChange }: NavbarProps) {
  const pathname = usePathname();
  const t = UI_STRINGS[language];

  const navLinks = [
    { href: "/", label: t.studio },
    { href: "/pricing", label: t.pricing },
    { href: "/status", label: t.status },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <TvMinimalPlay className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold leading-none tracking-tight text-slate-900">
              PlayBoard
            </p>
            <p className="mt-0.5 hidden text-[11px] text-slate-500 sm:block">
              {t.tagline}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <nav className="flex items-center gap-1">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {onLanguageChange && (
            <div className="flex items-center rounded-lg bg-slate-100 p-0.5">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  className={`rounded-md px-2 py-1 text-[11px] font-bold transition ${
                    language === opt.code
                      ? "bg-white text-indigo-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
