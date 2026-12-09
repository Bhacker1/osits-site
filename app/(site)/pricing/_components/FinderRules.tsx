import { tierById, type Tier, type TierId } from "@/content/pricing";
import type { PageLimits } from "./finder-logic";

function tier(id: TierId): Tier {
  const t = tierById(id);
  if (!t) throw new Error(`content/pricing.ts: missing tier "${id}"`);
  return t;
}

/**
 * The finder's rules, verbatim (concept-C §6.7), as a table. Server
 * Component: shown inside "How the finder decides", and on its own when the
 * browser runs no JavaScript. Prices and page limits come from content.
 */
export function FinderRules({ limits, captionId }: { limits: PageLimits; captionId: string }) {
  const { essentials: e, professional: p } = limits;
  const rows: { when: string; then: Tier }[] = [
    { when: "Logins, an online store or a web app", then: tier("custom") },
    { when: `Otherwise, more than ${p} pages`, then: tier("custom") },
    {
      when: `Otherwise, ${e + 1}–${p} pages, or you want to edit it yourself, or bookings, payments or email automation`,
      then: tier("professional"),
    },
    { when: "Otherwise", then: tier("essentials") },
  ];

  return (
    <div className="text-fg">
      <table className="finder-rules" aria-describedby={captionId}>
        <caption className="sr-only">How the package finder decides, checked in order from rule 1</caption>
        <thead>
          <tr>
            <th scope="col" className="label text-fg-muted">
              Rule
            </th>
            <th scope="col" className="label text-fg-muted">
              If
            </th>
            <th scope="col" className="label text-fg-muted">
              Start with
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.when}>
              <td className="tabular-nums text-fg-muted">{i + 1}</td>
              <td>{row.when}</td>
              <td>
                <strong className="font-semibold">{row.then.name}</strong>, from{" "}
                <span className="tabular-nums">{row.then.priceLabel}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p id={captionId} className="mt-4 text-small text-fg-muted">
        &ldquo;Not sure&rdquo; on pages counts as up to {e}, and we&rsquo;ll count pages together on the call.
      </p>
    </div>
  );
}
