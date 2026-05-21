"use client";

import {
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Check,
  ChevronLeft,
  Building2,
  Wallet,
  Timer,
  User,
  Loader2,
  Send,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { Magnetic } from "./motion-primitives";
import { StatusDot } from "./ui";

const EASE = [0.32, 0.72, 0, 1] as const;

export function Contact() {
  return (
    <section
      id="contact"
      className="relative scroll-mt-20 overflow-hidden py-10 sm:py-14"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-grid mask-radial-fade opacity-50"
      />

      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative isolate overflow-hidden rounded-3xl border border-ink-200/80 bg-gradient-to-br from-ink-950 via-brand-950 to-brand-800 p-5 text-white shadow-[0_40px_120px_-30px_rgba(37,99,235,0.55)] sm:p-7 lg:p-9"
        >
          {/* Ambient mesh */}
          <div
            aria-hidden
            className="absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(60% 50% at 20% -10%, rgba(255,255,255,0.18), transparent 50%), radial-gradient(60% 50% at 85% 120%, rgba(96,165,250,0.30), transparent 55%)",
            }}
          />
          {/* Top hairline */}
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/70 to-transparent"
          />
          <Orb className="left-[-6%] top-[14%] h-72 w-72" hue="indigo" />
          <Orb className="right-[-8%] bottom-[6%] h-80 w-80" hue="sky" />

          <div className="relative">
            <ContactHeader />
            <div className="mt-7">
              <LeadForm />
            </div>
            <DirectLineStrip />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   Header
   ───────────────────────────────────────────── */

function ContactHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <div className="flex items-baseline gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.22em] text-white/70">
          <span className="tabular-nums text-brand-300">08</span>
          <span aria-hidden className="h-px w-6 bg-white/25" />
          <span>Get in touch</span>
        </div>
        <h2 className="mt-3 text-[clamp(1.75rem,3.6vw,2.75rem)] font-semibold leading-[1.02] tracking-[-0.026em] text-white">
          Tell me about your project.
        </h2>
        <p className="mt-3 max-w-xl text-[14.5px] leading-[1.6] text-white/70">
          A few quick details — I&apos;ll reply personally within 24 hours with
          available times and next steps.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2 py-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-white/85 ring-1 ring-inset ring-white/15 backdrop-blur">
          <StatusDot />
          Booking Spring &apos;26
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-white/5 px-2 py-1 font-mono text-[10.5px] uppercase tracking-[0.18em] text-white/75 ring-1 ring-inset ring-white/10">
          <ShieldCheck className="h-3 w-3 text-brand-300" />
          LLC · Insured
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   SpotlightCard — cursor-tracked spotlight
   ───────────────────────────────────────────── */

function SpotlightCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 240, damping: 28 });
  const smy = useSpring(my, { stiffness: 240, damping: 28 });
  const bg = useTransform(
    [smx, smy] as unknown as ReturnType<typeof useMotionValue<number>>[],
    (vals: number[]) => {
      const [x, y] = vals;
      return `radial-gradient(420px circle at ${x}px ${y}px, rgba(99,102,241,0.16), transparent 65%)`;
    },
  );
  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur sm:p-7"
    >
      <motion.div
        aria-hidden
        style={{ background: bg }}
        className="pointer-events-none absolute inset-0 -z-0 opacity-100"
      />
      <div className="relative">{children}</div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   LEAD FORM — 4 steps → POST /api/contact
   ───────────────────────────────────────────── */

const INDUSTRIES = [
  "Restaurant / hospitality",
  "Marine / charter / marina",
  "Legal / professional services",
  "Trades / contractor",
  "Retail / e-commerce",
  "Something else",
];

const BUDGETS = [
  "$1.5k – $3k",
  "$3k – $10k",
  "$10k – $25k",
  "$25k+",
  "Not sure yet",
];

const TIMELINES = ["ASAP", "1–3 months", "3–6 months", "Just exploring"];

type FormState = {
  business: string;
  industry: string;
  budget: string;
  timeline: string;
  name: string;
  email: string;
  message: string;
};

