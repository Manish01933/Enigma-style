interface ZenerGlyphProps {
  symbol: string;
  size?: number;
  className?: string;
}

export function ZenerGlyph({ symbol, size = 56, className = '' }: ZenerGlyphProps) {
  const key = symbol.trim().toLowerCase();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {key === 'circle' && <circle cx="32" cy="32" r="20" stroke="#D6AD55" strokeWidth="2.5" />}
      {key === 'cross' && (
        <path d="M32 10V54M10 32H54" stroke="#D6AD55" strokeWidth="2.5" strokeLinecap="round" />
      )}
      {key === 'waves' && (
        <g stroke="#D6AD55" strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M22 12C17 18 27 24 22 32C17 40 27 46 22 52" />
          <path d="M32 12C27 18 37 24 32 32C27 40 37 46 32 52" />
          <path d="M42 12C37 18 47 24 42 32C37 40 47 46 42 52" />
        </g>
      )}
      {key === 'square' && (
        <rect x="14" y="14" width="36" height="36" stroke="#D6AD55" strokeWidth="2.5" />
      )}
      {key === 'star' && (
        <path
          d="M32 9L38.1 23.6L54 25L41.8 35.4L45.6 51L32 42.6L18.4 51L22.2 35.4L10 25L25.9 23.6L32 9Z"
          stroke="#D6AD55"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
