"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { AnimatedSwap } from "./AnimatedSwap.jsx";
import { TextReveal } from "./TextReveal.jsx";
import { useMotionSettings } from "./MotionProvider.jsx";
import "./rotating-text.css";

/** Vertically rotate phrases, with a stable footprint and a user-controlled pause. */
export function RotatingText({
  phrases,
  pauseLabel,
  playLabel,
  variant = "inline",
  paused: controlledPaused,
  onPausedChange,
  showControl = true,
}) {
  const [index, setIndex] = useState(0);
  const [internalPaused, setInternalPaused] = useState(false);
  const paused = controlledPaused ?? internalPaused;
  const { reducedMotion, phraseHold } = useMotionSettings();
  const canAnimate = !reducedMotion && phrases.length > 1;
  useEffect(() => {
    if (!canAnimate || paused || !phraseHold) return;
    const timer = window.setInterval(() => {
      if (!document.hidden)
        setIndex((current) => (current + 1) % phrases.length);
    }, phraseHold * 1000);
    return () => window.clearInterval(timer);
  }, [canAnimate, paused, phraseHold, phrases.length]);
  const visibleIndex = reducedMotion ? 0 : index;
  const Icon = paused ? Play : Pause;
  return (
    <span
      className={`momentia-rotating-text ${variant === "headline" ? "rotating-text-headline" : ""}`}
      role="group"
      aria-label={phrases[0]}
    >
      <span className="rotating-text-viewport" aria-hidden="true">
        {phrases.map((phrase) => (
          <span className="rotating-text-measure" key={phrase}>
            {phrase}
          </span>
        ))}
        <AnimatedSwap
          as="span"
          swapKey={visibleIndex}
          className="rotating-text-current"
        >
          {variant === "headline" ? (
            <TextReveal>{phrases[visibleIndex]}</TextReveal>
          ) : (
            phrases[visibleIndex]
          )}
        </AnimatedSwap>
      </span>
      {showControl && (
        <button
          type="button"
          className="rotating-text-control"
          data-static={!canAnimate}
          disabled={!canAnimate}
          aria-label={paused ? playLabel : pauseLabel}
          title={paused ? playLabel : pauseLabel}
          onClick={() => {
            if (onPausedChange) onPausedChange(!paused);
            else setInternalPaused(!paused);
          }}
        >
          <Icon size={13} aria-hidden="true" />
        </button>
      )}
    </span>
  );
}