function LeadForm() {
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [data, setData] = useState<FormState>({
    business: "",
    industry: "",
    budget: "",
    timeline: "",
    name: "",
    email: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canAdvance = (() => {
    if (step === 0) return !!data.industry;
    if (step === 1) return !!data.budget;
    if (step === 2) return !!data.timeline;
    if (step === 3)
      return (
        data.name.trim().length > 1 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
      );
    return false;
  })();

  const submit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          business: data.business,
          industry: data.industry,
          budget: data.budget,
          timeline: data.timeline,
          message: data.message,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "Send failed.");
      }
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Send failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const onContinue = () => {
    if (!canAdvance) return;
    if (step === 3) {
      submit();
      return;
    }
    setStep((s) => ((s + 1) as 0 | 1 | 2 | 3 | 4));
  };

  return (
    <SpotlightCard>
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-white/10 ring-1 ring-inset ring-white/15">
            <Send className="h-3.5 w-3.5 text-brand-300" />
          </span>
          <div className="leading-tight">
            <div className="text-[13.5px] font-semibold text-white">
              Project inquiry
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-300">
              {step < 4 ? `Step ${step + 1} of 4 · ~60 sec` : "Sent"}
            </div>
          </div>
        </div>
        <ProgressDots step={step} />
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            {step === 0 && (
              <StepShell key="0">
                <FieldLabel icon={Building2}>Your business (optional)</FieldLabel>
                <input
                  className="mt-2 w-full rounded-md bg-white/5 px-3.5 py-2.5 text-[14px] text-white placeholder-white/35 outline-none ring-1 ring-inset ring-white/10 transition-all focus:bg-white/10 focus:ring-brand-400/60"
                  placeholder="Saybrook Fish House"
                  value={data.business}
                  onChange={(e) =>
                    setData({ ...data, business: e.target.value })
                  }
                />
                <FieldLabel className="mt-5">What kind of business?</FieldLabel>
                <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {INDUSTRIES.map((opt, i) => (
                    <Chip
                      key={opt}
                      selected={data.industry === opt}
                      delay={i * 0.03}
                      onClick={() => setData({ ...data, industry: opt })}
                    >
                      {opt}
                    </Chip>
                  ))}
                </div>
              </StepShell>
            )}

            {step === 1 && (
              <StepShell key="1">
                <FieldLabel icon={Wallet}>Rough budget</FieldLabel>
                <p className="mt-1 text-[11.5px] text-white/55">
                  Helps me scope your proposal. We&apos;ll quote a fixed fee.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {BUDGETS.map((b, i) => (
                    <Chip
                      key={b}
                      selected={data.budget === b}
                      delay={i * 0.03}
                      onClick={() => setData({ ...data, budget: b })}
                    >
                      {b}
                    </Chip>
                  ))}
                </div>
              </StepShell>
            )}

            {step === 2 && (
              <StepShell key="2">
                <FieldLabel icon={Timer}>Timeline</FieldLabel>
                <p className="mt-1 text-[11.5px] text-white/55">
                  When you&apos;d like to launch.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {TIMELINES.map((t, i) => (
                    <Chip
                      key={t}
                      selected={data.timeline === t}
                      delay={i * 0.03}
                      onClick={() => setData({ ...data, timeline: t })}
                    >
                      {t}
                    </Chip>
                  ))}
                </div>
              </StepShell>
            )}

            {step === 3 && (
              <StepShell key="3">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel icon={User}>Your name</FieldLabel>
                    <input
                      className="mt-2 w-full rounded-md bg-white/5 px-3.5 py-2.5 text-[14px] text-white placeholder-white/35 outline-none ring-1 ring-inset ring-white/10 transition-all focus:bg-white/10 focus:ring-brand-400/60"
                      placeholder="Beni Misenti"
                      autoComplete="name"
                      value={data.name}
                      onChange={(e) =>
                        setData({ ...data, name: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <FieldLabel icon={Mail}>Email</FieldLabel>
                    <input
                      type="email"
                      autoComplete="email"
                      className="mt-2 w-full rounded-md bg-white/5 px-3.5 py-2.5 text-[14px] text-white placeholder-white/35 outline-none ring-1 ring-inset ring-white/10 transition-all focus:bg-white/10 focus:ring-brand-400/60"
                      placeholder="you@yourbusiness.com"
                      value={data.email}
                      onChange={(e) =>
                        setData({ ...data, email: e.target.value })
                      }
                    />
                  </div>
                </div>
                <FieldLabel className="mt-5" icon={MessageSquare}>
                  Anything else? (optional)
                </FieldLabel>
                <textarea
                  rows={3}
                  className="mt-2 w-full resize-none rounded-md bg-white/5 px-3.5 py-2.5 text-[14px] text-white placeholder-white/35 outline-none ring-1 ring-inset ring-white/10 transition-all focus:bg-white/10 focus:ring-brand-400/60"
                  placeholder="A reservations system, a redesign, an integration with our POS — whatever's on your mind."
                  value={data.message}
                  onChange={(e) =>
                    setData({ ...data, message: e.target.value })
                  }
                />
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 rounded-md bg-rose-500/10 px-3 py-2 text-[12px] text-rose-200 ring-1 ring-inset ring-rose-400/30"
                  >
                    {error}
                  </motion.div>
                )}
              </StepShell>
            )}

            {step === 4 && <SentView key="sent" data={data} />}
          </AnimatePresence>
        </div>

        <SummaryRail data={data} step={step} />
      </div>

      {step < 4 && (
        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={() =>
              setStep((s) => (s > 0 ? ((s - 1) as 0 | 1 | 2 | 3) : 0))
            }
            disabled={step === 0 || submitting}
            className="inline-flex items-center gap-1 text-[12.5px] text-white/65 transition-colors hover:text-white disabled:opacity-40"
          >
            <ChevronLeft className="h-3 w-3" />
            Back
          </button>
          <Magnetic strength={0.18}>
            <motion.button
              type="button"
              onClick={onContinue}
              whileHover={canAdvance && !submitting ? { y: -1 } : undefined}
              whileTap={canAdvance && !submitting ? { scale: 0.99 } : undefined}
              transition={{ duration: 0.15, ease: EASE }}
              disabled={!canAdvance || submitting}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-medium text-ink-950 shadow-[0_10px_28px_-10px_rgba(255,255,255,0.55)] transition-opacity disabled:opacity-40"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Sending…
                </>
              ) : step === 3 ? (
                <>
                  Send to Beni
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </motion.button>
          </Magnetic>
        </div>
      )}
    </SpotlightCard>
  );
}

/* ─────────────────────────────────────────────
   Step UI bits
   ───────────────────────────────────────────── */

function StepShell({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12 }}
      transition={{ duration: 0.32, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function SentView({ data }: { data: FormState }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="relative"
    >
      <ConfettiBurst />
      <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-5">
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 22 }}
          className="inline-grid h-10 w-10 place-items-center rounded-full bg-emerald-500 text-white shadow-[0_8px_24px_-6px_rgba(16,185,129,0.6)]"
        >
          <Check className="h-5 w-5" strokeWidth={3} />
        </motion.span>
        <div className="mt-4 text-[15px] font-medium text-white">
          Thanks {data.name?.split(" ")[0] || "—"}, message received.
        </div>
        <p className="mt-1 text-[13px] leading-[1.55] text-white/80">
          Beni will reply personally to{" "}
          <span className="font-medium text-white">{data.email}</span> within 24
          hours with available times and next steps.
        </p>
      </div>
    </motion.div>
  );
}

