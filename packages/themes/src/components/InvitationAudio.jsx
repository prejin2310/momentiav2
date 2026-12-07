"use client";

import { useEffect, useRef, useState } from "react";

/** Optional, user-started invitation soundtrack. No autoplay or vendor dependency. */
export function InvitationAudio({ copy, className = "" }) {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    const document = element.ownerDocument;
    element.volume = Math.max(0, Math.min(1, Number(copy.volume) || 0));
    const hide = () => {
      if (document.hidden) element.pause();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      element.pause();
    };
  }, [copy.src, copy.volume]);
  if (!copy.src) return null;
  async function toggle() {
    if (!audio.current.paused) {
      audio.current.pause();
      return;
    }
    try {
      await audio.current.play();
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return (
    <div className={`invitation-audio ${className}`}>
      <audio
        ref={audio}
        src={copy.src}
        preload="none"
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setFailed(true);
        }}
      />
      <button
        type="button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? copy.pauseLabel : copy.playLabel}
      >
        <span aria-hidden="true">{playing ? "Ⅱ" : "♫"}</span>
        <span>{copy.title}</span>
      </button>
      {failed && <p role="status">{copy.errorMessage}</p>}
    </div>
  );
}
