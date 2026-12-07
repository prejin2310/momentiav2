"use client";

import { useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";

/** One contents list, sticky on desktop and collapsible on small screens. */
export function LegalTableOfContents({ sections, label }) {
  const [active, setActive] = useState(sections[0]?.id);
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  useEffect(() => {
    let frame;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const reached = sections.filter((section) => {
          const element = document.getElementById(section.id);
          return element && element.getBoundingClientRect().top <= 180;
        });
        setActive(reached.at(-1)?.id ?? sections[0]?.id);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  return (
    <nav className="legal-toc" aria-label={label} data-expanded={expanded}>
      <p className="legal-toc-desktop-label">{label}</p>
      <button
        type="button"
        className="legal-toc-toggle"
        aria-expanded={expanded}
        aria-controls={listId}
        onClick={() => setExpanded((value) => !value)}
      >
        {label}
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      <ol id={listId}>
        {sections.map((section, index) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              aria-current={active === section.id ? "location" : undefined}
              onClick={() => {
                setActive(section.id);
                setExpanded(false);
              }}
            >
              <span aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {section.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
