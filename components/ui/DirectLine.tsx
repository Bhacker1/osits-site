import { brand } from "../../content/brand";
import { EmailText } from "./EmailText";
import { Mail, Phone } from "./icons";
import { cx } from "./cx";

/**
 * Phone + email, as real tel:/mailto: links with the fixed Phone/Mail icons.
 * Each link is a ≥44px target. layout "stack" (asides) or "inline" (rows).
 */
export function DirectLine({
  layout = "stack",
  className,
}: {
  layout?: "stack" | "inline";
  className?: string;
}) {
  return (
    <ul
      className={cx(
        "flex text-fg",
        layout === "stack" ? "flex-col gap-1" : "flex-wrap items-center gap-x-6 gap-y-1",
        className,
      )}
    >
      <li>
        <a
          href={`tel:${brand.phone.tel}`}
          className="link-quiet inline-flex min-h-11 items-center gap-2.5 tabular-nums"
        >
          <Phone aria-hidden="true" strokeWidth={1.75} className="size-[1.125rem] shrink-0 text-fg-muted" />
          {brand.phone.display}
        </a>
      </li>
      <li>
        <a href={`mailto:${brand.email}`} className="link-quiet inline-flex min-h-11 items-center gap-2.5 [overflow-wrap:anywhere]">
          <Mail aria-hidden="true" strokeWidth={1.75} className="size-[1.125rem] shrink-0 text-fg-muted" />
          <EmailText email={brand.email} />
        </a>
      </li>
    </ul>
  );
}
