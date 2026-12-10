import { lineCents, DELIVERY_FEE, type Line, type VarietyId } from "./_ui/catalog";

export type OrderStatus = "new" | "packed" | "handed";

export type OrderLine = Line & { cents: number };

export type Order = {
  code: string;
  name: string;
  email?: string;
  phone?: string;
  /** 0 = the next harvest, 1 = the one after, … ; -1 = the last harvest. */
  harvest: number;
  /** The weekday and date the visitor saw when they ordered. */
  dayLabel?: string;
  method: "pickup" | "delivery";
  window?: "a" | "b";
  windowLabel?: string;
  address?: string;
  lines: OrderLine[];
  feeCents: number;
  totalCents: number;
  status: OrderStatus;
  /** Placed by the visitor on the customer side. */
  yours?: boolean;
};

export type Share = {
  id: string;
  name: string;
  email?: string;
  freq: "weekly" | "biweekly";
  dozens: 2 | 4;
  /** Pickup weekday, 0 = Sunday. */
  day: number;
  /** For every-other-week shares: 1 when this coming week is the off week. */
  offset: 0 | 1;
  paused: boolean;
  yours?: boolean;
};

export type Stock = Record<VarietyId, { dozens: number; soldOut: boolean }>;

export type State = {
  stock: Stock;
  takingOrders: boolean;
  cart: Line[];
  orders: Order[];
  shares: Share[];
  lastOrder: string | null;
  lastShare: string | null;
};

type Seed = [code: string, name: string, harvest: number, where: "a" | "b" | string, status: OrderStatus, lines: Line[]];

const L = (id: Line["id"], unit: Line["unit"], qty: number): Line => ({ id, unit, qty });

const SEEDS: Seed[] = [
  ["SH-4QX7", "Nora B.", 0, "a", "packed", [L("petites", "dozen", 2), L("mignonette", "each", 1)]],
  ["SH-M2KD", "Walt F.", 0, "a", "packed", [L("selects", "bag", 1)]],
  ["SH-8HRT", "Priya S.", 0, "a", "new", [L("deep", "dozen", 2), L("selects", "dozen", 1)]],
  ["SH-RZ3P", "Dev K.", 0, "a", "new", [L("petites", "dozen", 3)]],
  ["SH-JW6N", "Elsie M.", 0, "a", "new", [L("selects", "dozen", 1), L("knife", "each", 1)]],
  ["SH-T5CB", "Marco D.", 0, "b", "new", [L("petites", "bag", 1), L("smoked", "dozen", 2)]],
  ["SH-9VLA", "Hannah O.", 0, "b", "packed", [L("selects", "dozen", 2)]],
  ["SH-PF2E", "Sam W.", 0, "b", "new", [L("petites", "dozen", 4), L("mignonette", "each", 2)]],
  ["SH-KD7U", "Lou A.", 0, "b", "new", [L("deep", "dozen", 1), L("smoked", "dozen", 1)]],
  ["SH-3NQS", "Ruth C.", 0, "22 Marsh Lane, Port Wren", "new", [L("selects", "dozen", 2), L("mignonette", "each", 1)]],
  ["SH-GX8M", "Theo J.", 0, "5 Heron Point Road, Port Wren", "packed", [L("deep", "bag", 1)]],
  ["SH-YB4R", "Ines P.", 0, "118 Old Ferry Road, Port Wren", "new", [L("petites", "dozen", 3), L("selects", "dozen", 1)]],
  ["SH-WA6K", "Carl H.", 1, "a", "new", [L("selects", "dozen", 2)]],
  ["SH-5ETM", "June R.", 1, "b", "new", [L("smoked", "bag", 1)]],
  ["SH-QH9C", "Omar L.", 1, "41 Saltworks Lane, Port Wren", "new", [L("petites", "dozen", 2)]],
  ["SH-C2LN", "Bea T.", -1, "a", "handed", [L("petites", "dozen", 2)]],
  ["SH-7RFW", "Gus N.", -1, "9 Tern Street, Port Wren", "handed", [L("selects", "bag", 1)]],
  ["SH-LM5H", "Ada V.", -1, "b", "handed", [L("deep", "dozen", 1), L("knife", "each", 1)]],
];

function seedOrder([code, name, harvest, where, status, lines]: Seed): Order {
  const delivery = where !== "a" && where !== "b";
  const priced = lines.map((l) => ({ ...l, cents: lineCents(l) / l.qty }));
  const feeCents = delivery ? DELIVERY_FEE : 0;
  const totalCents = lines.reduce((sum, l) => sum + lineCents(l), feeCents);
  return {
    code,
    name,
    harvest,
    method: delivery ? "delivery" : "pickup",
    ...(delivery ? { address: where } : { window: where as "a" | "b" }),
    lines: priced,
    feeCents,
    totalCents,
    status,
  };
}

export const initial: State = {
  stock: {
    petites: { dozens: 46, soldOut: false },
    selects: { dozens: 31, soldOut: false },
    deep: { dozens: 12, soldOut: false },
    smoked: { dozens: 9, soldOut: false },
  },
  takingOrders: true,
  cart: [],
  orders: SEEDS.map(seedOrder),
  shares: [
    { id: "FS-01", name: "Ellen K.", freq: "weekly", dozens: 2, day: 2, offset: 0, paused: false },
    { id: "FS-02", name: "Raj P.", freq: "biweekly", dozens: 4, day: 5, offset: 1, paused: false },
    { id: "FS-03", name: "Molly S.", freq: "weekly", dozens: 4, day: 6, offset: 0, paused: false },
    { id: "FS-04", name: "Dan G.", freq: "biweekly", dozens: 2, day: 3, offset: 0, paused: false },
    { id: "FS-05", name: "Tess H.", freq: "weekly", dozens: 2, day: 4, offset: 0, paused: true },
    { id: "FS-06", name: "Victor A.", freq: "weekly", dozens: 2, day: 6, offset: 0, paused: false },
    { id: "FS-07", name: "Clara N.", freq: "biweekly", dozens: 2, day: 2, offset: 1, paused: false },
    { id: "FS-08", name: "Joe M.", freq: "biweekly", dozens: 4, day: 6, offset: 0, paused: false },
    { id: "FS-09", name: "Fern O.", freq: "weekly", dozens: 2, day: 5, offset: 0, paused: false },
  ],
  lastOrder: null,
  lastShare: null,
};
