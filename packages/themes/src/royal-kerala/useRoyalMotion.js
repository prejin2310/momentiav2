"use client";

import { useEffect, useState } from "react";
import { getMotionConfig } from "@repo/ui/animations";

/** Owns iframe-local observers and animation frames. Readable before enhancement. */
export function useRoyalMotion(root, motion, paused, pageKey) {
  const [timing, setTiming] = useState({
    reducedMotion: true,
    enter: { duration: 0 },
  });
  useEffect(() => {
    const view = root.current.ownerDocument.defaultView;
    const media = view.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const values = getMotionConfig(root.current);
      setTiming({
        ...values,
        reducedMotion: values.reducedMotion || media.matches,
      });
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [root]);
  const active = motion.enabled && !timing.reducedMotion && !paused;

  useEffect(() => {
    const element = root.current;
    const view = element.ownerDocument.defaultView;
    const targets = [...element.querySelectorAll("[data-reveal]")];
    if (!active || !motion.textReveals || !view.IntersectionObserver) return;
    const observer = new view.IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) {
            target.dataset.visible = "true";
            observer.unobserve(target);
          }
        });
      },
      { threshold: 0.06 },
    );
    targets.forEach((target) => {
      if (target.dataset.visible === "true") return;
      target.dataset.visible = "false";
      observer.observe(target);
    });
    return () => {
      observer.disconnect();
      targets.forEach((target) => {
        target.dataset.visible = "true";
      });
    };
  }, [root, active, motion.textReveals, pageKey]);

  useEffect(() => {
    if (!active || !motion.parallax) return;
    const element = root.current;
    const view = element.ownerDocument.defaultView;
    const layers = [...element.querySelectorAll("[data-parallax]")];
    let frame = null;
    const update = () => {
      frame = null;
      layers.forEach((layer) => {
        const rect = layer.getBoundingClientRect();
        const distance = Math.max(
          -12,
          Math.min(
            12,
            (view.innerHeight / 2 - rect.top - rect.height / 2) * 0.025,
          ),
        );
        layer.style.setProperty("--rk-parallax", `${distance}px`);
      });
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
      layers.forEach((layer) => layer.style.removeProperty("--rk-parallax"));
    };
  }, [root, active, motion.parallax, pageKey]);
  return { ...timing, active };
}
