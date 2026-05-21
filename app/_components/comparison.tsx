"use client";

import { motion } from "framer-motion";
import { Check, X, Minus } from "lucide-react";
import { SectionHeading } from "./ui";

const EASE = [0.32, 0.72, 0, 1] as const;

type Cell = { tone: "yes" | "no" | "ok"; text: string };

type Col = {
  key: "osits" | "diy" | "agency";
  label: string;
  sub: string;
  accent?: boolean;
};

const cols: Col[] = [
  { key: "osits", label: "Old Saybrook IT", sub: "What we ship", accent: true },
  { key: "diy", label: "Squarespace / Wix", sub: "DIY templates" },
  { key: "agency", label: "Local agency", sub: "Hourly / retainer" },
];

const rows: Array<{
  feature: string;
  cells: Record<"osits" | "diy" | "agency", Cell>;
}> = [
  {
    feature: "Time to launch",
    cells: {
      osits: { tone: "yes", text: "2–6 weeks" },
      diy: { tone: "ok", text: "DIY · weekends" },
      agency: { tone: "no", text: "3–6 months" },
    },
  },
  {
    feature: "Custom design",
    cells: {
      osits: { tone: "yes", text: "Bespoke, hand-coded" },
      diy: { tone: "no", text: "Pick a template" },
      agency: { tone: "yes", text: "Bespoke" },
    },
  },
  {
    feature: "You own the code",
    cells: {
      osits: { tone: "yes", text: "Yes · Git transferred" },
      diy: { tone: "no", text: "No · platform locked" },
      agency: { tone: "ok", text: "Sometimes" },
    },
  },
  {
    feature: "Monthly platform fees",
    cells: {
      osits: { tone: "yes", text: "$0 · host anywhere" },
      diy: { tone: "no", text: "$23–$65 forever" },
      agency: { tone: "ok", text: "Varies" },
    },
  },
  {
    feature: "Lighthouse 95+",
    cells: {
      osits: { tone: "yes", text: "Guaranteed" },
      diy: { tone: "no", text: "Rarely" },
      agency: { tone: "ok", text: "Usually" },
    },
  },
  {
    feature: "Content edits",
    cells: {
      osits: { tone: "yes", text: "CMS · self-edit" },
      diy: { tone: "yes", text: "DIY editor" },
      agency: { tone: "no", text: "Billable hours" },
    },
  },
  {
    feature: "AI-search ready",
    cells: {
      osits: { tone: "yes", text: "Structured · indexed" },
      diy: { tone: "no", text: "Generic schema" },
      agency: { tone: "ok", text: "If you ask" },
    },
  },
  {
    feature: "Total year-one cost",
    cells: {
      osits: { tone: "yes", text: "$1.5k–$10k once" },
      diy: { tone: "ok", text: "$0 + $300–$800/yr" },
      agency: { tone: "no", text: "$15k–$60k" },
    },
  },
];

export function Comparison() {
  return (
    <section
      id="comparison"
      className="relative scroll-mt-24 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          align="center"
          eyebrow="The honest comparison"
          title={
            <>
              How we stack up <br className="hidden md:inline" />
              against the alternatives.
            </>
          }
          lede="No hand-waving. Here&apos;s exactly what you get with us, with a template, or with a traditional agency."
        />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mt-14 overflow-hidden rounded-2xl border border-ink-150 bg-white shadow-soft"
        >
          {/* Column header */}
          <div className="grid grid-cols-[1.6fr_1fr_1fr_1fr] border-b border-ink-150">
            <div className="border-r border-ink-150 px-5 py-5 sm:px-7">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-500">
                Feature
              </span>
            </div>
            {cols.map((c) => (
              <div
                key={c.key}
                className={`relative border-r border-ink-150 px-4 py-5 last:border-r-0 sm:px-6 ${
                  c.accent ? "bg-gradient-to-b from-brand-50/70 to-white" : ""
                }`}
              >
                {c.accent && (
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-500/70 to-transparent"
                  />
                )}
                {c.accent && (
                  <span className="mb-1 inline-block rounded-md bg-brand-600 px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-white">
                    Recommended
                  </span>
                )}
                <div className="text-[14px] font-semibold tracking-tight text-ink-900">
                  {c.label}
                </div>
                <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
                  {c.sub}
                </div>
              </div>
            ))}
          </div>

          {/* Rows */}
          <div className="divide-y divide-ink-150">
            {rows.map((r, i) => (
              <motion.div
                key={r.feature}
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: i * 0.025, ease: EASE }}
                className="grid grid-cols-[1.6fr_1fr_1fr_1fr] items-stretch"
              >
                <div className="border-r border-ink-150 px-5 py-5 text-[13.5px] font-medium text-ink-800 sm:px-7">
                  {r.feature}
                </div>
                {(["osits", "diy", "agency"] as const).map((k, j) => (
                  <CellView
                    key={k}
                    cell={r.cells[k]}
                    accent={cols[j].accent}
                    last={j === 2}
                  />
                ))}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function CellView({
  cell,
  accent,
  last,
}: {
  cell: Cell;
  accent?: boolean;
  last?: boolean;
}) {
  const Icon = cell.tone === "yes" ? Check : cell.tone === "no" ? X : Minus;
  const ringClass =
    cell.tone === "yes"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200/80"
      : cell.tone === "no"
      ? "bg-rose-50 text-rose-700 ring-rose-200/80"
      : "bg-ink-100 text-ink-600 ring-ink-200/80";
  return (
    <div
      className={`flex items-center gap-3 px-4 py-5 sm:px-6 ${
        last ? "" : "border-r border-ink-150"
      } ${accent ? "bg-gradient-to-b from-brand-50/40 to-transparent" : ""}`}
    >
      <span
        className={`grid h-6 w-6 flex-none place-items-center rounded-md ring-1 ring-inset ${ringClass}`}
      >
        <Icon className="h-3 w-3" strokeWidth={3} />
      </span>
      <span className="text-[13px] leading-tight text-ink-700">{cell.text}</span>
    </div>
  );
}
