import { brand } from "../../content/brand";
import { Phone } from "../ui/icons";
import { LinkButton } from "../ui/LinkButton";
import { cx } from "../ui/cx";
import { callLabel } from "./phrases";

/**
 * “Call (860) 510-8692” as a 48px port-outline pill. Port red is for
 * emergency elements only; use this on /emergency and in emergency states.
 * Port text on abyss 7.73, on harbor 7.16 (and on its 10% hover tint).
 * Client-safe (reads content/brand.ts), so the emergency form can render it.
 */
export function CallButton({ block = false, className }: { block?: boolean; className?: string }) {
  return (
    <LinkButton
      href={`tel:${brand.phone.tel}`}
      variant="ghost"
      size="lg"
      block={block}
      icon={<Phone strokeWidth={1.75} />}
      className={cx("border-stop text-stop hover:bg-stop/10", className)}
    >
      {callLabel}
    </LinkButton>
  );
}
