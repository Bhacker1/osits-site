import type { JsonLdGraph, JsonLdNode } from "../../lib/schema";

const LINE_SEPARATORS = new RegExp("[\\u2028\\u2029]", "g");

/**
 * Server-rendered JSON-LD. "<" is escaped so no string in the data can close
 * the script element; U+2028/2029 are escaped for older JS parsers.
 */
export function JsonLd({ data }: { data: JsonLdGraph | JsonLdNode }) {
  const json = JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(LINE_SEPARATORS, (c) => `\\u${c.charCodeAt(0).toString(16)}`);
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
