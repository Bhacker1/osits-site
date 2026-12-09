/**
 * Shared primitives. All Server Components, and nothing in this barrel
 * imports a client module except next/link (via LinkButton), which every page
 * already loads for the header. Keep it that way: a "use client" module
 * re-exported here becomes a client reference on every route that imports
 * anything from "@/components/ui". So these are imported from their files:
 *   Dialog           → "@/components/ui/Dialog"       (client)
 *   ScreenshotFigure → "@/components/ui/Screenshot"   (next/image)
 *   icons            → "@/components/ui/icons"
 *   useHydrated      → "@/components/ui/use-hydrated" (client hook)
 * See components/README.md.
 */
export { cx } from "./cx";
export { Container, type ContainerSize } from "./Container";
export { Section, toneClass, type Tone } from "./Section";
export { Label, Eyebrow, Heading, Lit, Lede, Prose, type HeadingSize } from "./Typography";
export {
  LinkButton,
  Button,
  TextLink,
  buttonClasses,
  isExternal,
  type ButtonVariant,
  type ButtonSize,
} from "./LinkButton";
export { Tag, KindGlyph, type TagKind } from "./Tag";
export { Frame, DashedFrame } from "./Frames";
export { BrowserBar } from "./BrowserBar";
export { BreakableUrl } from "./BreakableUrl";
export { displayUrl, formatCaptured, listNumber } from "./format";
export { PageHeader } from "./PageHeader";
export { CtaBand } from "./CtaBand";
export { ManualSection } from "./ManualSection";
export { AvailabilityLine, BeaconDot } from "./Availability";
export { DirectLine } from "./DirectLine";
export { EmailText } from "./EmailText";
export { JsonLd } from "./JsonLd";
export { Details } from "./Details";
