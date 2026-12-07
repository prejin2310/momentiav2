export function CoupleNames({
  people,
  conjunction,
  as: Element = "h1",
  className = "",
  headingRef,
}) {
  return (
    <Element
      className={`fb-couple-names ${className}`}
      ref={headingRef}
      tabIndex={headingRef ? -1 : undefined}
    >
      {people.map((person, index) => (
        <span
          className="fb-name-line"
          key={person.fullName}
          style={{ "--fb-delay": `${index * 140}ms` }}
        >
          {index > 0 && <i>{conjunction}</i>}
          <span>{person.name}</span>
        </span>
      ))}
    </Element>
  );
}

export function LetterHeading({
  eyebrow,
  title,
  description,
  id,
  as: Element = "h2",
}) {
  return (
    <header className="fb-heading" data-reveal>
      {eyebrow && <p className="fb-eyebrow">{eyebrow}</p>}
      <Element id={id}>{title}</Element>
      {description && <p className="fb-description">{description}</p>}
    </header>
  );
}

export function WeddingDateBlock({ wedding }) {
  return (
    <div className="fb-date-block">
      <span className="fb-date-month">{wedding.month}</span>
      <div>
        <span>{wedding.day}</span>
        <strong>{wedding.dayNumber}</strong>
        <span>{wedding.timeLabel}</span>
      </div>
      <span className="fb-date-year">{wedding.year}</span>
    </div>
  );
}
