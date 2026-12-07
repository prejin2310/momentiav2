import styles from "./grids.module.css";

/** Decorative layer. Place within a positioned container, before positioned content. */
export function GridLayer({ variant, faded = false, className, style }) {
  return (
    <div
      aria-hidden="true"
      className={[
        styles.grid,
        styles[variant],
        faded && styles.faded,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    />
  );
}
