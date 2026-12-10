import { OwnerShell } from "../../_kit/owner";
import type { OwnerNavItem } from "../../_kit/types";
import { Mark } from "../_ui/art";

const NAV: OwnerNavItem[] = [
  { href: "/owner", label: "Front desk" },
  { href: "/owner/classes", label: "Classes" },
  { href: "/owner/wall", label: "Wall" },
  { href: "/owner/report", label: "Report" },
];

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <OwnerShell nav={NAV} glyph={<Mark size={20} />}>
      {children}
    </OwnerShell>
  );
}
