"use client";

import { useEffect, useRef, useState } from "react";
import { Music2, Pause } from "lucide-react";

export function MusicControl({ copy }) {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    const document = element.ownerDocument;
    element.volume = Math.max(0, Math.min(1, Number(copy.volume) || 0));
    const pauseWhenHidden = () => {
      if (document.hidden) element.pause();
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      document.removeEventListener("visibilitychange", pauseWhenHidden);
      element.pause();
    };
  }, [copy.volume]);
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
    <div className="ev-music-wrap">
      <audio
        ref={audio}
        src={copy.src}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setFailed(true);
        }}
      />
      <button
        type="button"
        className="ev-music-control"
        onClick={toggle}
        aria-label={playing ? copy.pauseLabel : copy.playLabel}
        aria-pressed={playing}
        title={copy.title}
      >
        {playing ? (
          <Pause size={16} aria-hidden="true" />
        ) : (
          <Music2 size={16} aria-hidden="true" />
        )}
        <span>{copy.title}</span>
        <span
          className="ev-music-bars"
          data-playing={playing}
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
          <i />
        </span>
      </button>
      {failed && (
        <p className="ev-music-error" role="status">
          {copy.errorMessage}
        </p>
      )}
    </div>
  );
}
