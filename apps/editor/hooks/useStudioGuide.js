"use client";
import { useState, useSyncExternalStore } from "react";
import { studioConfig } from "@repo/config";

function subscribe(listener) {
  const changed = (event) => {
    if (event.key === studioConfig.guideStorageKey || event.key === null)
      listener();
  };
  window.addEventListener("storage", changed);
  return () => window.removeEventListener("storage", changed);
}
function readSeen() {
  try {
    return localStorage.getItem(studioConfig.guideStorageKey) === "seen";
  } catch {
    return false;
  }
}
const serverSeen = () => true;

/** Optional first-visit guidance; only the seen preference is persisted. */
export function useStudioGuide(ready) {
  const seen = useSyncExternalStore(subscribe, readSeen, serverSeen);
  const [welcomeOverride, setWelcomeOverride] = useState(null);
  const [step, setStep] = useState(null);
  function dismiss() {
    setWelcomeOverride(false);
    try {
      localStorage.setItem(studioConfig.guideStorageKey, "seen");
    } catch {
      /* Editing does not depend on preference storage. */
    }
  }
  return {
    welcomeOpen: ready && (welcomeOverride ?? !seen),
    step,
    setStep,
    dismiss,
    replay() {
      setStep(null);
      setWelcomeOverride(true);
    },
    finish() {
      setStep(null);
      dismiss();
    },
  };
}
