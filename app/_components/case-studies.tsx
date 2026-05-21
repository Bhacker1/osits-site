"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Anchor, UtensilsCrossed, Scale } from "lucide-react";
import { SectionHeading, MonoLabel, Pill } from "./ui";

type Study = {
  title: string;
  industry: string;
  blurb: string;
  metrics: { k: string; v: string }[];
  surface: {
    gradient: string;
    icon: React.ElementType;
    label: string;
  };
  status: string;
};

const studies: Study[] = [
  {
    title: "TODO · Shoreline restaurant brand",
    industry: "Hospitality · Old Saybrook, CT",
    blurb:
      "Replace this with the real client. A full brand-and-build for a waterfront restaurant — reservations, dynamic menus, and a press page that finally does the food justice.",
    metrics: [
      { k: "+218%", v: "online reservations" },
      { k: "0.7s", v: "first contentful paint" },
      { k: "100", v: "Lighthouse SEO" },
    ],
    surface: {
      gradient: "from-amber-100 via-orange-50 to-rose-50",
      icon: UtensilsCrossed,
      label: "Restaurant",
    },
    status: "Real client — placeholder",
  },
  {
    title: "TODO · Marina & charter service",
    industry: "Marine services · Connecticut shoreline",
    blurb:
      "Replace with the real client. Real-time slip availability, charter booking with deposit, and a captain’s portal for managing daily schedules — all on one custom platform.",
    metrics: [
      { k: "$0", v: "platform fees / month" },
      { k: "3.4×", v: "booking-to-inquiry ratio" },
      { k: "24/7", v: "live availability" },
    ],
    surface: {
      gradient: "from-sky-100 via-cyan-50 to-brand-50",
      icon: Anchor,
      label: "Marina",
    },
    status: "Real client — placeholder",
  },
  {
    title: "TODO · Boutique law firm",
    industry: "Legal services · New London County",
    blurb:
      "Replace with the real client. A refined, trust-signaling site for a small firm — practice-area pages, attorney bios, and a vetted intake form that drops straight into their case-management system.",
    metrics: [
      { k: "+62%", v: "qualified inbound leads" },
      { k: "WCAG", v: "2.2 AA compliant" },
      { k: "11 mo", v: "active engagement" },
    ],
    surface: {
      gradient: "from-violet-100 via-brand-50 to-ink-50",
      icon: Scale,
      label: "Legal",
    },
    status: "Real client — placeholder",
  },
];

export function CaseStudies() {
  return (
    <section id="work" className="relative scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Selected work"
            title={
              <>
                Built for the businesses <br className="hidden md:inline" />
                that built this town.
              </>
            }
            lede="A small, deliberate portfolio. Each engagement is bespoke — we&apos;d rather ship three exceptional sites a quarter than thirty mediocre ones."
          />
          <Pill className="hidden lg:inline-flex">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Placeholders shown · real screenshots dropping in soon
          </Pill>
        </div>

        <div className="mt-14 space-y-5">
          {studies.map((s, i) => (
            <motion.article
              key={s.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: [0.32, 0.72, 0, 1] }}
              className="group relative grid grid-cols-1 overflow-hidden rounded-xl bg-white hairline transition-all duration-300 hover:shadow-lift lg:grid-cols-12"
            >
              <Surface
                gradient={s.surface.gradient}
                Icon={s.surface.icon}
                label={s.surface.label}
              />

              <div className="relative flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
                <div>
                  <MonoLabel>{s.industry}</MonoLabel>
                  <h3 className="mt-2 text-[26px] font-semibold tracking-tight text-ink-900 sm:text-[30px]">
                    {s.title}
                  </h3>
                  <p className="mt-3 max-w-prose text-[15.5px] leading-[1.6] text-ink-600">
                    {s.blurb}
                  </p>
                </div>

                <div className="mt-7 grid grid-cols-3 gap-2.5">
                  {s.metrics.map((m) => (
                    <div
                      key={m.v}
                      className="rounded-lg border border-ink-150 bg-ink-25 p-3"
                    >
                      <div className="text-[20px] font-semibold leading-none text-ink-900">
                        {m.k}
                      </div>
                      <div className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
                        {m.v}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex items-center justify-between text-sm">
                  <span className="rounded-md bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-amber-700 ring-1 ring-inset ring-amber-200">
                    {s.status}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[13px] font-medium text-ink-700 transition-colors group-hover:text-brand-700">
                    Case study soon
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Surface({
  gradient,
  Icon,
  label,
}: {
  gradient: string;
  Icon: React.ElementType;
  label: string;
}) {
  return (
    <div
      className={`relative isolate min-h-[280px] overflow-hidden bg-gradient-to-br ${gradient} lg:col-span-5 lg:min-h-full`}
    >
      <div className="absolute inset-0 bg-grid opacity-50" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_25%,rgba(255,255,255,0.75),transparent_60%)]" />

      <div className="relative flex h-full flex-col justify-between p-7 sm:p-8">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-md bg-white/90 px-2 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-700 ring-1 ring-inset ring-ink-150">
          <Icon className="h-3 w-3" /> {label}
        </div>

        <MiniBrowser />
      </div>
    </div>
  );
}

function MiniBrowser() {
  return (
    <div className="rounded-lg border border-ink-150 bg-white shadow-card">
      <div className="flex items-center gap-1 border-b border-ink-150 px-2.5 py-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-ink-150" />
        <span className="h-1.5 w-1.5 rounded-full bg-ink-150" />
        <span className="h-1.5 w-1.5 rounded-full bg-ink-150" />
        <div className="ml-2 flex-1 rounded bg-ink-50 px-2 py-0.5 font-mono text-[9.5px] text-ink-500">
          /
        </div>
      </div>
      <div className="p-3">
        <div className="h-1.5 w-1/3 rounded-full bg-ink-200" />
        <div className="mt-1.5 h-1.5 w-2/3 rounded-full bg-ink-150" />
        <div className="mt-1 h-1.5 w-1/2 rounded-full bg-ink-150" />
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-10 rounded-md border border-ink-150 bg-gradient-to-br from-white to-ink-50"
            />
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="rounded-md bg-ink-900 px-1.5 py-0.5 text-[9.5px] font-medium text-white">
            Book
          </span>
          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-500">
            0.6s LCP
          </span>
        </div>
      </div>
    </div>
  );
}
