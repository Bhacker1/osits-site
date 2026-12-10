import type { Viewport } from "next";
import { Young_Serif } from "next/font/google";
import { simInfo } from "@/content/demos";
import { SimFrame } from "../_kit/SimFrame";
import { simMetadata } from "../_kit/meta";
import { initial } from "./state";
import "./salt-hay.css";

const display = Young_Serif({ weight: "400", subsets: ["latin"], display: "swap", variable: "--sh-display" });
const sim = simInfo("salt-hay");

export const metadata = simMetadata(
  sim,
  "A family oyster farm on the Port Wren flats: order by 8 pm, collect at the dock after the next morning's low tide.",
);
export const viewport: Viewport = { themeColor: "#f3efe6", colorScheme: "light" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SimFrame sim={sim} initial={initial} className={`sh ${display.variable}`}>
      {children}
    </SimFrame>
  );
}
