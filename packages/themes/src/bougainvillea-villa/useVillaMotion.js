"use client";
import { useEffect, useState } from "react";
import { useMotionValue } from "framer-motion";
import { getMotionConfig } from "@repo/ui/animations";

/** All observers belong to the isolated invitation document, including Studio. */
export function useVillaMotion(root, enabled, paused) {
  const progress = useMotionValue(0);
  const pointer = useMotionValue(0);
  const [reduced, setReduced] = useState(true);
  const [visible, setVisible] = useState(true);
  const [timing, setTiming] = useState({ enter: { duration: 0 } });
  useEffect(() => {
    const node = root.current;
    const doc = node.ownerDocument;
    const view = doc.defaultView;
    const media = view.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = true;
    let frame;
    const preferences = () => {
      setReduced(media.matches);
      setTiming(getMotionConfig(node));
    };
    const visibility = () => setVisible(inView && !doc.hidden);
    const observer = new view.IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      visibility();
    });
    observer.observe(node);
    const measure = () => {
      frame = null;
      if (!enabled || paused || media.matches || doc.hidden) return;
      const rect = node.getBoundingClientRect();
      progress.set(
        Math.max(
          0,
          Math.min(1, -rect.top / Math.max(1, rect.height - view.innerHeight)),
        ),
      );
    };
    const scroll = () => {
      if (frame == null) frame = view.requestAnimationFrame(measure);
    };
    const move = (event) => {
      if (!enabled || paused || media.matches || doc.hidden || !event.isPrimary)
        return;
      // Touch/pen add the same subtle depth as a mouse without capturing the
      // pointer or cancelling the browser's native vertical scrolling.
      pointer.set(
        Math.max(-0.5, Math.min(0.5, event.clientX / view.innerWidth - 0.5)),
      );
    };
    const release = (event) => {
      if (event.pointerType !== "mouse" && enabled && !paused && !media.matches)
        pointer.set(0);
    };
    const resizeObserver = view.ResizeObserver
      ? new view.ResizeObserver(scroll)
      : null;
    resizeObserver?.observe(node);
    preferences();
    measure();
    visibility();
    media.addEventListener("change", preferences);
    doc.addEventListener("visibilitychange", visibility);
    view.addEventListener("scroll", scroll, { passive: true });
    doc.addEventListener("scroll", scroll, { passive: true, capture: true });
    view.addEventListener("resize", scroll);
    view.visualViewport?.addEventListener("resize", scroll);
    view.visualViewport?.addEventListener("scroll", scroll, { passive: true });
    node.addEventListener("pointerdown", move, { passive: true });
    node.addEventListener("pointermove", move, { passive: true });
    node.addEventListener("pointerup", release, { passive: true });
    node.addEventListener("pointercancel", release, { passive: true });
    node.addEventListener("touchmove", scroll, { passive: true });
    return () => {
      observer.disconnect();
      resizeObserver?.disconnect();
      media.removeEventListener("change", preferences);
      doc.removeEventListener("visibilitychange", visibility);
      view.removeEventListener("scroll", scroll);
      doc.removeEventListener("scroll", scroll, true);
      view.removeEventListener("resize", scroll);
      view.visualViewport?.removeEventListener("resize", scroll);
      view.visualViewport?.removeEventListener("scroll", scroll);
      node.removeEventListener("pointerdown", move);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", release);
      node.removeEventListener("pointercancel", release);
      node.removeEventListener("touchmove", scroll);
      if (frame != null) view.cancelAnimationFrame(frame);
    };
  }, [root, pointer, progress, enabled, paused]);
  return {
    progress,
    pointer,
    reduced,
    visible,
    active: enabled && !paused && !reduced,
    timing,
  };
}
