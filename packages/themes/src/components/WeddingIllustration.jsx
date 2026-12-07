/** Original, colour-configurable event illustrations; never contain editable text. */
export function WeddingIllustration({ kind }) {
  return (
    <svg
      className="ev-event-art"
      viewBox="0 0 160 130"
      fill="none"
      aria-hidden="true"
    >
      <g
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {kind === "glasses" ? (
          <>
            <path d="M48 20H77L74 51C72 73 51 75 48 53ZM89 20H118L118 53C115 75 94 73 92 51ZM62 71V111M105 71V111M47 112H77M90 112H120M49 42H75M92 42H117" />
            <path d="M79 8 83 1M87 12 95 8M72 9 68 2M38 27C21 39 24 72 17 86M29 52C15 46 11 31 18 19C30 25 34 39 29 52ZM25 66C36 60 47 63 50 75C39 78 30 76 25 66Z" />
            <circle cx="58" cy="53" r="1" />
            <circle cx="67" cy="59" r="1" />
            <circle cx="102" cy="50" r="1" />
          </>
        ) : kind === "dinner" ? (
          <>
            <ellipse cx="80" cy="92" rx="58" ry="18" />
            <ellipse cx="80" cy="90" rx="42" ry="11" />
            <path d="M42 86V50H119V86M51 50V29H110V50M64 29V17H97V29M42 61C50 75 58 46 67 61S83 46 92 61S110 47 119 61M51 37C60 48 64 30 73 39S89 30 98 39S105 39 110 38M21 110H139M80 17V8M80 8C71 1 88-7 80-13" />
            <path d="M131 89C126 62 128 43 143 25M133 63C145 61 152 51 150 41C138 43 131 51 133 63ZM133 73C121 72 115 65 118 56C128 57 132 65 133 73Z" />
          </>
        ) : (
          <>
            <path d="M37 113V57C37 0 123 0 123 57V113M49 113V57C49 14 111 14 111 57V113M23 114H137M38 108H50M110 108H123" />
            <path d="M36 82C18 69 19 47 30 32M28 59C13 58 7 45 10 32C25 33 30 45 28 59ZM32 43C24 31 27 18 38 13C44 28 40 36 32 43ZM122 79C139 70 142 54 135 41M135 59C150 56 154 45 149 35C139 40 133 48 135 59ZM121 38C119 24 127 15 139 14C139 26 131 35 121 38Z" />
            <circle cx="58" cy="22" r="9" />
            <circle cx="71" cy="15" r="7" />
            <circle cx="49" cy="32" r="7" />
            <path d="M68 84C68 69 84 68 86 79C88 67 104 72 100 86C96 94 86 99 85 100C84 99 73 94 68 84Z" />
          </>
        )}
      </g>
    </svg>
  );
}
