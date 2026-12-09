import { LifeBuoy, Megaphone, PanelsTopLeft, Zap } from "../ui/icons";

/** Client-safe copy of content/services.ts → ServiceIcon (that file is server only). */
export type ServiceIconName = "site" | "express" | "ads" | "emergency";

const ICONS = { site: PanelsTopLeft, express: Zap, ads: Megaphone, emergency: LifeBuoy } as const;

/**
 * A service's icon in its soft tile. LifeBuoy keeps its fixed meaning
 * (emergency only) and the emergency tile is the one in port red.
 * Plain SVG, so it renders in server and client components alike.
 */
export function ServiceGlyph({ icon, className }: { icon: ServiceIconName; className?: string }) {
  const Icon = ICONS[icon];
  return (
    <span className={className ? `icon-tile ${className}` : "icon-tile"} data-tone={icon === "emergency" ? "stop" : undefined} aria-hidden="true">
      <Icon strokeWidth={1.75} />
    </span>
  );
}
