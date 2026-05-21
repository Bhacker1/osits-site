"use client";

import { motion } from "framer-motion";
import { Sparkles, Brain, Zap, ShieldCheck, GitBranch, Check, X } from "lucide-react";
import { Pill } from "./ui";

const oldWay = [
  "Hand-drag every section in a page builder",
  "$60/mo platform fees, forever",
  "Bloated templates, 4-second load times",
  "Designer → developer ping-pong for weeks",
  "You wait for an agency to schedule changes",
];

const newWay = [
  "Hand-coded components, refined with AI pair programming",
  "You own the code. Host it anywhere — even for free",
  "Lighthouse 95+ across performance, SEO, accessibility",
  "Design and build collapsed into one continuous loop",
  "Most edits ship within hours, not sprints",
];

const principles = [
  {
    icon: Brain,
    title: "AI as a co-pilot, not the pilot",
    body: "We use Claude, Cursor, and GitHub Copilot to move faster — but every line of code is read, refined, and approved by a human engineer before it ships.",
  },
  {
    icon: Zap,
    title: "Weeks compressed into days",
    body: "What used to take a 4-person agency a month, one focused engineer with AI can deliver in a week — at a fraction of the price, with none of the bloat.",
  },
  {
    icon: ShieldCheck,
    title: "Built for what comes next",
    body: "Your site is structured for AI search engines (ChatGPT, Perplexity, Google AI Overviews) — so customers can find you no matter how they search.",
  },
  {
    icon: GitBranch,
    title: "Version-controlled, never lost",
    body: "Every change is logged in Git. Rollback to any point in your site's history in seconds. No more 'the developer left and we lost the password.'",
  },
];

export function AIPillar() {
  return (
    <section
      id="ai"
      className="relative scroll-mt-24 overflow-hidden border-y border-ink-150 bg-ink-25 py-20 sm:py-28"
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-dots opacity-40 mask-radial-fade" />

      <div className="mx-auto max-w-7xl px-6">
        <div className="flex justify-center">
          <Pill>
            <Sparkles className="h-3 w-3 text-brand-600" />
            The next generation of web development
          </Pill>
        </div>

        <div className="mx-auto mt-6 max-w-4xl text-center">
          <h2 className="font-display text-display-2 text-ink-900">
            Most web shops still build like it&apos;s 2018.{" "}
            <span className="text-ink-400">We don&apos;t.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-[1.6] text-ink-600 sm:text-[18px]">
            AI-native development isn&apos;t a gimmick. It&apos;s the reason a one-person studio
            on the shoreline can deliver work that holds its own against agencies charging
            5× as much in Boston and New York.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Comparison
            label="The old way"
            badge="Most agencies"
            tone="muted"
            items={oldWay}
          />
          <Comparison
            label="The Old Saybrook IT way"
            badge="AI-native"
            tone="brand"
            items={newWay}
          />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl bg-ink-150 hairline md:grid-cols-2">
          {principles.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.04, ease: [0.32, 0.72, 0, 1] }}
              className="card-accent relative bg-white p-7 transition-colors hover:bg-ink-25"
            >
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-ink-900 text-white">
                <p.icon className="h-4 w-4" />
              </div>
              <h3 className="mt-5 text-[18px] font-semibold tracking-tight text-ink-900">
                {p.title}
              </h3>
              <p className="mt-2 text-[14.5px] leading-[1.6] text-ink-600">{p.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Comparison({
  label,
  badge,
  tone,
  items,
}: {
  label: string;
  badge: string;
  tone: "muted" | "brand";
  items: string[];
}) {
  const isBrand = tone === "brand";
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
      className={`relative overflow-hidden rounded-xl p-7 sm:p-8 ${
        isBrand
          ? "bg-ink-950 text-white shadow-[0_24px_60px_-24px_rgba(13,16,25,0.45)]"
          : "bg-white hairline text-ink-700"
      }`}
    >
      {isBrand && (
        <div
          aria-hidden
          className="absolute inset-0 opacity-90"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 0%, rgba(58,102,255,0.30) 0%, transparent 70%), linear-gradient(180deg, rgba(58,102,255,0.08), transparent 40%)",
          }}
        />
      )}
      {isBrand && (
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/70 to-transparent"
        />
      )}
      <div className="relative">
        <div className="flex items-center justify-between">
          <span
            className={`font-mono text-[10.5px] uppercase tracking-[0.18em] ${
              isBrand ? "text-brand-300" : "text-ink-500"
            }`}
          >
            {label}
          </span>
          <span
            className={`rounded-md px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
              isBrand
                ? "bg-white/10 text-white/85 ring-1 ring-inset ring-white/15"
                : "bg-ink-100 text-ink-600"
            }`}
          >
            {badge}
          </span>
        </div>

        <ul className="mt-6 space-y-3">
          {items.map((t) => (
            <li key={t} className="flex items-start gap-2.5">
              <span
                aria-hidden
                className={`mt-0.5 grid h-4 w-4 flex-none place-items-center rounded ${
                  isBrand
                    ? "bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/30"
                    : "bg-ink-100 text-ink-400"
                }`}
              >
                {isBrand ? (
                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                ) : (
                  <X className="h-2.5 w-2.5" strokeWidth={3} />
                )}
              </span>
              <span
                className={`text-[14.5px] leading-[1.55] ${
                  isBrand ? "text-white/90" : ""
                }`}
              >
                {t}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
