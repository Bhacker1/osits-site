"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const EASE = [0.32, 0.72, 0, 1] as const;

/* ─────────────────────────────────────────────
   MagneticButton — cursor pulls element gently
   Wraps a button/link. On hover within bounds the
   inner element offsets toward the cursor (capped).
   ───────────────────────────────────────────── */

export function Magnetic({
  children,
  strength = 0.25,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 240, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 240, damping: 18, mass: 0.4 });

  const onMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <span
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`inline-block ${className}`}
    >
      <motion.span style={{ x: sx, y: sy, display: "inline-block" }}>
        {children}
      </motion.span>
    </span>
  );
}

/* ─────────────────────────────────────────────
   Tilt — subtle 3D rotation on cursor position
   Use for cards. Keeps it understated to avoid kitsch.
   ───────────────────────────────────────────── */

export function Tilt({
  children,
  className = "",
  max = 6,
  scale = 1.01,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  scale?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 22, mass: 0.5 });
  const sry = useSpring(ry, { stiffness: 200, damping: 22, mass: 0.5 });
  const [hovered, setHovered] = useState(false);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5; // -0.5..0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rx.set(-py * max);
    ry.set(px * max);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        rx.set(0);
        ry.set(0);
      }}
      style={{
        rotateX: srx,
        rotateY: sry,
        scale: hovered ? scale : 1,
        transformStyle: "preserve-3d",
        transformPerspective: 900,
        transition: "scale 280ms cubic-bezier(0.32, 0.72, 0, 1)",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   Counter — count up to target when in view
   ───────────────────────────────────────────── */

export function Counter({
  to,
  duration = 1400,
  format = (n) => n.toLocaleString(),
  className = "",
  suffix = "",
}: {
  to: number;
  duration?: number;
  format?: (n: number) => string;
  className?: string;
  suffix?: string;
}) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const ent of entries) {
          if (ent.isIntersecting && !started.current) {
            started.current = true;
            const start = performance.now();
            let raf = 0;
            const step = (now: number) => {
              const t = Math.min(1, (now - start) / duration);
              const e = 1 - Math.pow(1 - t, 3);
              setN(Math.round(e * to));
              if (t < 1) raf = requestAnimationFrame(step);
            };
            raf = requestAnimationFrame(step);
            io.disconnect();
            return () => cancelAnimationFrame(raf);
          }
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {format(n)}
      {suffix}
    </span>
  );
}

/* ─────────────────────────────────────────────
   Reveal — text reveal with staggered words
   Fades + slides each word in on viewport enter.
   ───────────────────────────────────────────── */

export function RevealText({
  text,
  className = "",
  stagger = 0.04,
  delay = 0,
}: {
  text: string;
  className?: string;
  stagger?: number;
  delay?: number;
}) {
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((w, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{
            duration: 0.6,
            delay: delay + i * stagger,
            ease: EASE,
          }}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </span>
  );
}

/* ─────────────────────────────────────────────
   MorphLetters — letter-by-letter entrance.
   Each letter rises from below with a slight
   rotateX + blur, then settles. Words stay as
   inline-blocks so word-wrap still works.
   ───────────────────────────────────────────── */

export function MorphLetters({
  text,
  delay = 0,
  stagger = 0.022,
  italic = false,
  className = "",
}: {
  text: string;
  delay?: number;
  stagger?: number;
  italic?: boolean;
  className?: string;
}) {
  const words = text.split(" ");
  let charIndex = 0;
  return (
    <span className={`inline ${className}`} aria-label={text}>
      {words.map((word, wi) => {
        const chars = Array.from(word);
        return (
          <span
            key={`${word}-${wi}`}
            className="inline-block whitespace-nowrap"
            aria-hidden
          >
            {chars.map((ch, ci) => {
              const i = charIndex++;
              return (
                <motion.span
                  key={`${ch}-${ci}-${i}`}
                  className="inline-block"
                  style={{
                    transformOrigin: "50% 100%",
                    fontStyle: italic ? "italic" : undefined,
                  }}
                  initial={{
                    opacity: 0,
                    y: "0.6em",
                    rotateX: -55,
                    filter: "blur(6px)",
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    rotateX: 0,
                    filter: "blur(0px)",
                  }}
                  transition={{
                    duration: 0.85,
                    delay: delay + i * stagger,
                    ease: EASE,
                  }}
                >
                  {ch}
                </motion.span>
              );
            })}
            {wi < words.length - 1 && (
              <span className="inline-block">&nbsp;</span>
            )}
          </span>
        );
      })}
    </span>
  );
}

