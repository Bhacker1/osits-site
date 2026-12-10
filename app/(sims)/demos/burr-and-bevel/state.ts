import { totalOf, type Estimate, type Line, type StopId } from "./_ui/data";

export type RequestStatus = "new" | "replied" | "done";

/** One request from the site's form, as it arrives in the owner's inbox. */
export type SharpenRequest = {
  /** "BB-K7Q2" */
  code: string;
  /** "Wed 2:14 pm" */
  received: string;
  stop: StopId;
  name: string;
  /** Phone or email, as typed. */
  contact: string;
  note: string;
  lines: Line[];
  /** Whole cents, worked out when it was sent. */
  total: number;
  status: RequestStatus;
  /** Sent by the visitor on the customer side. */
  yours?: boolean;
};

export type State = {
  /** The list being built on Prices and Request. */
  estimate: Estimate;
  /** Newest first. */
  requests: SharpenRequest[];
};

function sample(r: Omit<SharpenRequest, "total">): SharpenRequest {
  return { ...r, total: totalOf(r.lines) };
}

/** A real working week: requests from Saturday evening to Tuesday morning. */
export const initial: State = {
  estimate: {},
  requests: [
    sample({
      code: "BB-Q4MZ",
      received: "Tue 8:05 am",
      stop: "larch",
      name: "Priya S.",
      contact: "(860) 555-0163",
      note: "The bread knife is a cheap one. Only if it’s worth doing.",
      lines: [
        { id: "chef", qty: 2 },
        { id: "paring", qty: 1 },
        { id: "bread", qty: 1 },
      ],
      status: "new",
    }),
    sample({
      code: "BB-7HXT",
      received: "Tue 6:48 am",
      stop: "heron",
      name: "Walt D.",
      contact: "walt.d@mail.example",
      note: "Two blades off a riding mower. They’re heavy, I’ll carry them over.",
      lines: [
        { id: "mower", qty: 2 },
        { id: "hedge", qty: 1 },
      ],
      status: "new",
    }),
    sample({
      code: "BB-N2KC",
      received: "Mon 9:31 pm",
      stop: "tallow",
      name: "Rosa M.",
      contact: "(860) 555-0129",
      note: "Quilting shears. Please don’t test them on paper.",
      lines: [
        { id: "shears", qty: 2 },
        { id: "scissors", qty: 1 },
      ],
      status: "new",
    }),
    sample({
      code: "BB-D8RW",
      received: "Mon 7:12 pm",
      stop: "bramble",
      name: "Ellis K.",
      contact: "(860) 555-0176",
      note: "",
      lines: [
        { id: "pruners", qty: 3 },
        { id: "loppers", qty: 1 },
      ],
      status: "replied",
    }),
    sample({
      code: "BB-3VPA",
      received: "Mon 5:40 pm",
      stop: "green",
      name: "Hannah B.",
      contact: "hannah.b@mail.example",
      note: "I snapped the tip off my chef’s knife. Can it be saved?",
      lines: [
        { id: "chef", qty: 1 },
        { id: "repair", qty: 1 },
      ],
      status: "replied",
    }),
    sample({
      code: "BB-JF6L",
      received: "Mon 2:03 pm",
      stop: "larch",
      name: "Marco T.",
      contact: "(860) 555-0118",
      note: "For the kitchen at the diner on Larch. I can walk them over at 11.",
      lines: [
        { id: "chef", qty: 4 },
        { id: "paring", qty: 2 },
        { id: "cleaver", qty: 1 },
      ],
      status: "replied",
    }),
    sample({
      code: "BB-6YEG",
      received: "Mon 11:20 am",
      stop: "bramble",
      name: "Ines R.",
      contact: "(860) 555-0150",
      note: "",
      lines: [
        { id: "hatchet", qty: 1 },
        { id: "pruners", qty: 1 },
      ],
      status: "replied",
    }),
    sample({
      code: "BB-W9SH",
      received: "Sun 8:55 pm",
      stop: "tallow",
      name: "Gus P.",
      contact: "gus.p@mail.example",
      note: "Bench chisels. The half-inch has a chip in it.",
      lines: [
        { id: "chisel", qty: 4 },
        { id: "plane", qty: 2 },
        { id: "repair", qty: 1 },
      ],
      status: "replied",
    }),
    sample({
      code: "BB-PK3D",
      received: "Sun 4:17 pm",
      stop: "green",
      name: "Lena F.",
      contact: "(860) 555-0137",
      note: "",
      lines: [
        { id: "scissors", qty: 2 },
        { id: "chef", qty: 1 },
      ],
      status: "done",
    }),
    sample({
      code: "BB-B5TN",
      received: "Sun 10:02 am",
      stop: "heron",
      name: "Owen C.",
      contact: "(860) 555-0184",
      note: "I’ll pick them up on my way out of the market.",
      lines: [
        { id: "chef", qty: 2 },
        { id: "bread", qty: 1 },
        { id: "paring", qty: 2 },
      ],
      status: "done",
    }),
    sample({
      code: "BB-XR8C",
      received: "Sat 6:30 pm",
      stop: "green",
      name: "Mae L.",
      contact: "mae.l@mail.example",
      note: "",
      lines: [{ id: "paring", qty: 3 }],
      status: "done",
    }),
  ],
};
