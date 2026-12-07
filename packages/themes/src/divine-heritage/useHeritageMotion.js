"use client";
import { useEffect, useState } from "react";
import { useMotionValue } from "framer-motion";
import { getMotionConfig } from "@repo/ui/animations";

/** Subscribe to the invitation iframe, never the host page scroll. */
export function useHeritageMotion(root, enabled, paused) {
  const [timing, setTiming] = useState({
    reducedMotion: true,
    enter: { duration: 0 },
  });
  useEffect(() => {
    const view = root.current.ownerDocument.defaultView;
    const media = view.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setTiming({
        ...getMotionConfig(root.current),
        reducedMotion: media.matches,
      });
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [root]);
  return { ...timing, active: enabled && !paused && !timing.reducedMotion };
}
export function useSceneProgress(ref, enabled, reset = false) {
  const progress = useMotionValue(0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const view = node.ownerDocument.defaultView;
    if (!enabled) {
      if (reset) progress.set(0);
      return;
    }
    let frame = null;
    const update = () => {
      frame = null;
      const rect = node.getBoundingClientRect();
      progress.set(
        Math.max(
          0,
          Math.min(1, -rect.top / Math.max(1, rect.height - view.innerHeight)),
        ),
      );
    };
    const schedule = () => {
      if (frame === null) frame = view.requestAnimationFrame(update);
    };
    view.addEventListener("scroll", schedule, { passive: true });
    view.addEventListener("resize", schedule);
    update();
    return () => {
      view.removeEventListener("scroll", schedule);
      view.removeEventListener("resize", schedule);
      if (frame !== null) view.cancelAnimationFrame(frame);
    };
  }, [ref, enabled, progress, reset]);
  return progress;
}
