import { homeConfig } from "@repo/config";

/** Decorative footage: never loops; the browser retains the last decoded frame. */
export function PeacockVideo({ videoRef }) {
  return (
    <video ref={videoRef} className="cinema-video" src={homeConfig.video.src}
      poster={homeConfig.video.poster || undefined} muted playsInline preload="auto"
      crossOrigin="anonymous" aria-hidden="true" tabIndex={-1} />
  );
}
