// Marca: um hub, com o núcleo ligado a quatro nós.
export function Brand({ large = false }: { large?: boolean }) {
  return (
    <span className={`brand ${large ? "brand-large" : ""}`}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="100%" height="100%" fill="none">
          <rect
            x="1.25"
            y="1.25"
            width="29.5"
            height="29.5"
            rx="9"
            stroke="currentColor"
            strokeOpacity=".3"
            strokeWidth="1.2"
          />
          <g className="brand-spokes">
            <path
              d="M9.5 9.5l13 13M22.5 9.5l-13 13"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="9.5" cy="9.5" r="2" fill="currentColor" />
            <circle cx="22.5" cy="9.5" r="2" fill="currentColor" />
            <circle cx="9.5" cy="22.5" r="2" fill="currentColor" />
            <circle cx="22.5" cy="22.5" r="2" fill="currentColor" />
          </g>
          <circle className="brand-core" cx="16" cy="16" r="3.8" />
        </svg>
      </span>
      <span className="brand-word">
        MKR <strong>HUB</strong>
      </span>
    </span>
  );
}
