import { mergeTemplateData } from "./merge-template-data.js";

/** Derive an offset timestamp without consulting the viewer's local timezone. */
export function resolveWedding(wedding, changes = {}) {
  const legacyTimestamp =
    changes.dateTime &&
    changes.date === undefined &&
    changes.time === undefined;
  const match = String(
    legacyTimestamp ? changes.dateTime : wedding.dateTime,
  ).match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2})?(Z|[+-]\d{2}:\d{2})$/);
  const date = legacyTimestamp ? match?.[1] : wedding.date;
  const time = legacyTimestamp ? match?.[2] : wedding.time;
  const utcOffset = legacyTimestamp ? match?.[3] : wedding.utcOffset;
  if (!date || !time || !utcOffset) return wedding;
  const dateTime = `${date}T${time}:00${utcOffset}`;
  if (!Number.isFinite(Date.parse(dateTime))) return wedding;
  return { ...wedding, date, time, utcOffset, dateTime };
}

/** Partial objects merge; collections replace. Demo defaults remain untouched. */
export function resolveTemplateContent(defaults, overrides, locale = "en-GB") {
  const content = mergeTemplateData(defaults, overrides);
  let wedding = resolveWedding(content.wedding, overrides?.wedding);
  if (
    wedding.dateTime !== defaults.wedding.dateTime &&
    Number.isFinite(Date.parse(wedding.dateTime))
  ) {
    const instant = new Date(wedding.dateTime);
    const options = { timeZone: wedding.timeZone };
    const format = (parts) => {
      try {
        return new Intl.DateTimeFormat(locale, { ...options, ...parts }).format(
          instant,
        );
      } catch {
        return new Intl.DateTimeFormat("en-GB", {
          timeZone: "UTC",
          ...parts,
        }).format(instant);
      }
    };
    const labels = {
      dateLabel: format({ day: "numeric", month: "long", year: "numeric" }),
      dayLabel: format({ weekday: "long" }),
      day: format({ weekday: "long" }),
      dayNumber: format({ day: "numeric" }),
      month: format({ month: "long" }),
      year: format({ year: "numeric" }),
      timeLabel: format({ hour: "numeric", minute: "2-digit" }),
    };
    wedding = { ...wedding };
    for (const [key, value] of Object.entries(labels)) {
      if (key in defaults.wedding && wedding[key] === defaults.wedding[key])
        wedding[key] = value;
    }
  }
  return { ...content, wedding };
}

/** Legacy Eternal Vows first/second fields denote bride/groom in persisted content.
 * Apply ordering only to a fresh display model, never to stored customer content.
 */
export function orderEternalVowsContent(content, order) {
  const { couple } = content;
  const groomFirst = order === "groom-first";
  const [firstName, secondName] = groomFirst
    ? [couple.secondName, couple.firstName]
    : [couple.firstName, couple.secondName];
  const [firstFullName, secondFullName] = groomFirst
    ? [couple.secondFullName, couple.firstFullName]
    : [couple.firstFullName, couple.secondFullName];
  const conjunction = ` ${couple.conjunction} `;
  const families = [...content.invitation.families].sort((a, b) => {
    const firstSide = groomFirst ? "groom" : "bride";
    return Number(b.side === firstSide) - Number(a.side === firstSide);
  });
  return {
    ...content,
    couple: {
      ...couple,
      firstName,
      secondName,
      firstFullName,
      secondFullName,
      monogram: [firstName.slice(0, 1), secondName.slice(0, 1)].join(
        conjunction,
      ),
    },
    invitation: { ...content.invitation, families },
    closing: {
      ...content.closing,
      signature: [firstName, secondName].join(conjunction),
    },
  };
}

/** Native time controls store HH:mm; preserve legacy/localized display strings. */
export function formatEventTime(value, locale = "en-IN") {
  if (!/^\d{2}:\d{2}$/.test(value)) return value;
  const [hour, minute] = value.split(":").map(Number);
  if (hour > 23 || minute > 59) return value;
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2000, 0, 1, hour, minute)));
}
