import { Reveal } from "@repo/ui/animations";

export function SectionHeading({
  id,
  eyebrow,
  title,
  highlight,
  description,
  children,
  className = "",
}) {
  return (
    <Reveal className={`section-heading ${className}`}>
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id={id}>
          {highlight && typeof title === "string"
            ? title.split(highlight).map((part, index) => (
                <span key={index}>
                  {index > 0 && (
                    <mark className="section-heading-mark">{highlight}</mark>
                  )}
                  {part}
                </span>
              ))
            : title}
        </h2>
        {description && <p className="section-description">{description}</p>}
      </div>
      {children}
    </Reveal>
  );
}
