"use client";
import { Component, lazy, Suspense, useEffect, useState } from "react";
import { motion, useTransform } from "framer-motion";
import { assets } from "../assets.js";
const VillaScene = lazy(() => import("./VillaScene.jsx"));

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Layered CSS architecture remains under the canvas during loading and failure. */
export function VillaBackdrop({ movement, intro, palette, settings }) {
  const [capable, setCapable] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const leftDoor = useTransform(intro, [0, 0.55], [0, -110]);
  const rightDoor = useTransform(intro, [0, 0.55], [0, 110]);
  const sunset = useTransform(movement.progress, [0.65, 1], [0, 0.8]);
  const gardenScale = useTransform(movement.progress, [0, 1], [1, 1.12]);
  const foregroundY = useTransform(movement.progress, [0, 1], [0, -90]);
  useEffect(() => {
    if (movement.reduced) return;
    // Renderer creation is the capability probe; boundary also catches context failure.
    setCapable(true);
  }, [movement.reduced]);
  const render3d =
    capable && !failed && !movement.reduced && settings.motion.enabled;
  return (
    <div className="bv-backdrop" aria-hidden="true">
      <div className="bv-fallback" data-covered={render3d && ready}>
        <motion.img
          className="bv-garden"
          src={assets.garden}
          alt=""
          style={{ scale: settings.motion.parallax ? gardenScale : 1 }}
        />
        <div className="bv-css-wall" />
        <div className="bv-css-doorway">
          <motion.div
            className="bv-css-door bv-css-door-left"
            style={{ rotateY: leftDoor }}
          />
          <motion.div
            className="bv-css-door bv-css-door-right"
            style={{ rotateY: rightDoor }}
          />
        </div>
        <img className="bv-css-arch" src={assets.arch} alt="" />
        {settings.decorations.flowers && (
          <>
            <motion.img
              className="bv-css-flowers bv-css-flowers-left"
              src={assets[palette.branch]}
              alt=""
              style={{ y: settings.motion.parallax ? foregroundY : 0 }}
            />
            <motion.img
              className="bv-css-flowers bv-css-flowers-right"
              src={assets[palette.branch]}
              alt=""
              style={{ y: settings.motion.parallax ? foregroundY : 0 }}
            />
          </>
        )}
        {settings.decorations.lanterns && (
          <>
            <img
              className="bv-css-lantern bv-css-lantern-left"
              src={assets.lantern}
              alt=""
            />
            <img
              className="bv-css-lantern bv-css-lantern-right"
              src={assets.lantern}
              alt=""
            />
          </>
        )}
        <motion.div className="bv-sunset-wash" style={{ opacity: sunset }} />
      </div>
      {render3d && (
        <SceneBoundary onFail={() => setFailed(true)}>
          <Suspense fallback={null}>
            <VillaScene
              movement={movement}
              intro={intro}
              palette={palette}
              settings={settings}
              onReady={() => setReady(true)}
              onFail={() => setFailed(true)}
            />
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}
