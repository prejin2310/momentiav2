"use client";

import { useEffect, useState } from "react";
import { getMotionConfig } from "@repo/ui/animations";

/** Frame-local motion subscriptions, with original content visible before enhancement. */
export function useLetterMotion(root, motion, paused, opened, pageKey) {
  const [settings, setSettings] = useState({
    reducedMotion: true,
    standard: { duration: 0 },
    enter: { duration: 0 },
  });
  useEffect(() => {
    const view = root.current.ownerDocument.defaultView;
    const media = view.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const values = getMotionConfig(root.current);
      setSettings({
        ...values,
        reducedMotion: values.reducedMotion || !motion.enabled,
      });
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [root, motion.enabled]);

  const active = !settings.reducedMotion && !paused;
  useEffect(() => {
    const element = root.current;
    const view = element.ownerDocument.defaultView;
    const targets = [...element.querySelectorAll("[data-reveal]")];
    if (
      !active ||
      !motion.textReveals ||
      !opened ||
      !view.IntersectionObserver
    ) {
      targets.forEach((target) => target.setAttribute("data-visible", "true"));
      return;
    }
    const observer = new view.IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-visible", "true");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );
    targets.forEach((target) => {
      if (target.getAttribute("data-visible") === "true") return;
      target.setAttribute("data-visible", "false");
      observer.observe(target);
    });
    return () => {
      observer.disconnect();
      targets.forEach((target) => target.setAttribute("data-visible", "true"));
    };
  }, [root, active, opened, motion.textReveals, pageKey]);

  useEffect(() => {
    const element = root.current;
    const view = element.ownerDocument.defaultView;
    const layers = [...element.querySelectorAll("[data-parallax]")];
    if (!active || !motion.parallax) {
      layers.forEach((layer) =>
        layer.style.setProperty("--fb-parallax", "0px"),
      );
      return;
    }
    let frame;
    const update = () => {
      frame = undefined;
      layers.forEach((layer) => {
        const rect = layer.getBoundingClientRect();
        const offset = Math.max(
          -18,
          Math.min(
            18,
            (view.innerHeight / 2 - rect.top - rect.height / 2) * 0.035,
          ),
        );
        layer.style.setProperty("--fb-parallax", `${offset.toFixed(2)}px`);
      });
    };
    const schedule = () => {
      if (!frame) frame = view.requestAnimationFrame(update);
    };
    view.addEventListener("scroll", schedule, { passive: true });
    view.addEventListener("resize", schedule);
    update();
    return () => {
      view.removeEventListener("scroll", schedule);
      view.removeEventListener("resize", schedule);
      if (frame) view.cancelAnimationFrame(frame);
      layers.forEach((layer) =>
        layer.style.setProperty("--fb-parallax", "0px"),
      );
    };
  }, [root, active, opened, motion.parallax, pageKey]);
  return { ...settings, active };
}
