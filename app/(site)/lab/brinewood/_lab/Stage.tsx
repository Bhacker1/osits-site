"use client";

import type { ReactNode } from "react";
import { LabStage, type LabThing } from "../../_stage/LabStage";
import { Layers, PenLine, Rotate3d, ShoppingBag } from "../_demo/icons";
import { LazyBrinewoodDemo, prefetchDemo } from "./lazy-demo";

// The demo's page colour (tokens.ts → C.paper), so nothing flashes while it loads.
const BACKGROUND = "#F3EFE8";

const THINGS: LabThing[] = [
  {
    id: "build",
    title: "Build a board",
    body: "Change the model, wood, rails, pad and fins. The board reshapes in 3D and the price follows.",
    Icon: Rotate3d,
  },
  {
    id: "engrave",
    title: "Engrave it",
    body: "Type up to 16 characters and watch them burn into the deck near the tail.",
    Icon: PenLine,
  },
  {
    id: "how",
    title: "Take it apart",
    body: "Scroll through How they’re made and the board separates into its layers.",
    Icon: Layers,
  },
  {
    id: "checkout",
    title: "Check out",
    body: "Add a board or two and go through a three-step demo checkout. Nothing is charged.",
    Icon: ShoppingBag,
  },
];

export function Stage({ poster }: { poster: ReactNode }) {
  return (
    <LabStage
      frameId="brinewood-frame"
      name="Brinewood Boardworks"
      srKind="a store for a fictional paddleboard workshop"
      domain="brinewood.example"
      hint="Drag the board, change anything, scroll inside the frame."
      poster={poster}
      Demo={LazyBrinewoodDemo}
      prefetch={prefetchDemo}
      things={THINGS}
      background={BACKGROUND}
    />
  );
}
