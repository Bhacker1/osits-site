import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * false during SSR and hydration, true after, without a setState in an
 * effect. For progressive enhancement: render the no-JS fallback (a plain
 * link) until hydrated, then the interactive control.
 * Client components only (it is a hook).
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
