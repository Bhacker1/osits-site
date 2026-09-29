import { serviceArea, site } from "@/content/site";
import { Label, toneClass } from "@/components/ui";

/**
 * Daybreak (concept-A §5.3): where the studio is. Text only since 2026-09-29.
 * It was designed around a shoreline photo (Lynde Point Light) whose license
 * the owner couldn't confirm, and which shows two recognizable people, so the
 * photo came off the site. The file is kept, unserved, in withheld/.
 *
 * To bring the photo band back, use a photo you took: the previous version of
 * this component (the .hd-photo / .hd-fade markup and the credit line) is in
 * git history, and the .hd-photo styles are still in home.css.
 */
export function Daybreak() {
  const remote = serviceArea.remote ? ", and remote projects are welcome" : "";
  return (
    <div className={`hd-band hd-band--text ${toneClass("night")}`}>
      <div className="hd-caption-wrap container-site">
        <div className="hd-caption">
          <Label>Where the studio is</Label>
          <p className="hd-line">{`${site.town}, where the Connecticut River meets Long Island Sound.`}</p>
          <p className="mt-3 text-small text-fg">
            I&rsquo;m based in {site.town}. I meet clients in person along {serviceArea.inPerson}
            {remote}.
          </p>
        </div>
      </div>
    </div>
  );
}
