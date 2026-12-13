// CURVA "Axis" wordmark: wide, light capitals with crossbar-free A and V. Inherits text color.
export default function Logo({ className = 'h-[18px] w-auto' }: { className?: string }) {
  const clip = 'url(#ax-clip)';
  return (
    <svg viewBox="-1 -1 477 102" className={className} role="img" aria-label="CURVA" fill="none" stroke="currentColor" strokeWidth="6" strokeMiterlimit="20">
      <defs><clipPath id="ax-clip"><rect x="-60" y="0" width="600" height="100" /></clipPath></defs>
      <path d="M86 19.8A47 47 0 1 0 86 80.2" />
      <g transform="translate(111 0)"><path d="M3 0V60A37 37 0 0 0 77 60V0" /></g>
      <g transform="translate(221 0)"><path d="M3 100V0" /><path d="M3 3H45A23.5 23.5 0 0 1 45 50H3" /><path d="M33 50L77 106" clipPath={clip} /></g>
      <g transform="translate(313 0)"><path d="M0.6 -6L43 100L85.4 -6" clipPath={clip} /></g>
      <g transform="translate(386 0)"><path d="M0.6 106L43 0L85.4 106" clipPath={clip} /></g>
    </svg>
  );
}
