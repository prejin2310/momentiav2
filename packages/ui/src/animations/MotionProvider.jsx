"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { getMotionConfig } from "./motion.js";

const MotionContext = createContext({
  standard: { duration: 0 },
  enter: { duration: 0 },
  reducedMotion: true,
});

/** Shared transitions resolve from the application's CSS tokens after mount. */
export function MotionProvider({ children }) {
  const [settings, setSettings] = useState({
    standard: { duration: 0 },
    enter: { duration: 0 },
    reducedMotion: true,
  });
  useEffect(() => {
    const scope = document.querySelector(".momentia-ui");
    if (!scope) return;
    const update = () => setSettings(getMotionConfig(scope));
    update();
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return (
    <MotionContext.Provider value={settings}>
      <MotionConfig reducedMotion="user" transition={settings.standard}>
        {children}
      </MotionConfig>
    </MotionContext.Provider>
  );
}

export function useMotionSettings() {
  return useContext(MotionContext);
}
