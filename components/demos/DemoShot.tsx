import Image, { type StaticImageData } from "next/image";
import { BrowserBar, DashedFrame, cx } from "@/components/ui";

/**
 * A picture of a live demo, in the dashed frame that means "not a client's
 * site" everywhere on this site, under a bar that says what it is.
 */
export function DemoShot({
  image,
  alt,
  sizes,
  label = "Simulation",
  quality = 80,
  className,
}: {
  image: StaticImageData;
  alt: string;
  sizes: string;
  label?: string;
  quality?: 70 | 80;
  className?: string;
}) {
  return (
    <DashedFrame radius="card" className={className} innerClassName="bg-surface-raised">
      <BrowserBar label={label} />
      <Image
        src={image}
        alt={alt}
        sizes={sizes}
        quality={quality}
        className={cx("block aspect-[16/10] w-full object-cover object-top")}
      />
    </DashedFrame>
  );
}
