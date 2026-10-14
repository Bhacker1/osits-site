"use client";

import { useEffect, useRef } from "react";
import { ENTRY_FIELD, rememberEntry } from "../../lib/visit-source";

/**
 * Hidden field that sends the visit's link note (lib/visit-source.ts) with
 * the form. Filled after hydration, like the time-trap stamps in
 * Honeypot.tsx; no React-managed value, so a form reset never clears it.
 */
export function EntryField() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const note = rememberEntry();
    if (note && ref.current) ref.current.value = note;
  }, []);
  return <input ref={ref} type="hidden" name={ENTRY_FIELD} defaultValue="" />;
}
