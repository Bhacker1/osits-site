"use client";

import { motion } from "framer-motion";
import {
  Layout,
  ShoppingBag,
  Cpu,
  Search,
  Gauge,
  Calendar,
  ArrowUpRight,
} from "lucide-react";
import { SectionHeading, MonoLabel } from "./ui";

const services = [
  {
    icon: Layout,
    title: "Marketing & brand sites",
    blurb:
      "Editorial, conversion-tuned websites for restaurants, marinas, contractors, attorneys, and service businesses on the shoreline.",
    points: ["Custom design system", "CMS for self-edits", "Lightning-fast on every device"],
  },
  {
    icon: ShoppingBag,
    title: "Storefronts & ordering",
    blurb:
      "Sell online with Stripe checkout, real inventory, and the same polish as the biggest DTC brands — without the platform fees of Shopify.",
    points: ["Stripe & Square integrations", "Subscriptions & gift cards", "Owner-friendly dashboard"],
  },
  {
    icon: Calendar,
    title: "Booking & scheduling",
    blurb:
      "Real-time booking systems for salons, charters, tutors, and trades — synced to Google Calendar with branded confirmations.",
    points: ["Drag-to-reschedule UX", "SMS + email reminders", "Deposit collection"],
  },
  {
    icon: Cpu,
    title: "Internal tools & dashboards",
    blurb:
      "Custom CRMs, intake forms, and ops dashboards that replace a stack of spreadsheets and subscriptions you don't actually need.",
    points: ["Role-based access", "Single sign-on", "Data export anytime"],
  },
  {
    icon: Search,
    title: "SEO + AI search visibility",
    blurb:
      "Get found in Google, ChatGPT, and Perplexity. Structured data, content strategy, and AI-answer optimization built into every site.",
    points: ["Schema.org & JSON-LD", "Local SEO + Google Business", "AI-answer optimization"],
  },
  {
    icon: Gauge,
    title: "Performance & care plans",
    blurb:
      "Once we ship, we stay close. Monthly performance reports, content updates, and a 24-hour response SLA on incidents.",
    points: ["99.99% uptime monitoring", "Quarterly UX reviews", "Direct line to your developer"],
  },
];

export function Services() {
  return (
    <section id="services" className="relative scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="What we build"
          title={
            <>
              A complete digital stack <br className="hidden md:inline" />
              for the businesses around us.
            </>
          }
          lede="Every engagement is bespoke. We don&apos;t resell templates, and we don&apos;t outsource. You work directly with the person writing your code."
        />

        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-xl bg-ink-150 hairline sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <motion.article
              key={s.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.04, ease: [0.32, 0.72, 0, 1] }}
              className="card-accent group relative flex flex-col bg-white p-7 transition-colors hover:bg-ink-25"
            >
              <div className="flex items-center justify-between">
                <div className="inline-grid h-9 w-9 place-items-center rounded-lg bg-ink-900 text-white">
                  <s.icon className="h-4 w-4" />
                </div>
                <MonoLabel>{String(i + 1).padStart(2, "0")}</MonoLabel>
              </div>
              <h3 className="mt-5 text-[18px] font-semibold tracking-tight text-ink-900">
                {s.title}
              </h3>
              <p className="mt-2 text-[14.5px] leading-[1.55] text-ink-600">{s.blurb}</p>
              <ul className="mt-5 space-y-1.5 text-[13.5px] text-ink-700">
                {s.points.map((p) => (
                  <li key={p} className="flex items-start gap-2">
                    <span
                      aria-hidden
                      className="mt-2 h-1 w-1 flex-none rounded-full bg-brand-500"
                    />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-center gap-1 text-[13px] font-medium text-ink-700 transition-colors group-hover:text-brand-700">
                Discuss this
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
