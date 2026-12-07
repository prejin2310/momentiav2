import { validDate } from "./field-validation.js";

/** Resolve a local wall clock in an IANA zone without the viewer's timezone.
 * Iterate offsets and verify the result to reject nonexistent DST clock times.
 */
export function resolveWeddingClock(wedding) {
  if (!wedding || typeof wedding !== "object") return null;
  if (
    !validDate(wedding.date) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(wedding.time)
  )
    return null;
  let formatter;
  try {
    formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: wedding.timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
  } catch {
    return null;
  }
  const [year, month, day] = wedding.date.split("-").map(Number);
  const [hour, minute] = wedding.time.split(":").map(Number);
  const wall = Date.parse(`${wedding.date}T${wedding.time}:00Z`);
  const parts = (stamp) =>
    Object.fromEntries(
      formatter
        .formatToParts(new Date(stamp))
        .filter((part) => part.type !== "literal")
        .map((part) => [part.type, Number(part.value)]),
    );
  let guess = wall;
  let offset = 0;
  for (let index = 0; index < 5; index++) {
    const p = parts(guess);
    const local = new Date(0);
    local.setUTCFullYear(p.year, p.month - 1, p.day);
    local.setUTCHours(p.hour, p.minute, p.second, 0);
    offset = (local.getTime() - guess) / 60000;
    const next = wall - offset * 60000;
    if (next === guess) break;
    guess = next;
  }
  const actual = parts(guess);
  if (
    [actual.year, actual.month, actual.day, actual.hour, actual.minute].some(
      (value, index) => value !== [year, month, day, hour, minute][index],
    )
  )
    return { error: "invalidTime" };
  const sign = offset < 0 ? "-" : "+";
  const absolute = Math.abs(offset);
  const utcOffset = `${sign}${String(Math.floor(absolute / 60)).padStart(2, "0")}:${String(absolute % 60).padStart(2, "0")}`;
  return {
    utcOffset,
    dateTime: `${wedding.date}T${wedding.time}:00${utcOffset}`,
  };
}
