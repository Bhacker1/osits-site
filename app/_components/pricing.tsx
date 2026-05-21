"use client";

import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { SectionHeading, Button, MonoLabel } from "./ui";
import { RollingNumber } from "./motion-primitives";

const EASE = [0.32, 0.72, 0, 1] as const;
const ENTER = { once: true, margin: "-15% 0px" } as const;

type Tier = {
  name: string;
  tagline: string;
  price: string;
  cadence: string;
  blurb: string;
  cta: string;
  href: string;
  features: string[];
  accent: boolean;
};

const tiers: Tier[] = [
  {
    name: "Essentials",
    tagline: "For local businesses just stepping online.",
    price: "1,499",
    cadence: "Starting at",
    blurb:
      "A polished 5-page marketing site. Perfect for restaurants, tradespeople, and service businesses ready to look the part.",
    cta: "Request proposal",
    href: "#contact",
    features: [
      "Up to 5 custom-designed pages",
      "Mobile-first responsive design",
      "Contact form + Google Maps embed",
      "Local SEO + schema markup",
      "Hosted on edge CDN (Vercel / Cloudflare)",
      "30 days post-launch support",
    ],
    accent: false,
  },
  {
    name: "Professional",
    tagline: "Our most popular engagement.",
    price: "3,499",
    cadence: "Starting at",
    blurb:
      "A flagship site with CMS, integrations, custom animations, and the full attention of an AI-native design + build process.",
    cta: "Request proposal",
    href: "#contact",
    features: [
      "Up to 15 custom-designed pages",
      "Self-edit CMS (Sanity / Payload)",
      "Booking, payments, or email-automation integration",
      "Custom motion + microinteractions",
      "Full SEO + AI-search optimization",
      "Analytics dashboard + monthly report",
      "90 days post-launch support",
    ],
    accent: true,
  },
  {
    name: "Enterprise",
    tagline: "When the site is the business.",
    price: "Custom",
    cadence: "From $9,500",
    blurb:
      "Custom web applications, multi-site systems, e-commerce platforms, and complex integrations. Engagements scoped per project.",
    cta: "Schedule a call",
    href: "#contact",
    features: [
      "Custom web app or e-commerce platform",
      "Multi-site / multi-tenant architecture",
      "User auth, role-based access, dashboards",
      "Stripe, Square, or custom payments",
      "Dedicated staging + CI/CD pipeline",
      "12 months priority support included",
      "Ongoing partnership available",
    ],
    accent: false,
  },
];

