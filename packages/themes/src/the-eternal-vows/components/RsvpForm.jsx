"use client";

import { useEffect, useRef, useState } from "react";
import { Button, TextField, Textarea, Select } from "@repo/ui/components";
import { ArrowUpRight, Check } from "lucide-react";
import { BotanicalDivider } from "../../components/BotanicalArt.jsx";
import {
  InvitationSection,
  InvitationPhoto,
} from "../../components/InvitationSection.jsx";

/** onRsvp is supplied by the host later. Demo mode never persists or sends data. */
export function RsvpForm({ copy, onRsvp, demo = true }) {
  const form = useRef(null);
  const [attendance, setAttendance] = useState(
    copy.attendanceOptions[0]?.value ?? "yes",
  );
  const [errors, setErrors] = useState({});
  const [response, setResponse] = useState(null);
  const [status, setStatus] = useState("idle");
  const previewHeading = useRef(null);
  const isDemo = demo || !onRsvp;
  const accepting = attendance === "yes";
  const maxGuests = Math.max(
    1,
    Math.min(50, Math.floor(Number(copy.maxGuests) || 1)),
  );
  useEffect(() => {
    if (status === "preview" || status === "sent")
      previewHeading.current?.focus();
  }, [status]);

  async function submit(event) {
    event.preventDefault();
    if (status === "sending") return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    data.name = data.name.trim();
    data.email = data.email.trim();
    data.guests = accepting ? Number(data.guests) : 0;
    const nextErrors = {};
    if (!data.name) nextErrors.name = copy.nameError;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
      nextErrors.email = copy.emailError;
    if (
      accepting &&
      (!Number.isInteger(data.guests) ||
        data.guests < 1 ||
        data.guests > maxGuests)
    )
      nextErrors.guests = copy.guestsError;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      form.current.elements.namedItem(Object.keys(nextErrors)[0])?.focus();
      return;
    }
    if (isDemo) {
      setResponse(data);
      setStatus("preview");
      return;
    }
    setStatus("sending");
    try {
      await onRsvp(data);
      setResponse(data);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <InvitationSection id="rsvp" className="ev-rsvp">
      <div className="ev-rsvp-layout">
        <div className="ev-rsvp-aside">
          <p className="ev-eyebrow">{copy.eyebrow}</p>
          <h2>{copy.title}</h2>
          <BotanicalDivider />
          <p>{copy.description}</p>
          <div className="ev-rsvp-photo">
            <InvitationPhoto image={copy.image} />
          </div>
        </div>
        <div className="ev-rsvp-form-wrap">
          {isDemo && <p className="ev-demo-note">{copy.demoNote}</p>}
          <form
            ref={form}
            onSubmit={submit}
            className="ev-rsvp-form"
            noValidate
            hidden={status === "preview" || status === "sent"}
          >
            <TextField
              label={copy.nameLabel}
              name="name"
              autoComplete="name"
              maxLength={120}
              required
              error={errors.name}
            />
            <TextField
              label={copy.emailLabel}
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              error={errors.email}
            />
            <Select
              label={copy.attendanceLabel}
              name="attendance"
              value={attendance}
              onChange={(event) => setAttendance(event.target.value)}
            >
              {copy.attendanceOptions.map((option) => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            {accepting && (
              <Select
                label={copy.guestsLabel}
                name="guests"
                defaultValue="1"
                required
                aria-invalid={errors.guests ? true : undefined}
                aria-describedby={errors.guests ? "ev-guest-error" : undefined}
              >
                {Array.from({ length: maxGuests }, (_, index) => (
                  <option value={index + 1} key={index}>
                    {index + 1}
                  </option>
                ))}
              </Select>
            )}
            {errors.guests && (
              <p id="ev-guest-error" className="ev-field-error">
                {errors.guests}
              </p>
            )}
            <Textarea
              label={copy.dietaryLabel}
              name="message"
              rows={3}
              maxLength={2000}
            />
            <Button
              className="ev-button ev-button-filled"
              type="submit"
              disabled={status === "sending"}
            >
              {status === "sending"
                ? copy.sending
                : isDemo
                  ? copy.demoAction
                  : copy.action}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Button>
          </form>
          {(status === "preview" || status === "sent") && (
            <div className="ev-response-preview">
              <Check size={28} strokeWidth={1} aria-hidden="true" />
              <h3 tabIndex={-1} ref={previewHeading}>
                {copy.previewHeading}
              </h3>
              <dl>
                <div>
                  <dt>{copy.nameLabel}</dt>
                  <dd>{response.name}</dd>
                </div>
                <div>
                  <dt>{copy.attendanceLabel}</dt>
                  <dd>
                    {
                      copy.attendanceOptions.find(
                        (option) => option.value === response.attendance,
                      )?.label
                    }
                  </dd>
                </div>
                {response.guests > 0 && (
                  <div>
                    <dt>{copy.guestsLabel}</dt>
                    <dd>{response.guests}</dd>
                  </div>
                )}
                {response.message && (
                  <div>
                    <dt>{copy.dietaryLabel}</dt>
                    <dd>{response.message}</dd>
                  </div>
                )}
              </dl>
              <Button
                className="ev-button ev-button-outline"
                onClick={() => setStatus("idle")}
              >
                {copy.editAction}
              </Button>
            </div>
          )}
          <p className="ev-form-status" role="status">
            {status === "preview"
              ? copy.demoResult
              : status === "sent"
                ? copy.success
                : status === "error"
                  ? copy.failure
                  : ""}
          </p>
        </div>
      </div>
    </InvitationSection>
  );
}
