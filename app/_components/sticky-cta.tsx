"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Send, Sparkles } from "lucide-react";

const EASE = [0.32, 0.72, 0, 1] as const;

export function StickyCTA() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrolledPastHero = window.scrollY > 900;
      // Hide if user is near bottom or near contact (so it doesn't overlap)
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 600;
      // Hide while demo modal is open
      const modalOpen = document.body.classList.contains("demo-open");
      setShow(scrolledPastHero && !nearBottom && !modalOpen);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const ob = new MutationObserver(onScroll);
    ob.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return () => {
      window.removeEventListener("scroll", onScroll);
      ob.disconnect();
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="sticky"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-4 sm:bottom-5"
        >
          <div
            className="flex items-center gap-3 rounded-full bg-ink-950/95 px-2 py-2 pl-4 text-white shadow-[0_24px_60px_-12px_rgba(13,16,25,0.55)] ring-1 ring-inset ring-white/10 backdrop-blur"
          >
            <span className="inline-flex items-center gap-2 pr-2 text-[13px] font-medium">
              <Sparkles className="h-3.5 w-3.5 text-brand-300" />
              <span className="hidden sm:inline">Liked what you saw?</span>
              <span className="sm:hidden">Ready?</span>
            </span>
            <span aria-hidden className="h-5 w-px bg-white/15" />
            <a
              href="#contact"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-medium text-ink-950 transition-transform hover:-translate-y-px"
            >
              <Send className="h-3.5 w-3.5" />
              Get in touch
              <ArrowRight className="h-3 w-3" />
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
