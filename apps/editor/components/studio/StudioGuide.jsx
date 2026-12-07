"use client";
import { ArrowLeft, ArrowRight, BookOpen, X } from "lucide-react";
import { Button, Modal } from "@repo/ui/components";
import { studioContent as copy } from "@repo/content";
import { IconButton } from "./IconButton.jsx";
import { DraftPrivacyNotice } from "./DraftPrivacyNotice.jsx";

export function StudioGuideWelcome({ open, onClose, onStart }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={copy.privacy.title}
      closeLabel={copy.guide.skip}
      className="studio-guide-welcome"
    >
      <p>{copy.guide.description}</p>
      <DraftPrivacyNotice />
      <ol>
        {copy.guide.steps.map((step) => (
          <li key={step.tool}>{step.title}</li>
        ))}
      </ol>
      <div className="studio-guide-actions">
        <Button variant="outline" onClick={onClose}>
          {copy.guide.skip}
        </Button>
        <Button tone="yellow" onClick={onStart} icon={<BookOpen size={16} />}>
          {copy.guide.start}
        </Button>
      </div>
    </Modal>
  );
}

/** A non-blocking coach card keeps the actual controls usable during the tour. */
export function StudioGuideCard({ step, onNext, onBack, onClose }) {
  const current = copy.guide.steps[step];
  if (!current) return null;
  return (
    <section className="studio-guide-card" aria-label={copy.guide.title}>
      <div className="studio-guide-progress">
        <span>
          {copy.guide.step} {step + 1} {copy.guide.of} {copy.guide.steps.length}
        </span>
        <IconButton label={copy.guide.end} onClick={onClose}>
          <X size={15} />
        </IconButton>
      </div>
      <h3>{current.title}</h3>
      <p>{current.description}</p>
      <div className="studio-guide-actions">
        <Button
          variant="ghost"
          disabled={step === 0}
          onClick={onBack}
          icon={<ArrowLeft size={15} />}
        >
          {copy.guide.back}
        </Button>
        <Button variant="outline" onClick={onNext}>
          {step === copy.guide.steps.length - 1
            ? copy.guide.finish
            : copy.guide.next}
          <ArrowRight size={15} aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
}
