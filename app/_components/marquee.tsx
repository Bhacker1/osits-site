const tokens = [
  "Next.js 16",
  "React 19",
  "TypeScript",
  "Tailwind v4",
  "Framer Motion",
  "Vercel Edge",
  "Supabase",
  "Stripe",
  "Resend",
  "Cloudflare R2",
  "shadcn/ui",
  "Drizzle ORM",
  "PlanetScale",
  "Sanity CMS",
  "WCAG 2.2 AA",
];

export function StackMarquee() {
  return (
    <section
      aria-label="Engineering stack"
      className="relative border-y border-ink-150 bg-white py-8"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-28 bg-gradient-to-r from-white to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-28 bg-gradient-to-l from-white to-transparent" />

      <div className="mb-4 flex items-center justify-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-500">
        <span aria-hidden className="h-px w-5 bg-ink-200" />
        <span>Engineering Stack · 2026</span>
        <span aria-hidden className="h-px w-5 bg-ink-200" />
      </div>

      <div className="group overflow-hidden">
        <div
          className="flex w-max gap-2 whitespace-nowrap pr-2"
          style={{ animation: "var(--animate-marquee)" }}
        >
          {[...tokens, ...tokens].map((t, i) => (
            <Chip key={`${t}-${i}`} label={t} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Chip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-ink-150 bg-white px-2.5 py-1 text-[12px] font-medium text-ink-700">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand-500" />
      {label}
    </span>
  );
}
