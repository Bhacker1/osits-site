import { Fragment } from "react";

/**
 * A web address that wraps only at its dots ("whole-health-wellness" ·
 * "vercel" · "app"), never at a hyphen, so a long domain in a narrow cell
 * reads as an address rather than "whole-health-" / "wellness.vercel.app".
 * Copy/paste and screen readers get the plain address.
 */
export function BreakableUrl({ children }: { children: string }) {
  const parts = children.split(".");
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 ? (
            <>
              <wbr />.
            </>
          ) : null}
          <span className="whitespace-nowrap">{part}</span>
        </Fragment>
      ))}
    </>
  );
}
