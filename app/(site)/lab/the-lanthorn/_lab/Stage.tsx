"use client";

import type { ReactNode } from "react";
import { CalendarDays } from "@/components/ui/icons";
import { LabStage, type LabThing } from "../../_stage/LabStage";
import { LazyLanthornDemo, prefetchDemo } from "./lazy-demo";
import { BedDouble, DoorOpen, Sunset } from "./icons";

/** "Things to try": each id is a section the demo's goTo understands. */
const THINGS: LabThing[] = [
  {
    id: "view",
    title: "Walk to the window",
    body: "Scroll inside the frame: the door opens and you cross the room to the view. The light is Old Saybrook’s, right now.",
    Icon: DoorOpen,
  },
  {
    id: "light",
    title: "Change the hour",
    body: "Dawn to night in one tap. The sun moves to where it really is at that hour today.",
    Icon: Sunset,
  },
  {
    id: "rooms",
    title: "Choose a room",
    body: "Four kinds of room. Pick one and the room changes around you, with its rate and size.",
    Icon: BedDouble,
  },
  {
    id: "book",
    title: "Book a stay",
    body: "A two-month availability calendar, by mouse or keyboard, up to a confirmation that books nothing.",
    Icon: CalendarDays,
  },
];

export function Stage({ poster }: { poster: ReactNode }) {
  return (
    <LabStage
      frameId="lanthorn-frame"
      name="The Lanthorn"
      srKind="a website for a fictional inn"
      domain="the-lanthorn.example"
      hint="Scroll inside the frame. The light is live."
      poster={poster}
      Demo={LazyLanthornDemo}
      prefetch={prefetchDemo}
      things={THINGS}
      background="#16130f"
    />
  );
}