export function Pricing() {
  return (
    <section
      id="pricing"
      className="relative scroll-mt-24 border-t border-ink-150 bg-ink-25 py-10 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          n="04"
          eyebrow="Engagements"
          align="center"
          title={
            <>
              Transparent pricing.{" "}
              <span className="font-editorial italic font-normal text-brand-accent tracking-[-0.015em]">
                No retainer trap.
              </span>
            </>
          }
          lede="Every project starts with a fixed-fee proposal. You see the line items before you sign. No surprise change orders, no agency-style monthly retainers."
        />

        <div className="mt-14 grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
          {tiers.map((t, i) => (
            <TierCard key={t.name} tier={t} index={i} />
          ))}
        </div>

        <p className="mt-8 text-center text-[13px] text-ink-500">
          Care plans from <span className="font-medium text-ink-800">$199/mo</span> · Hosting typically{" "}
          <span className="font-medium text-ink-800">$0–$20/mo</span> · You always own the code.
        </p>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────
   TierCard — staggered entry. Accent card
   lifts +8 px above neighbors and carries a
   continuous halo pulse.
   ───────────────────────────────────────────── */

function TierCard({ tier, index }: { tier: Tier; index: number }) {
  const accent = tier.accent;
  return (
    <motion.div
      initial={{ opacity: 0, y: 32, filter: "blur(8px)" }}
      whileInView={{
        opacity: 1,
        y: accent ? -8 : 0,
        filter: "blur(0px)",
      }}
      viewport={ENTER}
      transition={{
        duration: 0.7,
        delay: 0.1 + index * 0.1,
        ease: EASE,
      }}
      className={`relative flex flex-col rounded-xl p-6 sm:p-7 ${
        accent
          ? "bg-ink-950 text-white shadow-[0_24px_60px_-24px_rgba(13,16,25,0.45)]"
          : "bg-white hairline"
      }`}
    >
      {accent && <AccentHalo />}

      <div className="relative">
        <div className="flex items-baseline justify-between">
          <span
            className={`text-[15px] font-semibold tracking-tight ${
              accent ? "text-white" : "text-ink-900"
            }`}
          >
            {tier.name}
          </span>
          <MonoLabel className={accent ? "!text-brand-300" : ""}>
            {tier.cadence}
          </MonoLabel>
        </div>
        <p
          className={`mt-1.5 text-[13.5px] leading-[1.55] ${
            accent ? "text-white/75" : "text-ink-500"
          }`}
        >
          {tier.tagline}
        </p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={ENTER}
          transition={{ duration: 0.6, delay: 0.45 + index * 0.1, ease: EASE }}
          className="mt-5 flex items-baseline gap-1.5"
        >
          {tier.price === "Custom" ? (
            <span
              className={`text-[34px] font-semibold tracking-tight ${
                accent ? "text-white" : "text-ink-900"
              }`}
            >
              Custom
            </span>
          ) : (
            <>
              <span
                className={`text-[34px] font-semibold tracking-tight ${
                  accent ? "text-white" : "text-ink-900"
                }`}
              >
                $
                <RollingNumber
                  to={parseInt(tier.price.replace(/,/g, ""), 10)}
                  format={(n) =>
                    n.toLocaleString("en-US", { maximumFractionDigits: 0 })
                  }
                  startDelay={0.55 + index * 0.1}
                  duration={1.3}
                />
              </span>
              <span
                className={`pb-1 text-[12px] ${
                  accent ? "text-brand-300" : "text-ink-500"
                }`}
              >
                USD
              </span>
            </>
          )}
        </motion.div>

        <p
          className={`mt-3 text-[14px] leading-[1.55] ${
            accent ? "text-white/80" : "text-ink-600"
          }`}
        >
          {tier.blurb}
        </p>

        <Button
          href={tier.href}
          variant={accent ? "secondary" : "primary"}
          size="lg"
          className={`mt-6 w-full !justify-center ${
            accent ? "!bg-white !text-ink-900 hover:!bg-ink-50" : ""
          }`}
        >
          {tier.cta}
        </Button>

        <ul
          className={`mt-7 space-y-2.5 border-t pt-6 text-[14px] ${
            accent
              ? "border-white/15 text-white/85"
              : "border-ink-150 text-ink-700"
          }`}
        >
          {tier.features.map((f, fi) => (
            <FeatureRow
              key={f}
              text={f}
              accent={accent}
              delay={0.55 + index * 0.1 + fi * 0.07}
            />
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   AccentHalo — top-flare gradient + a top
   hairline + "Most projects" pill + continuous
   breath on the radial.
   ───────────────────────────────────────────── */

function AccentHalo() {
  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-xl"
        animate={{
          opacity: [0.55, 1, 0.55],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, rgba(58,102,255,0.30) 0%, transparent 70%)",
        }}
      />
      <motion.div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px origin-center"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={ENTER}
        transition={{ duration: 0.9, delay: 0.4, ease: EASE }}
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(99,165,250,0.85), transparent)",
        }}
      />
      <motion.div
        initial={{ opacity: 0, y: -8, scale: 0.9 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={ENTER}
        transition={{
          type: "spring",
          stiffness: 360,
          damping: 20,
          delay: 0.7,
        }}
        className="absolute -top-2.5 left-1/2 -translate-x-1/2"
      >
        <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white shadow-glow">
          <Sparkles className="h-3 w-3" /> Most projects
        </span>
      </motion.div>
    </>
  );
}

/* ─────────────────────────────────────────────
   FeatureRow — fades in from the left and the
   check icon spring-scales in on landing. Reads
   as items being checked off a contract.
   ───────────────────────────────────────────── */

function FeatureRow({
  text,
  accent,
  delay,
}: {
  text: string;
  accent: boolean;
  delay: number;
}) {
  return (
    <motion.li
      initial={{ opacity: 0, x: -8 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={ENTER}
      transition={{ duration: 0.5, delay, ease: EASE }}
      className="flex items-start gap-2.5"
    >
      <motion.span
        initial={{ scale: 0, rotate: -90 }}
        whileInView={{ scale: 1, rotate: 0 }}
        viewport={ENTER}
        transition={{
          type: "spring",
          stiffness: 380,
          damping: 16,
          delay: delay + 0.15,
        }}
        className={`mt-0.5 grid h-4 w-4 flex-none place-items-center rounded ${
          accent
            ? "bg-brand-500/20 text-brand-200 ring-1 ring-inset ring-brand-400/40"
            : "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200"
        }`}
      >
        <Check className="h-2.5 w-2.5" strokeWidth={3} />
      </motion.span>
      <span>{text}</span>
    </motion.li>
  );
}
