import type { ReactNode } from "react";
import { Eyebrow, Heading, Lede } from "@/components/ui";

/**
 * A section's heading block as on the home page: eyebrow, H2 and lede on the
 * left, an optional ghost link to the right (it wraps under on a phone).
 */
export function SectionHead({
  eyebrow,
  title,
  titleId,
  lede,
  action,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  titleId: string;
  lede?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
      <div className="max-w-[44rem]">
        <Eyebrow>{eyebrow}</Eyebrow>
        <Heading id={titleId} className="mt-4">
          {title}
        </Heading>
        {lede ? <Lede className="mt-5">{lede}</Lede> : null}
      </div>
      {action}
    </div>
  );
}
