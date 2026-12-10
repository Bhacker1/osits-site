import { Footer } from "../_ui/Footer";
import { Header } from "../_ui/Header";

export default function FrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sim-front bb-site">
      <a className="bb-skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" className="bb-main">
        {children}
      </main>
      <Footer />
    </div>
  );
}
