"use client";

import { ArrowUpRight, Check } from "lucide-react";
import { TapePhoto } from "./TapePhoto.jsx";
import { PaperSticker } from "./PaperSticker.jsx";
import "./occasion-card.css";

/** A selectable occasion print. Pass a photograph as children and handle filtering in the app. */
export function OccasionCard({
  label,
  href,
  tone = "yellow",
  number,
  selected = false,
  onClick,
  children,
}) {
  const Icon = selected ? Check : ArrowUpRight;
  return (
    <a
      className="momentia-occasion-card"
      href={href}
      onClick={onClick}
      data-selected={selected}
      aria-current={selected ? "true" : undefined}
    >
      <TapePhoto tone={tone} className="occasion-print" showTape={false}>
        <span className="occasion-print-number" aria-hidden="true">
          {number}
        </span>
        <div className="momentia-occasion-photo">{children}</div>
        <div className="occasion-print-label">
          <PaperSticker tone={tone} torn>
            <span>{label}</span>
            <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
          </PaperSticker>
        </div>
      </TapePhoto>
    </a>
  );
}
