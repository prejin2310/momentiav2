"use client";

import { GooeyToaster } from "goey-toast";
import { MotionConfig } from "framer-motion";
import { appConfig } from "@repo/config";
import { useTheme } from "../themes/ThemeProvider.jsx";
import { toastMotion } from "../animations/toast-motion.js";
import "goey-toast/styles.css";
import "./toast.css";

/** Mount once inside the root ThemeProvider and application brand scope. */
export function ToastProvider({ children }) {
  const { resolvedTheme } = useTheme();
  return (
    <>
      {children}
      <div className="momentia-toast-region">
        <MotionConfig reducedMotion="user">
          <GooeyToaster
            {...toastMotion}
            theme={resolvedTheme}
            position="bottom-center"
            offset="max(var(--space-4), env(safe-area-inset-bottom))"
            duration={appConfig.notifications.duration}
            visibleToasts={appConfig.notifications.visibleToasts}
            closeButton="top-right"
            closeOnEscape
            swipeToDismiss
            showTimestamp={false}
            showProgress={false}
            sound={false}
          />
        </MotionConfig>
      </div>
    </>
  );
}
