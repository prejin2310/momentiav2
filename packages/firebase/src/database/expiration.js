import "server-only";
import { Timestamp } from "firebase-admin/firestore";
import { backendConfig } from "@repo/config";
import { dateOnly, timezone, invalid } from "./validation.js";

/** Midnight at eventDate + seven calendar days in the event's IANA timezone.
 * Resolve local date boundaries rather than adding 168 hours across DST.
 * Reject zones/dates with a nonexistent midnight; future publishing must ask
 * for a supported date/zone rather than silently changing the retention cutoff.
 */
export function invitationExpiration(eventDate, eventTimezone) {
  if (!dateOnly(eventDate) || !timezone(eventTimezone)) invalid();
  const day = new Date(`${eventDate}T00:00:00Z`);
  day.setUTCDate(
    day.getUTCDate() + backendConfig.retention.expiresDaysAfterEvent,
  );
  const target = day.getTime();
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: eventTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const wallTime = (instant) => {
    const p = Object.fromEntries(
      formatter
        .formatToParts(new Date(instant))
        .filter((part) => part.type !== "literal")
        .map((part) => [part.type, Number(part.value)]),
    );
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  };
  let guess = target;
  for (let attempt = 0; attempt < 6; attempt++) {
    const next = guess + target - wallTime(guess);
    if (next === guess) return Timestamp.fromMillis(guess);
    guess = next;
  }
  invalid();
}

export function finalScheduledEventDate(eventDate, eventDates = []) {
  if (
    !dateOnly(eventDate) ||
    !Array.isArray(eventDates) ||
    eventDates.length > 100 ||
    eventDates.some((date) => !dateOnly(date))
  )
    invalid();
  return [eventDate, ...eventDates].sort().at(-1);
}
/** Trusted server preparation only; not a date-update or publishing endpoint. */
export function deriveInvitationSchedule({
  eventDate,
  eventTimezone,
  eventDates = [],
}) {
  if (!timezone(eventTimezone)) invalid();
  const final = finalScheduledEventDate(eventDate, eventDates);
  const dates = [...new Set([eventDate, ...eventDates])].sort();
  if (dates.length > 100) invalid();
  return {
    eventDate: final,
    eventDates: dates,
    eventTimezone,
    expiresAt: invitationExpiration(final, eventTimezone),
  };
}
/** Exact installed event paths, not a recursive scan of personal dates.
 * Future templates must explicitly extend this server-owned extraction contract.
 */
export function scheduleFromInvitationContent(
  content,
  eventTimezone,
  fallbackEventDate = null,
) {
  if (!timezone(eventTimezone)) invalid();
  const dates = [];
  const add = (value) => {
    if (value === undefined || value === null || value === "") return;
    if (dateOnly(value)) {
      dates.push(value);
      return;
    }
    if (
      typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(
        value,
      )
    )
      invalid();
    const instant = new Date(value);
    if (!dateOnly(value.slice(0, 10))) invalid();
    if (!Number.isFinite(instant.getTime())) invalid();
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: eventTimezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
        .formatToParts(instant)
        .filter((part) => part.type !== "literal")
        .map((part) => [part.type, part.value]),
    );
    const date = `${parts.year}-${parts.month}-${parts.day}`;
    if (!dateOnly(date)) invalid();
    dates.push(date);
  };
  add(content?.wedding?.date);
  add(content?.wedding?.dateTime);
  add(content?.wedding?.endDateTime);
  for (const items of [
    content?.events?.items,
    content?.translations?.en?.events?.items,
    content?.translations?.ml?.events?.items,
  ]) {
    if (items === undefined) continue;
    if (!Array.isArray(items) || items.length > 100) invalid();
    for (const event of items) {
      if (!event || typeof event !== "object" || Array.isArray(event))
        invalid();
      add(event.date);
      add(event.dateTime);
      add(event.endDate);
      add(event.endDateTime);
    }
  }
  if (!dates.length && fallbackEventDate) add(fallbackEventDate);
  if (!dates.length) invalid();
  const unique = [...new Set(dates)];
  return deriveInvitationSchedule({
    eventDate: unique[0],
    eventDates: unique.slice(1),
    eventTimezone,
  });
}
