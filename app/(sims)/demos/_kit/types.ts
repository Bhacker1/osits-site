/**
 * What the kit needs to know about a simulation. Built on the server from
 * content/demos.ts (simInfo) and passed to the client provider, so it must
 * stay plain JSON.
 */
export type SimAccent = {
  /** The swatch's name in the rename dialog: "Marsh". */
  label: string;
  /** Any CSS colour. Becomes --sim-accent on the .sim root. */
  value: string;
  /** Text colour that passes 4.5:1 on `value`. Becomes --sim-accent-ink. */
  ink: string;
};

export type SimInfo = {
  /** URL segment and storage key: "salt-hay". */
  slug: string;
  /** "/demos/salt-hay" */
  base: string;
  /** The made-up business: "Salt Hay Oyster Co." */
  name: string;
  /** What it is, in a few words: "an oyster farm". */
  kind: string;
  /** The package this build corresponds to, from content/pricing.ts. */
  tier: { name: string; priceLabel: string };
  /** Colours a visitor may swap in. The sim's own colour is not in this list. */
  accents: SimAccent[];
};

export type OwnerNavItem = {
  /** Path under the sim's base: "/owner", "/owner/orders". */
  href: string;
  label: string;
};
