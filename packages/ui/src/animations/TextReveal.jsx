import "./text-reveal.css";

/** A one-time letter entrance with stable width and a single accessible text label. */
export function TextReveal({ children, className = "" }) {
  const letters = Array.from(children);
  return (
    <span
      className={`momentia-text-reveal ${className}`}
      style={{ "--reveal-letter-count": letters.length }}
    >
      <span className="text-reveal-readable">{children}</span>
      <span className="text-reveal-letters" aria-hidden="true">
        {letters.map((letter, index) => (
          <span
            key={index}
            className="text-reveal-letter"
            style={{ "--letter-index": index }}
          >
            {letter}
          </span>
        ))}
      </span>
    </span>
  );
}
