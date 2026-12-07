"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMotionSettings } from "./MotionProvider.jsx";

/** A token-driven transition for user-selected previews, with a static first render. */
export function AnimatedSwap({
  swapKey,
  children,
  className = "",
  as = "div",
}) {
  const { reducedMotion, standard } = useMotionSettings();
  const Element = as === "span" ? motion.span : motion.div;
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Element
        key={swapKey}
        className={className}
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
        transition={standard}
      >
        {children}
      </Element>
    </AnimatePresence>
  );
}
