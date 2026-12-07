"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useMotionSettings } from "./MotionProvider.jsx";

function Word({ children, progress, start, end, reducedMotion }) {
  const opacity = useTransform(progress, [start, end], [0.7, 1]);
  return (
    <motion.span style={{ opacity: reducedMotion ? 1 : opacity }}>
      {children}{" "}
    </motion.span>
  );
}

/** A readable editorial emphasis, with no text movement or pinned scrolling. */
export function WordHighlight({ children, className = "" }) {
  const target = useRef(null);
  const { reducedMotion } = useMotionSettings();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "center center"],
  });
  const words = children.split(" ");
  return (
    <span ref={target} className={className}>
      {words.map((word, index) => (
        <Word
          key={`${word}-${index}`}
          progress={scrollYProgress}
          start={index / words.length}
          end={(index + 1) / words.length}
          reducedMotion={reducedMotion}
        >
          {word}
        </Word>
      ))}
    </span>
  );
}
