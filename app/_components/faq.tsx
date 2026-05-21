"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { SectionHeading } from "./ui";

const faqs = [
  {
    q: "Why should I trust a 16-year-old with my business&apos;s website?",
    a: "Because the alternative is a template, a freelance marketplace, or an agency that bills $20k for the same Squarespace site. I&apos;m a registered LLC, I have liability insurance, I sign real contracts, and I&apos;ve been doing this long enough to know what I&apos;m doing. Look at the work, talk to references, and judge me on the result.",
  },
  {
    q: "How long does a typical project take?",
    a: "Essentials sites: 2–3 weeks. Professional builds: 4–6 weeks. Enterprise / custom app work: 8 weeks and up. You&apos;ll get a fixed timeline as part of the proposal — not a vague &ldquo;sometime this quarter.&rdquo;",
  },
  {
    q: "Will I own my website? What if I switch developers later?",
    a: "You own everything. The code lives in a Git repo I&apos;ll transfer to you. The domain and hosting account are in your name. No platform lock-in, no &ldquo;export to a PDF and good luck&rdquo; nonsense.",
  },
  {
    q: "Can I edit content myself, or do I have to call you?",
    a: "Every Professional and Enterprise build ships with a content management system (Sanity or Payload) so you can edit text, images, menu items, and team bios yourself — no developer needed.",
  },
  {
    q: "Do you work with clients outside of Connecticut?",
    a: "Yes. I&apos;m based in Old Saybrook and love working with local businesses I can meet in person, but a large share of my work is remote. If you&apos;re reading this from across the country, get in touch.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="relative scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-6">
        <SectionHeading
          n="07"
          eyebrow="FAQ"
          align="center"
          title={
            <>
              Questions we hear{" "}
              <span className="font-editorial italic font-normal text-brand-accent tracking-[-0.015em]">
                from every prospect.
              </span>
            </>
          }
          lede="Answered directly. If yours isn&apos;t here, just email — replies usually come the same day."
        />

        <div className="mt-12 divide-y divide-ink-150 overflow-hidden rounded-xl bg-white hairline">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left transition-colors hover:bg-ink-25 sm:px-7"
                >
                  <span
                    className="text-[16.5px] font-semibold leading-snug tracking-tight text-ink-900 sm:text-[17.5px]"
                    dangerouslySetInnerHTML={{ __html: f.q }}
                  />
                  <span
                    className={`grid h-7 w-7 flex-none place-items-center rounded-md transition-all duration-300 ${
                      isOpen
                        ? "rotate-45 bg-ink-900 text-white"
                        : "bg-ink-100 text-ink-700"
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                      className="overflow-hidden"
                    >
                      <p
                        className="max-w-3xl px-5 pb-6 text-[15px] leading-[1.65] text-ink-600 sm:px-7"
                        dangerouslySetInnerHTML={{ __html: f.a }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
