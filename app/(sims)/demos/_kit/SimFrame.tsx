import type { ReactNode } from "react";
import "./kit.css";
import { SimProvider } from "./store";
import { SimDock } from "./SimDock";
import type { SimInfo } from "./types";

/**
 * Wrap a simulation's root layout in this. It provides the store (both
 * sides share it), renders the `.sim` root element with `className` on it,
 * and adds the studio's dock.
 *
 *   <SimFrame sim={simInfo("salt-hay")} initial={initialState} className={`sh ${display.variable}`}>
 */
export function SimFrame<T>({
  sim,
  initial,
  className,
  children,
}: {
  sim: SimInfo;
  /** The simulation's starting state: plain JSON, the same on server and client. */
  initial: T;
  className?: string;
  children: ReactNode;
}) {
  return (
    <SimProvider sim={sim} initial={initial} className={className}>
      {children}
      <SimDock />
    </SimProvider>
  );
}
