import { SiteFooter } from "../_ui/SiteFooter";
import { SiteHeader } from "../_ui/SiteHeader";

export default function FrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sim-front st-front">
      <a href="#main" className="st-skip">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="st-main">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
