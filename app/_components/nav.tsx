"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ArrowRight } from "lucide-react";
import { LogoMark } from "./ui";

const EASE = [0.32, 0.72, 0, 1] as const;

const links = [
  { href: "#industries", label: "Work", section: "industries" },
  { href: "#testimonials", label: "Clients", section: "testimonials" },
  { href: "#pricing", label: "Pricing", section: "pricing" },
  { href: "#founder", label: "Founder", section: "founder" },
  { href: "#faq", label: "FAQ", section: "faq" },
] as const;

// All scroll-spy targets — used to pick which one is currently in view.
const SPY_IDS = [
  "top",
  "industries",
  "testimonials",
  "pricing",
  "founder",
  "faq",
  "contact",
] as const;

// Label shown in the nav sub-line for each section.
const SECTION_LABELS: Record<string, string> = {
  top: "Solutions LLC",
  industries: "Selected work",
  testimonials: "What clients say",
  pricing: "Engagement tiers",
  founder: "About Beni",
  faq: "Questions",
  contact: "Start a project",
};

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("top");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-spy via IntersectionObserver.
  useEffect(() => {
    const els = SPY_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => !!el,
    );
    if (!els.length) return;
    const visibility = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          visibility.set(e.target.id, e.intersectionRatio);
        }
        // Pick the entry with highest visibility ratio.
        let best: { id: string; r: number } | null = null;
        for (const [id, r] of visibility) {
          if (!best || r > best.r) best = { id, r };
        }
        if (best && best.r > 0) setActive(best.id);
      },
      {
        // Bias toward the section sitting near the top of the viewport.
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <motion.header
      className="marketing-nav fixed inset-x-0 top-0 z-50"
      animate={{ paddingTop: scrolled ? 8 : 14, paddingBottom: scrolled ? 8 : 14 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.nav
          className={`flex items-center justify-between rounded-full pl-2 pr-2 py-1.5 ${
            scrolled ? "nav-glass-dark" : "bg-transparent"
          }`}
          style={
            scrolled
              ? undefined
              : { boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)" }
          }
        >
          <a href="#top" className="flex items-center gap-2.5 pl-1.5">
            <Logo scrolled={scrolled} />
            <div className="hidden flex-col leading-tight sm:flex">
              <span className="text-[12.5px] font-semibold tracking-tight text-white">
                Old Saybrook IT
              </span>
              {/* Morphing sub-label — crossfades to the active section */}
              <div className="relative h-3 overflow-hidden font-mono text-[9px] uppercase tracking-[0.18em] text-white/55">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={active}
                    initial={{ y: 8, opacity: 0, filter: "blur(4px)" }}
                    animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                    exit={{ y: -8, opacity: 0, filter: "blur(4px)" }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="absolute inset-0 whitespace-nowrap"
                  >
                    {SECTION_LABELS[active] ?? "Solutions LLC"}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </a>

          <ul className="hidden items-center gap-0.5 md:flex">
            {links.map((l) => {
              const isActive = active === l.section;
              return (
                <li key={l.href} className="relative">
                  <a
                    href={l.href}
                    className={`relative inline-flex items-center rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
                      isActive ? "text-white" : "text-white/65 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute inset-0 rounded-full bg-white/10"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative">{l.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1.5">
            <a
              href="#contact"
              className="hidden rounded-full px-3 py-1.5 text-[13px] font-medium text-white/70 transition-colors hover:bg-white/8 hover:text-white md:inline-block"
            >
              Contact
            </a>
            <a
              href="#contact"
              className="glow-cta group inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-white"
              style={{
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04)), linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 2px rgba(0,0,0,0.35), 0 8px 22px -8px rgba(99,102,241,0.55)",
              }}
            >
              Start a project
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={open}
              className="grid h-8 w-8 place-items-center rounded-full text-white/85 md:hidden"
              style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)" }}
            >
              {open ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
            </button>
          </div>
        </motion.nav>

        <div
          className={`mt-1.5 overflow-hidden rounded-2xl nav-glass-dark md:hidden ${
            open ? "max-h-96 opacity-100" : "pointer-events-none max-h-0 opacity-0"
          } transition-all duration-300`}
        >
          <ul className="p-1.5">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-[14px] font-medium text-white/85 hover:bg-white/8 hover:text-white"
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li className="p-1.5 pt-1">
              <a
                href="#contact"
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-[13.5px] font-medium text-white"
                style={{
                  background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.22), 0 8px 22px -8px rgba(99,102,241,0.55)",
                }}
              >
                Start a project
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </motion.header>
  );
}

function Logo({ scrolled }: { scrolled: boolean }) {
  return (
    <motion.span
      aria-hidden
      animate={{
        width: scrolled ? 40 : 48,
        height: scrolled ? 32 : 36,
      }}
      transition={{ duration: 0.4, ease: EASE }}
      className="relative grid place-items-center rounded-lg text-white"
      style={{
        background: "linear-gradient(135deg, #1a1a22 0%, #0c0c10 100%)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.12), 0 2px 6px rgba(0,0,0,0.4)",
      }}
    >
      <LogoMark className="h-4 w-auto" strokeWidth={2.4} />
    </motion.span>
  );
}
