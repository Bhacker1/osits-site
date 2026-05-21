"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { LogoMark, MonoLabel } from "./ui";

const year = new Date().getFullYear();

const cols = [
  {
    title: "Services",
    links: [
      { label: "Marketing sites", href: "#contact" },
      { label: "Storefronts", href: "#contact" },
      { label: "Booking systems", href: "#contact" },
      { label: "Internal tools", href: "#contact" },
      { label: "SEO & AI search", href: "#contact" },
    ],
  },
  {
    title: "Studio",
    links: [
      { label: "Industries we build for", href: "#industries" },
      { label: "Client testimonials", href: "#testimonials" },
      { label: "How we work", href: "#risk-reversal" },
      { label: "Pricing", href: "#pricing" },
      { label: "Founder", href: "#founder" },
    ],
  },
  {
    title: "Reach us",
    links: [
      { label: "beni@oldsaybrookitsolutions.com", href: "mailto:beni@oldsaybrookitsolutions.com" },
      { label: "(860) 510-8692", href: "tel:+18605108692" },
      { label: "Old Saybrook, CT 06475", href: "#contact" },
      { label: "Schedule a call", href: "#contact" },
    ],
  },
];

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  // Track the footer's position through the viewport from approach
  // (top edge hits bottom of viewport) to settled (bottom edge passes top).
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // Approach phase (0 → 0.4): footer "ascends" — opacity, y, scale, blur all settle.
  const opacity = useTransform(scrollYProgress, [0, 0.25, 1], [0.4, 1, 1]);
  const y = useTransform(scrollYProgress, [0, 0.35], [80, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.35], [0.96, 1]);
  const filter = useTransform(
    scrollYProgress,
    [0, 0.25, 1],
    ["blur(6px)", "blur(0px)", "blur(0px)"],
  );

  // Giant wordmark behind the columns — slides in from the left.
  const markX = useTransform(scrollYProgress, [0, 0.6], [-220, 0]);
  const markOpacity = useTransform(scrollYProgress, [0, 0.3, 0.7], [0, 0.06, 0.04]);

  // Hairline above the footer draws in.
  const lineScale = useTransform(scrollYProgress, [0, 0.4], [0, 1]);

  return (
    <footer
      ref={ref}
      className="relative overflow-hidden border-t border-ink-150 bg-white"
    >
      {/* Hairline gradient that draws across the top */}
      <motion.div
        aria-hidden
        style={{ scaleX: lineScale }}
        className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-gradient-to-r from-transparent via-brand-400 to-transparent"
      />

      {/* Giant wordmark watermark */}
      <motion.div
        aria-hidden
        style={{ x: markX, opacity: markOpacity }}
        className="pointer-events-none absolute inset-y-0 left-0 flex items-center"
      >
        <span
          className="font-display select-none text-[clamp(8rem,22vw,18rem)] font-semibold leading-none tracking-[-0.04em] text-ink-900 whitespace-nowrap"
          style={{ transform: "translateY(-8%)" }}
        >
          OSITS
        </span>
      </motion.div>

      <motion.div
        style={{ opacity, y, scale, filter }}
        className="relative mx-auto max-w-7xl px-6 py-14"
      >
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden
                className="grid h-9 w-12 place-items-center rounded-lg bg-ink-900 text-white"
              >
                <LogoMark className="h-4 w-auto" strokeWidth={2.4} />
              </span>
              <span className="text-[14px] font-semibold leading-tight tracking-tight text-ink-900">
                Old Saybrook IT
                <br />
                <span className="font-normal text-ink-500">Solutions LLC</span>
              </span>
            </div>
            <p className="mt-5 max-w-xs text-[13.5px] leading-[1.55] text-ink-600">
              An AI-native web studio on the Connecticut shoreline, building
              enterprise-grade websites for the businesses that built this town.
            </p>
            <div className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-ink-50 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-600 ring-1 ring-inset ring-ink-150">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              All systems · operational
            </div>
          </div>

          {cols.map((col, ci) => (
            <FooterColumn
              key={col.title}
              col={col}
              ci={ci}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-ink-150 pt-7 text-[12px] text-ink-500 sm:flex-row sm:items-center">
          <p>
            &copy; {year}{" "}
            <span className="font-medium text-ink-800">Old Saybrook IT Solutions LLC</span> ·
            Registered in the State of Connecticut · All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10.5px] uppercase tracking-[0.14em]">
            <span>WCAG 2.2 AA</span>
            <span aria-hidden className="h-3 w-px bg-ink-200" />
            <span>SOC 2-aligned partners</span>
            <span aria-hidden className="h-3 w-px bg-ink-200" />
            <a href="#contact" className="hover:text-ink-800">
              Press · partners
            </a>
          </div>
        </div>
      </motion.div>
    </footer>
  );
}

function FooterColumn({
  col,
  ci,
  scrollYProgress,
}: {
  col: (typeof cols)[number];
  ci: number;
  scrollYProgress: MotionValue<number>;
}) {
  const y = useTransform(
    scrollYProgress,
    [0, 0.4 + ci * 0.06],
    [40 + ci * 10, 0],
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.25 + ci * 0.05, 0.6],
    [0, 0.5, 1],
  );
  return (
    <motion.div style={{ y, opacity }}>
      <MonoLabel>{col.title}</MonoLabel>
      <ul className="mt-4 space-y-2.5 text-[13.5px] text-ink-700">
        {col.links.map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              className="transition-colors hover:text-brand-700"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
