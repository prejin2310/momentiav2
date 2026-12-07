import { formatEventTime } from "../../content.js";
import { Button } from "@repo/ui/components";
import { ArrowDownToLine } from "lucide-react";
import { WeddingIllustration } from "../../components/WeddingIllustration.jsx";
import {
  InvitationSection,
  SectionHeading,
} from "../../components/InvitationSection.jsx";
import { createWeddingCalendar } from "../calendar.js";

export function EventSchedule({ content, decorations }) {
  const { events: copy, wedding } = content;
  const calendar = createWeddingCalendar(content);
  return (
    <InvitationSection id="events" className="ev-events">
      <SectionHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />
      <p className="ev-event-date">
        {wedding.dayLabel}, {wedding.dateLabel}
      </p>
      <div className="ev-events-grid">
        {copy.items.map((event) => (
          <article className="ev-event" key={event.id}>
            {decorations.eventIllustrations && (
              <WeddingIllustration kind={event.illustration} />
            )}
            {event.date && <time dateTime={event.date}>{event.date}</time>}
            <p className="ev-event-time">{formatEventTime(event.time)}</p>
            <h3>{event.title}</h3>
            <p className="ev-event-location">{event.location}</p>
            <p>{event.description}</p>
            <span className="ev-fine">{event.dressCode}</span>
          </article>
        ))}
      </div>
      <div className="ev-events-footer">
        <p className="ev-fine">{copy.timeZoneLabel}</p>
        {calendar && (
          <Button
            className="ev-button ev-button-outline"
            href={`data:text/calendar;charset=utf-8,${encodeURIComponent(calendar)}`}
            download={copy.calendarFilename}
          >
            <ArrowDownToLine size={16} aria-hidden="true" />
            {copy.calendarAction}
          </Button>
        )}
      </div>
    </InvitationSection>
  );
}
