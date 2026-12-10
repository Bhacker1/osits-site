import { OwnerShell } from "../../_kit/owner";
import { OwnerGlyph } from "../_ui/glyphs";

const NAV = [
  { href: "/owner", label: "Requests" },
  { href: "/owner/site", label: "Your site" },
];

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <OwnerShell nav={NAV} glyph={<OwnerGlyph />}>
      {children}
    </OwnerShell>
  );
}
