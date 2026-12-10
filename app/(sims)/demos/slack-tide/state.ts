/**
 * Slack Tide Bouldering: the simulation's state and its starting data.
 * Plain JSON, built the same way on the server and the client. Nothing here
 * depends on the clock: classes are by weekday (0 = Sunday … 6 = Saturday)
 * and wall resets are counted in days before "now".
 */

export type Circuit = "yellow" | "green" | "blue" | "red" | "black";
export type Counts = Record<Circuit, number>;
export type ClassId = "intro" | "lab" | "youth" | "openset" | "strength";
export type PassType = "day" | "ten" | "month";
export type Rate = "adult" | "student" | "youth";

export type Session = {
  id: string;
  /** 0 = Sunday … 6 = Saturday */
  day: number;
  /** Minutes after midnight. */
  start: number;
  /** Minutes. */
  length: number;
  classId: ClassId;
  coach: string;
  capacity: number;
  /** The owner cancelled this week's session. */
  cancelled: boolean;
};

export type Booking = {
  id: string;
  ref: string;
  sessionId: string;
  name: string;
  email: string;
  seats: number;
  checkedIn: boolean;
  /** Order it arrived online (bigger = newer). Only recent ones carry it. */
  placed?: number;
  yours?: boolean;
};

export type Pass = {
  id: string;
  code: string;
  type: PassType;
  rate: Rate;
  shoes: boolean;
  name: string;
  email: string;
  cents: number;
  checkedIn: boolean;
  placed?: number;
  yours?: boolean;
};

export type Waiver = {
  id: string;
  name: string;
  /** yyyy-mm-dd, or "" for paper waivers typed in at the desk. */
  dob: string;
  emergency: string;
  guardian?: string;
  placed?: number;
  yours?: boolean;
};

export type Sector = {
  id: string;
  no: number;
  name: string;
  angle: string;
  height: string;
  counts: Counts;
  /** Days since the last reset (0 = today). */
  resetAgo: number;
  /** Tie-break for resets on the same day: bigger = later. */
  seq: number;
  /** Weekday of the next reset. */
  next: number;
  /** Reset by the visitor on the owner's side. */
  yours?: boolean;
};

export type State = {
  notice: { on: boolean; text: string };
  sessions: Session[];
  bookings: Booking[];
  passes: Pass[];
  waivers: Waiver[];
  sectors: Sector[];
};

/* ------------------------------------------------------------ the week */

const sessions: Session[] = [
  { id: "mon-strength", day: 1, start: 735, length: 45, classId: "strength", coach: "Rafa", capacity: 12, cancelled: false },
  { id: "mon-intro", day: 1, start: 1110, length: 90, classId: "intro", coach: "Dana", capacity: 8, cancelled: false },
  { id: "tue-youth", day: 2, start: 960, length: 90, classId: "youth", coach: "Theo", capacity: 12, cancelled: false },
  { id: "tue-lab", day: 2, start: 1140, length: 75, classId: "lab", coach: "Ines", capacity: 10, cancelled: false },
  { id: "wed-strength", day: 3, start: 420, length: 45, classId: "strength", coach: "Rafa", capacity: 12, cancelled: false },
  { id: "wed-intro", day: 3, start: 1110, length: 90, classId: "intro", coach: "Dana", capacity: 8, cancelled: false },
  { id: "thu-youth", day: 4, start: 960, length: 90, classId: "youth", coach: "Theo", capacity: 12, cancelled: false },
  { id: "thu-openset", day: 4, start: 1140, length: 120, classId: "openset", coach: "Sol", capacity: 20, cancelled: false },
  { id: "fri-lab", day: 5, start: 1080, length: 75, classId: "lab", coach: "Ines", capacity: 10, cancelled: false },
  { id: "sat-youth", day: 6, start: 600, length: 90, classId: "youth", coach: "Theo", capacity: 12, cancelled: false },
  { id: "sat-intro", day: 6, start: 780, length: 90, classId: "intro", coach: "Dana", capacity: 8, cancelled: false },
  { id: "sun-intro", day: 0, start: 600, length: 90, classId: "intro", coach: "Sol", capacity: 8, cancelled: false },
  { id: "sun-strength", day: 0, start: 1020, length: 45, classId: "strength", coach: "Rafa", capacity: 12, cancelled: false },
];

/** Who is already booked: [name, seats]. */
const ROSTERS: Record<string, Array<[string, number]>> = {
  "mon-strength": [["Ada K.", 1], ["Marcus L.", 1], ["Noor S.", 1], ["Bea F.", 1], ["Tomas G.", 1]],
  "mon-intro": [["Callum D.", 2], ["Rosa T.", 1], ["Harper Y.", 1], ["Devin M.", 2], ["Lena V.", 1]],
  "tue-youth": [["Kenji O.", 2], ["Alma C.", 1], ["Grace P.", 2], ["Ollie J.", 1], ["Sami E.", 1]],
  "tue-lab": [["Maya R.", 1], ["Jonah B.", 1], ["Wes H.", 1], ["Iris Q.", 1], ["Felix N.", 1], ["Tara D.", 1]],
  "wed-strength": [["Ada K.", 1], ["Ruth M.", 1], ["Owen S.", 1]],
  "wed-intro": [["June A.", 1], ["Pablo R.", 2], ["Esme L.", 1], ["Mateo C.", 1]],
  "thu-youth": [["Kenji O.", 2], ["Lucia F.", 1], ["Ben W.", 2], ["Arlo P.", 1]],
  "thu-openset": [["Maya R.", 1], ["Jonah B.", 1], ["Nadia H.", 1], ["Ravi S.", 1], ["Cleo T.", 2], ["Wes H.", 1]],
  "fri-lab": [["Iris Q.", 1], ["Felix N.", 1], ["Dmitri V.", 1], ["Hollis B.", 1], ["Rosa T.", 1], ["Yara E.", 1]],
  "sat-youth": [["Alma C.", 1], ["Grace P.", 2], ["Ben W.", 2], ["Mina J.", 1], ["Ollie J.", 1], ["Sami E.", 1]],
  "sat-intro": [["Gus H.", 2], ["Leah M.", 1], ["Callum D.", 1], ["Abe N.", 2], ["Fern R.", 1]],
  "sun-intro": [["Joel K.", 1], ["Vera S.", 2], ["Nico D.", 1]],
  "sun-strength": [["Ada K.", 1], ["Marcus L.", 1], ["Ruth M.", 1], ["Tara D.", 1]],
};

