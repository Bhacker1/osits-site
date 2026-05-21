"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "./ui";

const steps = [
  {
    n: "01",
    title: "Discovery & strategy",
    duration: "Week 1",
    body: "In person if you&apos;re local, on a call if not. We map the business, the customers, and the sitemap together — no questionnaire-and-disappear.",
  },
  {
    n: "02",
    title: "Design",
    duration: "Week 2",
    body: "Hi-fi designs in Figma with a real type and color system, real content, and a clickable prototype. You approve the design before code begins.",
  },
  {
    n: "03",
    title: "Build",
    duration: "Week 3–5",
    body: "Hand-coded in Next.js with AI-assisted velocity. Staging from day one — you get a live link to watch the site come together.",
  },
  {
    n: "04",
    title: "Launch",
    duration: "Week 5–6",
    body: "Performance, a11y, and SEO audits. Zero-downtime cutover. A 30-minute training session so you can update content yourself.",
  },
];

export function Process() {
  return (
    <section id="process" className="relative scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="How we work"
          title={
            <>
              A repeatable process, <br className="hidden md:inline" />
              refined over every project.
            </>
          }
          lede="Six clearly-defined phases. Fixed timeline. Fixed price. No vague monthly retainers that quietly bill forever."
        />

        <div className="relative mt-16">
          <div
            aria-hidden
            className="pointer-events-none absolute left-[10px] top-1 hidden h-full w-px bg-gradient-to-b from-ink-200 via-ink-150 to-transparent lg:block"
          />

          <ol className="space-y-10 lg:pl-12">
            {steps.map((s, i) => (
              <motion.li
                key={s.n}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.42, delay: i * 0.03, ease: [0.32, 0.72, 0, 1] }}
                className="relative grid grid-cols-1 gap-3 lg:grid-cols-[1fr_2fr] lg:gap-12"
              >
                <span
                  aria-hidden
                  className="absolute -left-[50px] top-1.5 hidden h-3 w-3 rounded-full border-2 border-white bg-brand-500 shadow-[0_0_0_3px_rgba(13,16,25,0.06)] lg:block"
                />
                <div>
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-500">
                    Phase {s.n} · {s.duration}
                  </div>
                  <h3 className="mt-1.5 text-[22px] font-semibold tracking-tight text-ink-900 sm:text-[26px]">
                    {s.title}
                  </h3>
                </div>
                <p
                  className="max-w-xl text-[15.5px] leading-[1.6] text-ink-600 lg:pt-1.5"
                  dangerouslySetInnerHTML={{ __html: s.body }}
                />
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
