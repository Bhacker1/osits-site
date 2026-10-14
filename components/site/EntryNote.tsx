"use client";

import { useEffect } from "react";
import { rememberEntry } from "../../lib/visit-source";

/**
 * Notes which link brought this visit (lib/visit-source.ts), once per tab,
 * in sessionStorage. Renders nothing. Mounted once in app/layout.tsx so the
 * landing page records it even when it has no form.
 */
export function EntryNote() {
  useEffect(() => {
    rememberEntry();
  }, []);
  return null;
}