/** Names with no waiver on file yet: the desk has to catch them. */
const NO_WAIVER = new Set(["Callum D.", "Wes H.", "June A.", "Priya N.", "Nico D.", "Yara E.", "Mina J."]);

/** Bookings that came in online most recently, oldest first. */
const RECENT = ["wed-intro:Pablo R.", "sat-intro:Abe N.", "thu-openset:Cleo T."];

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
function seedRef(n: number): string {
  let x = (n * 2654435761 + 97) >>> 0;
  let out = "";
  for (let i = 0; i < 4; i++) {
    out += ALPHABET[x % 32];
    x = (Math.imul(x ^ (x >>> 13), 1274126177) + i * 7919) >>> 0;
  }
  return `ST-${out}`;
}

function email(name: string): string {
  const [first = "climber", last = ""] = name.toLowerCase().replace(/\./g, "").split(" ");
  return `${first}.${last}@mail.example`;
}

let n = 0;
const bookings: Booking[] = [];
for (const s of sessions) {
  for (const [name, seats] of ROSTERS[s.id] ?? []) {
    n += 1;
    const recent = RECENT.indexOf(`${s.id}:${name}`);
    bookings.push({
      id: `b${n}`,
      ref: seedRef(n),
      sessionId: s.id,
      name,
      email: email(name),
      seats,
      checkedIn: false,
      ...(recent >= 0 ? { placed: recent + 1 } : {}),
    });
  }
}

/** Passes bought online for today. */
const passes: Pass[] = [
  { id: "p1", code: "ST-4MRK", type: "day", rate: "adult", shoes: true, name: "Hana W.", email: email("Hana W."), cents: 2700, checkedIn: true },
  { id: "p2", code: "ST-Q8TD", type: "ten", rate: "student", shoes: false, name: "Luis P.", email: email("Luis P."), cents: 15000, checkedIn: false, placed: 2 },
  { id: "p3", code: "ST-7HXB", type: "day", rate: "student", shoes: true, name: "Priya N.", email: email("Priya N."), cents: 2300, checkedIn: false, placed: 4 },
  { id: "p4", code: "ST-C3VN", type: "month", rate: "adult", shoes: false, name: "Ezra B.", email: email("Ezra B."), cents: 7900, checkedIn: true },
];

const everyone = new Set<string>([...bookings.map((b) => b.name), ...passes.map((p) => p.name)]);
let w = 0;
const waivers: Waiver[] = [...everyone]
  .filter((name) => !NO_WAIVER.has(name))
  .map((name) => {
    w += 1;
    return { id: `w${w}`, name, dob: "", emergency: "On the paper form", ...(name === "Lena V." ? { placed: 3, dob: "1991-03-08", emergency: "Marco V., (860) 555-0163" } : {}) };
  });

/* ------------------------------------------------------------ the wall */

const sectors: Sector[] = [
  {
    id: "slab",
    no: 1,
    name: "The Slab",
    angle: "75\u00b0 slab",
    height: "13 ft",
    counts: { yellow: 5, green: 7, blue: 6, red: 3, black: 1 },
    resetAgo: 3,
    seq: 4,
    next: 5,
  },
  {
    id: "tidewall",
    no: 2,
    name: "Tidewall",
    angle: "Vertical",
    height: "14 ft",
    counts: { yellow: 4, green: 6, blue: 7, red: 5, black: 2 },
    resetAgo: 13,
    seq: 2,
    next: 2,
  },
  {
    id: "cave",
    no: 3,
    name: "The Cave",
    angle: "45\u00b0 roof",
    height: "12 ft",
    counts: { yellow: 1, green: 3, blue: 6, red: 7, black: 5 },
    resetAgo: 1,
    seq: 6,
    next: 3,
  },
  {
    id: "prow",
    no: 4,
    name: "The Prow",
    angle: "Freestanding, 20\u201335\u00b0 overhang",
    height: "13 ft",
    counts: { yellow: 2, green: 5, blue: 7, red: 6, black: 3 },
    resetAgo: 6,
    seq: 5,
    next: 1,
  },
  {
    id: "long",
    no: 5,
    name: "Long Wall",
    angle: "15\u00b0 overhang, 40 ft long",
    height: "14 ft",
    counts: { yellow: 6, green: 9, blue: 8, red: 5, black: 2 },
    resetAgo: 10,
    seq: 3,
    next: 4,
  },
  {
    id: "reef",
    no: 6,
    name: "Kids’ Reef",
    angle: "Vertical, deep mats",
    height: "9 ft",
    counts: { yellow: 10, green: 6, blue: 2, red: 0, black: 0 },
    resetAgo: 17,
    seq: 1,
    next: 6,
  },
];

export const initial: State = {
  notice: {
    on: true,
    text: "The Cave closes Thursday morning for a reset and reopens at 4 pm with new problems.",
  },
  sessions,
  bookings,
  passes,
  waivers,
  sectors,
};
