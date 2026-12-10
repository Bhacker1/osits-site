import type { Viewport } from "next";
import { Barlow_Condensed } from "next/font/google";
import { simInfo } from "@/content/demos";
import { SimFrame } from "../_kit/SimFrame";
import { simMetadata } from "../_kit/meta";
import { SITE_DESCRIPTION } from "./_ui/data";
import { initial } from "./state";
import "./burr-and-bevel.css";

const display = Barlow_Condensed({
  weight: ["600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--bb-display",
});
const sim = simInfo("burr-and-bevel");

export const metadata = simMetadata(sim, SITE_DESCRIPTION);
export const viewport: Viewport = { themeColor: "#efece6", colorScheme: "light" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SimFrame sim={sim} initial={initial} className={`bb ${display.variable}`}>
      {children}
    </SimFrame>
  );
}
