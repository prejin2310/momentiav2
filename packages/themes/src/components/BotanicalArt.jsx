/** Original vector botanical artwork. It takes its colours from the invitation. */
export function BotanicalArt({ className = "", variant = "branch", asset }) {
  if (asset)
    return (
      <img
        className={`ev-botanical ${className}`}
        src={asset}
        alt=""
        aria-hidden="true"
      />
    );
  const flower = variant === "flower";
  return (
    <svg
      className={`ev-botanical ${className}`}
      viewBox="0 0 280 420"
      fill="none"
      aria-hidden="true"
    >
      <g
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M80 415C108 351 105 298 142 230S182 114 177 30" />
        <path d="M110 336C73 308 52 274 39 229M127 270C169 256 206 226 232 193M146 220C113 195 97 165 86 127M164 164C202 140 222 109 235 75M176 101C149 79 138 51 138 17" />
        {[
          { x: 56, y: 268, r: -47 },
          { x: 76, y: 300, r: -40 },
          { x: 108, y: 315, r: 32 },
          { x: 135, y: 276, r: 34 },
          { x: 168, y: 248, r: 55 },
          { x: 202, y: 222, r: 55 },
          { x: 111, y: 185, r: -25 },
          { x: 96, y: 151, r: -19 },
          { x: 151, y: 202, r: 21 },
          { x: 184, y: 142, r: 46 },
          { x: 211, y: 108, r: 32 },
          { x: 170, y: 92, r: -34 },
          { x: 149, y: 54, r: -28 },
          { x: 178, y: 49, r: 18 },
        ].map(({ x, y, r }, index) => (
          <g key={index} transform={`translate(${x} ${y}) rotate(${r})`}>
            <path
              d="M0 0C-21-10-26-34-12-49C3-38 9-17 0 0Z"
              fill="currentColor"
              fillOpacity={index % 3 === 0 ? ".13" : ".035"}
            />
            <path d="M0 0-12-49M-5-20-18-27M-8-31-3-39" opacity=".65" />
          </g>
        ))}
        <path d="M102 352C151 337 202 342 247 316M134 337C144 315 151 300 167 292M176 335C187 308 206 293 228 283" />
        <path
          d="M155 336C154 317 163 307 176 305C182 322 169 332 155 336ZM200 334C201 316 213 307 226 309C225 324 215 330 200 334ZM224 325C232 308 244 306 257 309C249 321 239 324 224 325Z"
          fill="currentColor"
          fillOpacity=".08"
        />
        <path d="M85 393C57 361 40 337 30 310M65 365C44 367 24 356 15 341C34 335 53 348 65 365ZM43 336C27 332 18 319 20 303C34 308 42 321 43 336Z" />
        {flower && (
          <g transform="translate(175 35)">
            <path
              d="M0 0C-25-9-45-5-42 12C-39 25-23 26-9 18C-27 31-29 48-14 51C1 54 9 38 9 22C9 42 26 49 35 36C44 23 28 11 17 10C39 14 49 0 37-10C25-20 13-12 7-6C14-26 5-39-7-29C-18-20-11-8 0 0Z"
              fill="var(--ev-ivory)"
            />
            <path d="M1 8C-15-2-25 1-23 11C-18 20-5 16 1 8ZM1 8C-8 24-3 33 6 27C13 20 6 12 1 8ZM1 8C13 19 25 18 24 9C21 1 8 5 1 8Z" />
            <circle cx="2" cy="8" r="4" />
          </g>
        )}
      </g>
    </svg>
  );
}

export function BotanicalDivider({ className = "" }) {
  return (
    <svg
      className={`ev-divider ${className}`}
      viewBox="0 0 160 32"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth=".85">
        <path d="M5 17H155M51 17C65 5 76 5 80 17C87 3 101 7 112 17M51 17C65 29 76 29 80 17C87 31 101 27 112 17" />
        <path d="M66 17C69 8 73 6 77 7M91 17C95 10 101 9 105 10M66 17C69 26 73 28 77 27M91 17C95 24 101 25 105 24" />
      </g>
    </svg>
  );
}
