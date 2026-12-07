"use client";

import { motion, useAnimationControls } from "framer-motion";
import { useMotionSettings } from "./MotionProvider.jsx";

/** One small entrance on viewport entry; content stays visible before hydration. */
export function Reveal({ children, className = "" }) {
  const controls = useAnimationControls();
  const { reducedMotion, enter } = useMotionSettings();
  return (
    <motion.div
      className={className}
      initial={false}
      animate={controls}
      viewport={{ once: true, amount: 0.15 }}
      onViewportEnter={() => {
        if (!reducedMotion) controls.start({ y: [12, 0], transition: enter });
      }}
    >
      {children}
    </motion.div>
  );
}
