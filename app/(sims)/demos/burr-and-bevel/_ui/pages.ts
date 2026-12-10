/**
 * The five pages: their tab titles and search descriptions (each page's
 * `metadata` reads from here), and the one line the owner's side shows for
 * each. The home page's title is the business name itself (layout.tsx).
 */
export type PageFacts = {
  path: string;
  label: string;
  /** null: the home page, titled with the name alone. */
  title: string | null;
  description: string;
  what: string;
};

export const PAGES = {
  home: {
    path: "",
    label: "Home",
    title: null,
    description: "",
    what: "Where the van is today, what gets sharpened, how it works.",
  },
  prices: {
    path: "/prices",
    label: "Prices",
    title: "Prices",
    description:
      "Flat prices per item for sharpening kitchen knives, scissors, garden and workshop tools, and an estimate you can send ahead.",
    what: "The price list, what isn’t taken, and the estimate builder.",
  },
  route: {
    path: "/route",
    label: "Route",
    title: "The weekly route",
    description:
      "Five stops around Port Wren, Connecticut, Tuesday to Saturday: places, hours and the drop box for weeks you can’t make it.",
    what: "The five stops and their hours, the route drawing, the drop box.",
  },
  about: {
    path: "/about",
    label: "About",
    title: "About",
    description: "Who sharpens your knives, how: water stones for kitchen knives, a belt for garden tools, and how to keep an edge.",
    what: "The sharpener, the method, and how to keep an edge.",
  },
  request: {
    path: "/request",
    label: "Request",
    title: "Send a request",
    description: "Send your list of knives and tools ahead, pick a stop, and get a reply by the evening before.",
    what: "The form: your list, a stop, a name and a way to reply.",
  },
} satisfies Record<string, PageFacts>;

export const PAGE_TITLES: PageFacts[] = Object.values(PAGES);
