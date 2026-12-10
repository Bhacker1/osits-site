import { OwnerShell } from "../../_kit/owner";
import { Glyph } from "../_ui/art";

const NAV = [
  { href: "/owner", label: "Today" },
  { href: "/owner/orders", label: "Orders" },
  { href: "/owner/stock", label: "Stock" },
  { href: "/owner/shares", label: "Shares" },
];

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <OwnerShell nav={NAV} glyph={<Glyph />}>
      {children}
    </OwnerShell>
  );
}
