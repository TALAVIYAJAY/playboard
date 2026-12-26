import Link from "next/link";
import { Building2, Check, Sparkles, User } from "lucide-react";

import { Navbar } from "@/components/Navbar";

const TIERS = [
  {
    name: "Starter (Free)",
    price: "$0",
    period: "/ month",
    audience: "Students & Self-Learners",
    icon: User,
    highlight: false,
    features: [
      "All curated hero whiteboard lessons",
      "5 custom AI whiteboard lessons / month",
      "Reactive SVG tutor + consistent UK voice (gTTS)",
      "Shareable Proof-of-Mastery reports",
    ],
    cta: "Try Free in Studio",
    href: "/",
  },
  {
    name: "PlayBoard Pro",
    price: "$9",
    period: "/ month",
    audience: "Exam Prep & Bootcamp Learners",
    icon: Sparkles,
    highlight: true,
    features: [
      "Unlimited custom Gemini storyboard lessons",
      "Save & share unlimited Mastery Reports",
      "All 3 tutor personas (Nova, Atlas, Milo)",
      "Priority lesson caching & PDF exports",
    ],
    cta: "Start Pro Trial",
    href: "/",
  },
  {
    name: "Schools & LMS Plugin",
    price: "$2",
    period: "/ student / semester",
    audience: "Universities, Coaching Centers & LMSs",
    icon: Building2,
    highlight: false,
    features: [
      "Turn static PDFs/syllabi into interactive boards",
      "Embeddable widget for Moodle, Canvas & custom LMS",
      "Teacher analytics & class mastery dashboards",
      "Dedicated SLA + API access",
    ],
    cta: "Contact for Pilot",
    href: "/status",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">
            Commercial Model &amp; Monetization
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Built to scale from solo learners to entire universities.
          </h1>
          <p className="mt-3 text-base text-slate-600">
            PlayBoard keeps marginal AI cost near zero by caching every generated JSON storyboard
            permanently and using zero-cost browser speech synthesis.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {TIERS.map((tier) => {
            const Icon = tier.icon;
            return (
              <div
                key={tier.name}
                className={`flex flex-col rounded-2xl border p-6 shadow-sm ${
                  tier.highlight
                    ? "border-indigo-600 bg-white ring-2 ring-indigo-600/20"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  {tier.highlight && (
                    <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      Most Popular
                    </span>
                  )}
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-900">{tier.name}</h2>
                <p className="text-xs font-medium text-slate-500">{tier.audience}</p>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-slate-900">{tier.price}</span>
                  <span className="text-sm text-slate-500">{tier.period}</span>
                </div>

                <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-700">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={tier.href}
                  className={`mt-6 inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    tier.highlight
                      ? "bg-indigo-600 text-white hover:bg-indigo-500"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            );
          })}
        </div>

        {/* Unit Economics Strip */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Why Our Unit Economics Win
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-2xl font-extrabold text-indigo-600">1 Call</p>
              <p className="mt-1 text-xs text-slate-600">
                Single stateless <code>gemini-3.1-flash-lite</code> request per brand-new topic — never streamed audio.
              </p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-emerald-600">0 Cost</p>
              <p className="mt-1 text-xs text-slate-600">
                Repeat learners hit cached Neon Postgres storyboards &amp; local Web Speech API at $0.
              </p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">90%+ GM</p>
              <p className="mt-1 text-xs text-slate-600">
                High gross margin SaaS model ideal for emerging EdTech markets (Vietnam, India, SEA).
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
