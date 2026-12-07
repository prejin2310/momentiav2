/** Independently swappable, alpha-preserving raster artwork for invitation layers. */
export function RasterDecoration({
  src,
  className = "",
  eager = false,
  style,
  parallax = false,
}) {
  if (!src) return null;
  return (
    <span
      className={`raster-decoration ${className}`}
      style={style}
      aria-hidden="true"
      {...(parallax ? { "data-parallax": true } : {})}
    >
      <img
        src={src}
        alt=""
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
      />
    </span>
  );
}

/** The coloured silhouette is separate from the editable HTML children. */
export function RasterArch({ children, className = "", ...props }) {
  return (
    <div className={`raster-arch ${className}`} {...props}>
      <div className="raster-arch-edge" aria-hidden="true" />
      <div className="raster-arch-colour" aria-hidden="true" />
      <div className="raster-arch-content">{children}</div>
    </div>
  );
}
