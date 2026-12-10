import type { Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { simInfo } from "@/content/demos";
import { SimFrame } from "../_kit/SimFrame";
import { simMetadata } from "../_kit/meta";
import { initial } from "./state";
import "./slack-tide.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--st-display",
});
const sim = simInfo("slack-tide");

export const metadata = simMetadata(
  sim,
  "A bouldering gym in an old boat shed in Port Wren, Connecticut: day passes, classes and walls reset every week.",
);
export const viewport: Viewport = { themeColor: "#f2f0ea", colorScheme: "light" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SimFrame sim={sim} initial={initial} className={`st ${display.variable}`}>
      {children}
    </SimFrame>
  );
}
