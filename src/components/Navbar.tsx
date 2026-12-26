"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, TvMinimalPlay } from "lucide-react";

import { UI_STRINGS } from "@/lib/i18n";
import { LanguageCode } from "@/types/storyboard";

interface NavbarProps {
  language?: LanguageCode;
  onStartTour?: () => void;
  onLogoClick?: () => void;
}

export function Navbar({ language = "en", onStartTour, onLogoClick }: NavbarProps) {
  const pathname = usePathname();
  const t = UI_STRINGS[language];

  const navLinks = [
    { href: "/", label: t.studio },
    { href: "/status", label: t.status },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
        <Link
          href="/"
          onClick={() => onLogoClick?.()}
          className="flex items-center gap-2.5"
        >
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
            {onStartTour && (
              <button
                type="button"
                onClick={onStartTour}
                className="ml-1 inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200 transition hover:bg-indigo-100 sm:text-sm"
              >
                <Compass className="h-3.5 w-3.5" />
                Tour
              </button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