function SummaryRail({ data, step }: { data: FormState; step: number }) {
  const rows: Array<{ label: string; value: string; on: number }> = [
    { label: "Business", value: data.business, on: 0 },
    { label: "Industry", value: data.industry, on: 0 },
    { label: "Budget", value: data.budget, on: 1 },
    { label: "Timeline", value: data.timeline, on: 2 },
    { label: "Name", value: data.name, on: 3 },
    { label: "Email", value: data.email, on: 3 },
  ];
  return (
    <div className="hidden rounded-xl border border-white/10 bg-white/[0.03] p-5 lg:block">
      <Label>What I&apos;ll see</Label>
      <ul className="mt-4 space-y-3">
        {rows.map((r) => {
          const filled = r.value.trim().length > 0;
          const reached = step >= r.on;
          return (
            <li
              key={r.label}
              className="flex items-start justify-between gap-3 text-[12.5px]"
              style={{ opacity: reached ? 1 : 0.45 }}
            >
              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/55">
                {r.label}
              </span>
              <span
                className="min-w-0 flex-1 truncate text-right"
                style={{
                  color: filled ? "#ffffff" : "rgba(255,255,255,0.45)",
                }}
              >
                {filled ? r.value : "—"}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex items-center gap-1.5 rounded-md bg-white/[0.04] px-2 py-1.5 text-[10.5px] text-white/65 ring-1 ring-inset ring-white/10">
        <Sparkles className="h-3 w-3 text-brand-300" />
        Direct line to Beni — no account managers.
      </div>
    </div>
  );
}

function Chip({
  children,
  selected,
  onClick,
  delay = 0,
}: {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  delay?: number;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: EASE }}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className="group inline-flex items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-[13px] transition-colors"
      style={{
        background: selected ? "#ffffff" : "transparent",
        color: selected ? "#0d1019" : "#ffffff",
        boxShadow: selected
          ? "0 8px 20px -10px rgba(255,255,255,0.45)"
          : "inset 0 0 0 1px rgba(255,255,255,0.10)",
      }}
    >
      <span>{children}</span>
      <AnimatePresence>
        {selected && (
          <motion.span
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 90 }}
            transition={{ type: "spring", stiffness: 420, damping: 18 }}
          >
            <Check className="h-3 w-3" strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

function FieldLabel({
  children,
  className = "",
  icon: Icon,
}: {
  children: ReactNode;
  className?: string;
  icon?: React.ElementType;
}) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-brand-300 ${className}`}
    >
      {Icon && <Icon className="h-3 w-3" />}
      {children}
    </div>
  );
}

function Label({ children }: { children: ReactNode }) {
  return (
    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-brand-300">
      {children}
    </span>
  );
}

function ProgressDots({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 rounded-full"
          animate={{
            width: step === i ? 18 : 6,
            backgroundColor:
              step > i
                ? "#ffffff"
                : step === i
                  ? "#d4d8e0"
                  : "rgba(255,255,255,0.18)",
          }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Confetti — fires on send
   ───────────────────────────────────────────── */

const CONFETTI_JITTER: ReadonlyArray<{ dist: number; delay: number }> = [
  { dist: 152, delay: 0.07 },
  { dist: 121, delay: 0.02 },
  { dist: 168, delay: 0.09 },
  { dist: 95, delay: 0.04 },
  { dist: 140, delay: 0.0 },
  { dist: 175, delay: 0.08 },
  { dist: 108, delay: 0.06 },
  { dist: 132, delay: 0.03 },
  { dist: 162, delay: 0.05 },
  { dist: 115, delay: 0.09 },
  { dist: 148, delay: 0.01 },
  { dist: 128, delay: 0.07 },
  { dist: 156, delay: 0.04 },
  { dist: 102, delay: 0.08 },
];

function ConfettiBurst() {
  const dots = useMemo(
    () =>
      CONFETTI_JITTER.map((j, i) => ({
        angle: (i / CONFETTI_JITTER.length) * Math.PI * 2,
        dist: j.dist,
        delay: j.delay,
        hue: ["#60a5fa", "#a78bfa", "#34d399", "#fbbf24"][i % 4],
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {dots.map((d, i) => (
        <motion.span
          key={i}
          className="absolute left-1/2 top-1/3 block h-1.5 w-1.5 rounded-full"
          style={{ background: d.hue }}
          initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
          animate={{
            opacity: [0, 1, 0],
            x: Math.cos(d.angle) * d.dist,
            y: Math.sin(d.angle) * d.dist,
            scale: [0.5, 1, 0.8],
          }}
          transition={{ duration: 1.1, delay: d.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Ambient orbs
   ───────────────────────────────────────────── */

function Orb({ className, hue }: { className: string; hue: "indigo" | "sky" }) {
  const color =
    hue === "indigo" ? "rgba(99,102,241,0.32)" : "rgba(56,189,248,0.26)";
  return (
    <motion.div
      aria-hidden
      animate={{ y: [0, -16, 0], x: [0, 8, 0] }}
      transition={{
        duration: hue === "indigo" ? 14 : 18,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
      style={{ background: color }}
    />
  );
}

/* ─────────────────────────────────────────────
   Direct line strip
   ───────────────────────────────────────────── */

function DirectLineStrip() {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-[11.5px] text-white/70">
      <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.14em] text-white/55">
        <span className="relative inline-flex h-1.5 w-1.5">
          <span
            className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60"
            style={{ animation: "var(--animate-pulse-dot)" }}
          />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </span>
        Prefer email?
      </span>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <a
          href="mailto:beni@oldsaybrookitsolutions.com"
          className="inline-flex items-center gap-1.5 text-white transition-colors hover:text-brand-300"
        >
          <Mail className="h-3 w-3" />
          beni@oldsaybrookitsolutions.com
        </a>
        <span aria-hidden className="h-3 w-px bg-white/15" />
        <a
          href="tel:+18605108692"
          className="inline-flex items-center gap-1.5 text-white transition-colors hover:text-brand-300"
        >
          <Phone className="h-3 w-3" />
          (860) 510-8692
        </a>
        <span aria-hidden className="h-3 w-px bg-white/15" />
        <span className="inline-flex items-center gap-1.5 text-white/65">
          <MapPin className="h-3 w-3" />
          Old Saybrook, CT
        </span>
      </div>
    </div>
  );
}
