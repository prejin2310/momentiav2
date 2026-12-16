"use client";

import { Play, Pause, RotateCcw } from "lucide-react";
import { homeContent } from "@repo/content";
import { Button } from "@repo/ui/components";

export function HeroReplayControl({ blocked, playing, paused, disabled, onReplay, onToggle }) {
  const copy = homeContent.cinematic;
  return (
    <div className="cinema-playback">
      {(playing || paused) && <Button variant="ghost" size="sm" onClick={onToggle}>
        {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        {paused ? copy.resume : copy.pause}
      </Button>}
      <Button variant="ghost" size="sm" onClick={onReplay} disabled={disabled}>
        {blocked ? <Play size={14} aria-hidden="true" /> : <RotateCcw size={14} aria-hidden="true" />}
        {blocked ? copy.play : copy.replay}
      </Button>
    </div>
  );
}
