import { cx } from "@/components/ui";
import styles from "./work.module.css";

type Node = { readonly label: string; readonly children?: readonly string[] };

const childrenOf = (node: Node | { readonly label: string }): readonly string[] =>
  "children" in node && node.children ? node.children : [];

/**
 * A real site map as nested lists with light connector lines (zero JS), on
 * a panel. The nesting is the meaning; the lines are decoration. Two
 * columns from `sm` up, and a section never splits across them.
 */
export function SiteMapTree({
  nodes,
  caption,
  className,
}: {
  nodes: readonly (Node | { readonly label: string })[];
  caption: string;
  className?: string;
}) {
  return (
    <figure className={cx("panel px-6 py-6 sm:px-8 sm:py-7", className)}>
      <figcaption className="label border-b border-hairline pb-4 text-fg-subtle">{caption}</figcaption>
      <ul role="list" className={cx(styles.tree, "mt-5 gap-x-10 sm:columns-2")}>
        {nodes.map((node) => {
          const kids = childrenOf(node);
          return (
            <li key={node.label}>
              {node.label}
              {kids.length > 0 ? (
                <ul role="list" className={styles.branch}>
                  {kids.map((kid) => (
                    <li key={kid}>{kid}</li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
