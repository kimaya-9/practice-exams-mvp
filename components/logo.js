// PrepPilot pencil-plane logo: a sky-blue pencil with orange wings.
// The same drawing is saved as public/logo.svg (README) and app/icon.svg (browser tab).
export function Logo({ className = "size-8" }) {
  return (
    <svg
      viewBox="3 6 50 50"
      className={className}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g transform="rotate(-30 32 32)">
        <polygon points="21,27 30,27 37,11 32,11" fill="#F97316" />
        <polygon points="21,37 30,37 37,53 32,53" fill="#F97316" />
        <polygon points="9,27 14,27 12,20 8,20" fill="#F97316" />
        <rect x="8" y="27" width="7" height="10" rx="2" fill="#FDBA74" />
        <rect x="14" y="27" width="29" height="10" rx="1.5" fill="#0284C7" />
        <polygon points="43,27 55,32 43,37" fill="#FDE68A" />
        <polygon points="51,30.3 55,32 51,33.7" fill="#1F2937" />
      </g>
    </svg>
  );
}
