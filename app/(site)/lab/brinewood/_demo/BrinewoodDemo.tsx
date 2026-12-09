"use client";

/**
 * Brinewood Boardworks: a working store for a FICTIONAL workshop that builds
 * hollow wooden paddleboards to order (concept demo).
 *
 * Host contract (app/lab/_stage/types.ts): rendered inside the stage's
 * scrolling, size-contained [data-lab-viewport]; one instance only. Layout
 * answers to the frame with container queries; in-demo links scroll the
 * frame, never the host page. onReady({ goTo }) fires after the first frame
 * of the 3D view (or the still, without WebGL).
 *
 * Structure: nav · studio (sticky 3D stage + options, then "How they're
 * made", where the same board comes apart as the frame scrolls) · the
 * boards compared · ordering and care · footer. The cart is a dialog inside
 * the frame; checkout and the confirmation replace the store view, which
 * stays mounted (hidden) so the build and the one WebGL context survive.
 */
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { LabDemoProps } from "../../_stage/types";
import { DEFAULT_BUILD, buildTitle, leadLine, price, usd, type Build } from "./catalog";
import { fontVars } from "./fonts";
import { cartCount, cartReducer, newId, scroller, useReducedMotion, type Order } from "./store";
import { SceneBridge } from "./three/bridge";
import type { PresetId } from "./three/rig";
import { CartDrawer } from "./ui/CartDrawer";
import { Checkout, Confirmation } from "./ui/Checkout";
import { Configurator } from "./ui/Configurator";
import { Care, Compare, Footer, How, Nav, type SectionId } from "./ui/Sections";
import { Stage3D } from "./ui/Stage3D";
import styles from "./demo.module.css";