/* ─────────────────────────────────────────────
   WordRotator — cycles through words on a timer
   with a morphing transition. Use for headlines
   that want to demonstrate breadth.
   ───────────────────────────────────────────── */

export function WordRotator({
  words,
  interval = 2400,
  className = "",
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);
  const longest = words.reduce(
    (a, b) => (b.length > a.length ? b : a),
    words[0] ?? "",
  );
  return (
    <span
      className={`relative inline-block align-baseline ${className}`}
      style={{ width: `${longest.length}ch` }}
    >
      {words.map((w, idx) => (
        <motion.span
          key={w}
          className="absolute left-0 top-0 inline-block whitespace-nowrap"
          initial={false}
          animate={
            idx === i
              ? { opacity: 1, y: 0, filter: "blur(0px)" }
              : {
                  opacity: 0,
                  y: idx < i ? "-0.6em" : "0.6em",
                  filter: "blur(8px)",
                }
          }
          transition={{ duration: 0.55, ease: EASE }}
        >
          {w}
        </motion.span>
      ))}
      <span className="invisible">{longest}</span>
    </span>
  );
}

/* ─────────────────────────────────────────────
   RollingNumber — odometer-style digit reel.
   Each digit position is its own scrolling
   column (0-9 stacked); when in view, the
   column translates Y to land on its target
   digit. Reads as data being "set."
   ───────────────────────────────────────────── */

export function RollingNumber({
  to,
  format = String,
  duration = 1.4,
  startDelay = 0,
  perDigitStagger = 0.06,
  className = "",
}: {
  to: number;
  format?: (n: number) => string;
  duration?: number;
  startDelay?: number;
  perDigitStagger?: number;
  className?: string;
}) {
  const finalText = format(to);
  const chars = Array.from(finalText);
  let digitIdx = 0;
  return (
    <span className={`inline-flex tabular-nums ${className}`}>
      {chars.map((char, i) => {
        if (/\d/.test(char)) {
          const target = parseInt(char, 10);
          const d = startDelay + digitIdx * perDigitStagger;
          digitIdx++;
          return (
            <DigitWheel
              key={`d-${i}`}
              target={target}
              duration={duration}
              delay={d}
            />
          );
        }
        return (
          <motion.span
            key={`s-${i}`}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{
              duration: 0.35,
              delay: startDelay + 0.2,
              ease: EASE,
            }}
            className="inline-block"
          >
            {char}
          </motion.span>
        );
      })}
    </span>
  );
}

function DigitWheel({
  target,
  duration,
  delay,
}: {
  target: number;
  duration: number;
  delay: number;
}) {
  return (
    <span
      className="relative inline-block overflow-hidden align-baseline"
      style={{ height: "1em", lineHeight: 1 }}
    >
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col"
        initial={{ y: "0em" }}
        whileInView={{ y: `${-target}em` }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration, delay, ease: EASE }}
      >
        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={i}
            className="block tabular-nums"
            style={{ height: "1em", lineHeight: 1 }}
          >
            {i}
          </span>
        ))}
      </motion.span>
      {/* Width placeholder — invisible but occupies a digit's width */}
      <span
        aria-hidden
        className="invisible block tabular-nums"
        style={{ height: "1em", lineHeight: 1 }}
      >
        0
      </span>
    </span>
  );
}

/* ─────────────────────────────────────────────
   ScrollProgress — thin top bar showing page scroll
   ───────────────────────────────────────────── */

export function ScrollProgress({ className = "" }: { className?: string }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div
      className={`pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] origin-left ${className}`}
      style={{
        transform: `scaleX(${progress})`,
        background: "linear-gradient(90deg, #2548f0, #5b85ff)",
        transformOrigin: "0% 50%",
        transition: "transform 80ms linear",
      }}
    />
  );
}
