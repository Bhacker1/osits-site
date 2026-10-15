import type { SVGProps } from "react";
import type { LucideIcon } from "@/components/ui/icons";

/**
 * Three Lucide icons the shared set doesn't have (door-open, sunset,
 * bed-double), drawn the same way as components/ui/icons.tsx: plain SVG,
 * decorative unless given an aria-* prop. Path data: Lucide v1.8.0, ISC
 * License, Copyright (c) 2026 Lucide Icons and Contributors.
 */
type Props = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number | string; strokeWidth?: number | string };

function make(name: string, paths: string[]): LucideIcon {
  const Icon = ({ size = 24, strokeWidth = 2, className, ...rest }: Props) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["lucide", `lucide-${name}`, className].filter(Boolean).join(" ")}
      aria-hidden={Object.keys(rest).some((k) => k.startsWith("aria-")) ? undefined : true}
      {...rest}
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
  Icon.displayName = name;
  return Icon as LucideIcon;
}

export const DoorOpen = make("door-open", [
  "M11 20H2",
  "M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z",
  "M11 4H8a2 2 0 0 0-2 2v14",
  "M14 12h.01",
  "M22 20h-3",
]);

export const Sunset = make("sunset", [
  "M12 10V2",
  "m4.93 10.93 1.41 1.41",
  "M2 18h2",
  "M20 18h2",
  "m19.07 10.93-1.41 1.41",
  "M22 22H2",
  "m16 6-4 4-4-4",
  "M16 18a4 4 0 0 0-8 0",
]);

export const BedDouble = make("bed-double", [
  "M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8",
  "M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4",
  "M12 4v6",
  "M2 18h20",
]);