type View = "store" | "checkout" | "done";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function BrinewoodDemo({ onReady, expanded }: LabDemoProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  const buildTitleRef = useRef<HTMLHeadingElement>(null);
  const howTitleRef = useRef<HTMLHeadingElement>(null);
  const boardsTitleRef = useRef<HTMLHeadingElement>(null);
  const careTitleRef = useRef<HTMLHeadingElement>(null);
  const coTitleRef = useRef<HTMLHeadingElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const cartBtnRef = useRef<HTMLButtonElement>(null);
  const [bridge] = useState(() => new SceneBridge());
  const reduced = useReducedMotion();

  const [build, setBuild] = useState<Build>(DEFAULT_BUILD);
  const [preset, setPreset] = useState<PresetId | null>("hero");
  const [cart, dispatch] = useReducer(cartReducer, []);
  const [cartOpen, setCartOpen] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [view, setView] = useState<View>("store");
  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState("");
  const [howActive, setHowActive] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);

  const viewRef = useRef<View>("store");
  const reducedRef = useRef(reduced);
  const pendingGo = useRef<string | null>(null);
  const storeScroll = useRef(0);
  const opener = useRef<HTMLElement | null>(null);
  const readySent = useRef(false);
  const focusAfterView = useRef<"title" | "cart" | "build" | null>(null);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);
  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  const announce = useCallback((msg: string) => {
    setMessage((m) => (m === msg ? `${msg} ` : msg));
  }, []);

  /* --------------------------------------------------------- navigation */

  const scrollTo = useCallback((target: HTMLElement | null, top0 = false) => {
    const vp = scroller(rootRef.current);
    if (!vp) return;
    let top = 0;
    if (target && !top0) {
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      top = target.getBoundingClientRect().top - vp.getBoundingClientRect().top + vp.scrollTop - margin;
    }
    vp.scrollTo({ top: Math.max(0, top), behavior: reducedRef.current ? "auto" : "smooth" });
  }, []);

  const go = useCallback(
    (id: string) => {
      const root = rootRef.current;
      if (!root) return;
      if (viewRef.current !== "store") {
        pendingGo.current = id;
        setView("store");
        return;
      }
      const section = (s: string) => root.querySelector<HTMLElement>(`[data-bw-section="${s}"]`);
      switch (id as SectionId) {
        case "build":
          scrollTo(null, true);
          buildTitleRef.current?.focus({ preventScroll: true });
          break;
        case "engrave": {
          const el = section("engrave");
          scrollTo(el);
          setPreset("tail");
          el?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
          break;
        }
        case "how":
          scrollTo(section("how"));
          howTitleRef.current?.focus({ preventScroll: true });
          break;
        case "boards":
          scrollTo(section("boards"));
          boardsTitleRef.current?.focus({ preventScroll: true });
          break;
        case "care":
          scrollTo(section("care"));
          careTitleRef.current?.focus({ preventScroll: true });
          break;
        case "checkout":
          scrollTo(null, true);
          addRef.current?.focus({ preventScroll: true });
          break;
        default:
          scrollTo(null, true);
      }
    },
    [scrollTo],
  );

  const ready = useCallback(() => {
    if (readySent.current) return;
    readySent.current = true;
    onReady?.({ goTo: go });
  }, [onReady, go]);

  // Never leave the poster up forever (a stage that can't draw still has a store).
  useEffect(() => {
    const t = window.setTimeout(ready, 9000);
    return () => window.clearTimeout(t);
  }, [ready]);

  /* ---------------------------------------------- the scroll-linked view */

  useEffect(() => {
    if (view !== "store") return;
    const root = rootRef.current;
    const vp = scroller(root);
    if (!root || !vp) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const how = root.querySelector<HTMLElement>('[data-bw-section="how"]');
      const steps = stepsRef.current;
      const stage = stageRef.current;
      if (!how || !steps || !stage || !steps.firstElementChild || !steps.lastElementChild) return;
      const vr = vp.getBoundingClientRect();
      const sr = stage.getBoundingClientRect();
      // Narrow: the stage sits on top and the copy scrolls under it.
      const narrow = sr.width > vr.width * 0.9;
      const top0 = narrow ? Math.max(0, sr.bottom - vr.top) : 0;
      const area = Math.max(1, vr.height - top0);
      const howTop = how.getBoundingClientRect().top - vr.top;
      const w = clamp01((top0 + area * 0.95 - howTop) / (area * 0.6));
      const mid = top0 + area * 0.5;
      const first = steps.firstElementChild.getBoundingClientRect();
      const last = steps.lastElementChild.getBoundingClientRect();
      const start = first.top - vr.top;
      const end = last.top - vr.top + last.height * 0.3;
      const explode = clamp01((mid - start) / Math.max(1, end - start));
      let active = -1;
      if (w > 0.2) {
        [...steps.children].forEach((li, i) => {
          if (li.getBoundingClientRect().top - vr.top <= mid + 1) active = i;
        });
        active = Math.max(0, active);
      }
      bridge.setScroll(w, w > 0 ? explode : 0);
      stage.style.setProperty("--bw-dark", w.toFixed(3));
      setHowActive(w > 0.35);
      setActiveStep(active);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    vp.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(vp);
    onScroll();
    return () => {
      vp.removeEventListener("scroll", onScroll);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [view, bridge]);

  /* ---------------------------------------------------------- the build */

  const total = price(build);
  const firstPrice = useRef(true);
  useEffect(() => {
    if (firstPrice.current) {
      firstPrice.current = false;
      return;
    }
    const t = window.setTimeout(() => announce(`Price now ${usd(total)}. ${leadLine(build)}.`), 900);
    return () => window.clearTimeout(t);
  }, [total, build, announce]);

  const change = useCallback((patch: Partial<Build>) => {
    setBuild((b) => ({ ...b, ...patch }));
    // Show what changed where it can be seen.
    if (patch.fins || patch.finMat) setPreset("profile");
    if (patch.model) setPreset((p) => (p === "tail" ? "hero" : p));
  }, []);

  /* --------------------------------------------------------------- cart */

  const openCart = useCallback(() => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setCartOpen(false);
    setHighlight(null);
    const back = opener.current?.isConnected ? opener.current : cartBtnRef.current;
    requestAnimationFrame(() => back?.focus({ preventScroll: true }));
  }, []);

  async function addToCart() {
    if (adding) return;
    setAdding(true);
    const thumb = await bridge.snapshot(1500);
    if (editingId) {
      dispatch({ type: "replace", id: editingId, build, thumb });
      setHighlight(editingId);
      setEditingId(null);
      announce(`Cart updated: ${buildTitle(build)}, ${usd(price(build))}.`);
    } else {
      const id = newId();
      dispatch({ type: "add", item: { id, build, qty: 1, thumb } });
      setHighlight(id);
      announce(`Added to cart: ${buildTitle(build)}, ${usd(price(build))}.`);
    }
    setAdding(false);
    opener.current = addRef.current;
    setCartOpen(true);
  }

  function editItem(id: string) {
    const item = cart.find((it) => it.id === id);
    if (!item) return;
    setBuild(item.build);
    setEditingId(id);
    setPreset("hero");
    setCartOpen(false);
    announce(`Editing ${buildTitle(item.build)}. Change anything, then update the cart.`);
    requestAnimationFrame(() => {
      scrollTo(null, true);
      buildTitleRef.current?.focus({ preventScroll: true });
    });
  }

  function startCheckout() {
    setCartOpen(false);
    storeScroll.current = scroller(rootRef.current)?.scrollTop ?? 0;
    focusAfterView.current = "title";
    setView("checkout");
  }

  // After a view change: put the frame and focus where they belong.
  useEffect(() => {
    const vp = scroller(rootRef.current);
    const intent = focusAfterView.current;
    focusAfterView.current = null;
    if (view === "store") {
      const pending = pendingGo.current;
      pendingGo.current = null;
      if (pending) {
        requestAnimationFrame(() => go(pending));
        return;
      }
      if (intent === "cart") {
        vp?.scrollTo({ top: storeScroll.current });
        cartBtnRef.current?.focus({ preventScroll: true });
      } else if (intent === "build") {
        vp?.scrollTo({ top: 0 });
        buildTitleRef.current?.focus({ preventScroll: true });
      }
      bridge.invalidate();
      return;
    }
    vp?.scrollTo({ top: 0 });
    if (intent === "title") coTitleRef.current?.focus({ preventScroll: true });
  }, [view, go, bridge]);

  const count = cartCount(cart);

  return (
    <div ref={rootRef} className={`${styles.root} ${fontVars}`} data-expanded={expanded ? "" : undefined}>
      <div className={styles.overlayHost}>
        {cartOpen && view === "store" ? (
          <CartDrawer
            items={cart}
            highlight={highlight}
            onClose={closeCart}
            onQty={(id, qty) => dispatch({ type: "qty", id, qty })}
            onRemove={(id) => {
              const it = cart.find((c) => c.id === id);
              dispatch({ type: "remove", id });
              if (editingId === id) setEditingId(null);
              if (it) announce(`Removed ${buildTitle(it.build)}.`);
            }}
            onEdit={editItem}
            onCheckout={startCheckout}
          />
        ) : null}
      </div>

      <div className={styles.store} hidden={view !== "store"} inert={cartOpen || undefined}>
        <Nav go={go} cartCount={count} onCart={openCart} cartRef={cartBtnRef} />
        <div className={styles.studio}>
          <Stage3D
            build={build}
            preset={preset}
            onPreset={setPreset}
            bridge={bridge}
            reduced={reduced}
            shown={view === "store"}
            howActive={howActive}
            activeStep={activeStep}
            onReady={ready}
            stageRef={stageRef}
          />
          <div className={styles.column}>
            <Configurator
              build={build}
              onChange={change}
              onAdd={addToCart}
              adding={adding}
              editing={editingId !== null}
              onStopEditing={() => {
                setEditingId(null);
                announce("Stopped editing. The cart is unchanged.");
              }}
              onEngraveFocus={() => setPreset("tail")}
              announce={announce}
              titleRef={buildTitleRef}
              addRef={addRef}
            />
            <How build={build} activeStep={activeStep} titleRef={howTitleRef} stepsRef={stepsRef} />
          </div>
        </div>
        <Compare
          titleRef={boardsTitleRef}
          onPick={(model) => {
            change({ model });
            setPreset("hero");
            go("build");
          }}
        />
        <Care titleRef={careTitleRef} />
        <Footer go={go} />
      </div>

      {view === "checkout" ? (
        <Checkout
          items={cart}
          titleRef={coTitleRef}
          onBack={() => {
            focusAfterView.current = "cart";
            setView("store");
          }}
          onPlace={(o) => {
            setOrder(o);
            dispatch({ type: "clear" });
            focusAfterView.current = "title";
            setView("done");
          }}
        />
      ) : null}
      {view === "done" && order ? (
        <Confirmation
          order={order}
          titleRef={coTitleRef}
          onDone={() => {
            setOrder(null);
            setEditingId(null);
            focusAfterView.current = "build";
            setView("store");
          }}
        />
      ) : null}

      <p className={styles.srOnly} role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
