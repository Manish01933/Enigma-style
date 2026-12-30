interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 28, className = '' }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 3L35 20L20 37L5 20L20 3Z" stroke="#D6AD55" strokeWidth="1.5" />
      <path d="M20 9.5L29 20L20 30.5L11 20L20 9.5Z" stroke="#D6AD55" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="20" cy="20" r="3" fill="#D6AD55" />
      <path d="M20 3V9.5M20 30.5V37" stroke="#D6AD55" strokeOpacity="0.6" strokeWidth="1" />
    </svg>
  );
}
