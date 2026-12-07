const calendarEscape = (value) =>
  String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
const stamp = (date) =>
  new Date(date)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");

/** Fold UTF-8 lines at 75 octets, as required by the iCalendar format. */
function foldLine(line) {
  const encoder = new TextEncoder();
  let output = "",
    length = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (length + bytes > 75) {
      output += "\r\n ";
      length = 1;
    }
    output += character;
    length += bytes;
  }
  return output;
}

export function createWeddingCalendar(content) {
  const { wedding, events, venue } = content;
  const start = new Date(wedding.dateTime);
  const end = new Date(wedding.endDateTime);
  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime()) ||
    end <= start
  )
    return null;
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Momentia//The Eternal Vows//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${start.getTime()}-${encodeURIComponent(content.couple.monogram)}@invitation.momentia`,
      `DTSTAMP:${stamp(Date.now())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${calendarEscape(events.calendarTitle)}`,
      `LOCATION:${calendarEscape(`${venue.name}, ${venue.address}, ${venue.region}`)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(foldLine)
      .join("\r\n") + "\r\n"
  );
}
