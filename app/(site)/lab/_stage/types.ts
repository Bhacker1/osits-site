/**
 * The contract between a lab page's stage (LabStage) and its demo.
 *
 * The demo renders inside an element with `data-lab-viewport` that scrolls
 * (overflow: auto) and is a size container (container-type: size), so its
 * layout answers to the frame, not the browser window: use container queries
 * and cqh/cqw units, and find the scroller with
 * `root.closest("[data-lab-viewport]")`. In-demo links scroll that element,
 * never the host page.
 *
 * There is only ever ONE instance of a demo on the page: "Full screen"
 * expands the same frame (native Fullscreen API, or a fixed overlay where
 * that isn't available), so a 3D scene keeps one WebGL context and any state
 * (a half-built board, a half-made booking) survives expanding and closing.
 */
export type LabDemoApi = {
  /** Scroll the demo to one of its sections (a "Things to try" id) and move focus there. */
  goTo: (id: string) => void;
};

export type LabDemoProps = {
  /** Call once, after the first meaningful paint, so the stage can drop its poster. */
  onReady?: (api: LabDemoApi) => void;
  /** True while the frame fills the screen. */
  expanded: boolean;
};
