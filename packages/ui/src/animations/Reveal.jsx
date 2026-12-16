"use client";

import { motion, useAnimationControls } from "framer-motion";
import { useMotionSettings } from "./MotionProvider.jsx";

/** One entrance on viewport entry; content stays visible before hydration.
 * @param {{children: import('react').ReactNode, className?: string, amount?: number, distance?: number, fade?: boolean, delay?: number}} props
 */
export function Reveal({ children, className = "", amount = 0.15, distance = 12, fade = false, delay = 0 }) {
  const controls = useAnimationControls();
  const { reducedMotion, enter } = useMotionSettings();
  return (
    <motion.div
      className={className}
      initial={false}
      animate={controls}
      viewport={{ once: true, amount }}
      onViewportEnter={() => {
        if (!reducedMotion) controls.start({ y: [distance, 0], ...(fade ? { opacity: [0, 1] } : {}), transition: { ...enter, delay } });
      }}
    >
      {children}
    </motion.div>
  );
}
