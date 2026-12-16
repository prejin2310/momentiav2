"use client";

import { useEffect, useRef, useState } from "react";
import { homeConfig } from "@repo/config";

/** Media events drive threshold changes only; no frame-by-frame React renders. */
export function usePeacockIntro() {
  const rootRef = useRef(null);
  const videoRef = useRef(null);
  const actions = useRef({});
  const [status, setStatus] = useState({ blocked: false, playing: false, paused: false, reduced: false });

  useEffect(() => {
    const root = rootRef.current;
    const video = videoRef.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const { REVEAL_AT, FAN_OPEN, FALLBACK_TIMEOUT } = homeConfig.video;
    let timer;
    let disposed = false;
    let generation = 0;
    let reduced = preference.matches;
    let resumeOnVisible = false;
    let sampled = false;
    let failed = false;
    const update = (value) => { if (!disposed) setStatus((previous) => ({ ...previous, ...value })); };
    const reveal = () => { root.dataset.revealed = "true"; };
    const clearFallback = () => window.clearTimeout(timer);
    const fallback = () => {
      root.dataset.fallback = "true";
      reveal();
      root.dataset.fan = "true";
      clearFallback();
    };
    const armFallback = () => {
      clearFallback();
      timer = window.setTimeout(fallback, FALLBACK_TIMEOUT);
    };
    const sample = () => {
      if (sampled || !video.videoWidth || !video.videoHeight) return;
      sampled = true;
      try {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) return;
        context.drawImage(video, video.videoWidth * .94, video.videoHeight * .12,
          video.videoWidth * .04, video.videoHeight * .04, 0, 0, 1, 1);
        const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
        root.style.setProperty("--hero-bg", `rgb(${r} ${g} ${b})`);
        root.style.setProperty("--hero-ghost", `rgb(${Math.round(r * .8)} ${Math.round(g * .8)} ${Math.round(b * .8)})`);
      } catch { /* Canvas/CORS failures retain the scoped fallback palette. */ }
    };
    const finalFrame = () => {
      if (reduced && Number.isFinite(video.duration) && video.duration > 0) {
        try { video.currentTime = Math.max(0, video.duration - .08); } catch { /* Keep the available frame. */ }
      }
    };
    const progress = () => {
      if (video.currentTime >= REVEAL_AT) { reveal(); clearFallback(); }
      if (video.currentTime >= FAN_OPEN) root.dataset.fan = "true";
    };
    const play = async () => {
      if (reduced || disposed || document.hidden) return;
      const attempt = ++generation;
      video.muted = true;
      try {
        await video.play();
        if (disposed || attempt !== generation) return;
        update({ blocked: false, paused: false });
      } catch {
        if (disposed || attempt !== generation) return;
        fallback();
        update({ blocked: true, playing: false, paused: false });
      }
    };
    const playing = () => {
      if (reduced) { video.pause(); return; }
      root.dataset.started = "true";
      update({ playing: true, paused: false, blocked: false });
      progress();
    };
    const pause = () => update({ playing: false, paused: !video.ended && !reduced && !failed });
    const ended = () => { fallback(); update({ playing: false, paused: false }); };
    const error = () => {
      failed = true;
      generation++;
      fallback();
      root.dataset.failed = "true";
      update({ blocked: false, playing: false, paused: false });
    };
    const loaded = () => { sample(); finalFrame(); };
    const replay = () => {
      if (reduced) return;
      generation++;
      failed = false;
      resumeOnVisible = false;
      video.pause();
      root.dataset.started = "false";
      root.dataset.revealed = "false";
      root.dataset.fan = "false";
      root.dataset.failed = "false";
      root.dataset.fallback = "false";
      // Commit the reset before playing, so both typography transitions restart.
      void root.offsetWidth;
      try { video.currentTime = 0; } catch { fallback(); }
      armFallback();
      update({ blocked: false, paused: false, playing: false });
      void play();
    };
    const toggle = () => {
      resumeOnVisible = false;
      if (video.paused) { armFallback(); void play(); }
      else { generation++; video.pause(); fallback(); }
    };
    const visibility = () => {
      if (document.hidden) {
        resumeOnVisible = !video.paused && !video.ended;
        generation++;
        video.pause();
      } else if (resumeOnVisible && !reduced) {
        resumeOnVisible = false;
        void play();
      }
    };
    const motionChange = () => {
      reduced = preference.matches;
      video.autoplay = !reduced;
      root.dataset.reduced = String(reduced);
      update({ reduced });
      if (reduced) {
        generation++;
        resumeOnVisible = false;
        video.pause();
        fallback();
        update({ paused: false, playing: false, blocked: false });
        finalFrame();
      }
      // Returning to full motion leaves content visible; replay is deliberate.
    };
    actions.current = { replay, toggle, reveal };
    const events = { loadeddata: loaded, loadedmetadata: finalFrame, timeupdate: progress, playing, pause, ended, error };
    Object.entries(events).forEach(([name, handler]) => video.addEventListener(name, handler));
    document.addEventListener("visibilitychange", visibility);
    preference.addEventListener("change", motionChange);
    root.dataset.reduced = String(reduced);
    video.muted = true;
    video.autoplay = !reduced;
    if (reduced) { motionChange(); }
    else {
      root.dataset.revealed = "false";
      armFallback();
      void play();
    }
    if (video.readyState >= 2) loaded();
    if (video.error) error();
    return () => {
      disposed = true;
      generation++;
      clearFallback();
      Object.entries(events).forEach(([name, handler]) => video.removeEventListener(name, handler));
      document.removeEventListener("visibilitychange", visibility);
      preference.removeEventListener("change", motionChange);
      video.pause();
      actions.current = {};
    };
  }, []);
  return { rootRef, videoRef, status,
    replay: () => actions.current.replay?.(),
    toggle: () => actions.current.toggle?.(),
    reveal: () => actions.current.reveal?.() };
}
