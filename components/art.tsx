export function TradingArt() {
  return (
    <svg viewBox="0 0 440 170" fill="none" aria-hidden="true">
      <g stroke="currentColor" opacity=".12">
        {[30, 65, 100, 135].map((y) => (
          <path key={y} d={`M0 ${y}h440`} />
        ))}
        {[30, 90, 150, 210, 270, 330, 390].map((x) => (
          <path key={x} d={`M${x} 0v170`} />
        ))}
      </g>
      <path
        d="m0 135 35-12 28 8 32-42 30 15 30-36 27 15 37-23 30 14 28-40 30 12 34-33 28 10 21-16 30-3"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="m0 160 44-13 36 5 45-22 24 10 35-15 30 4 35-28 28 6 45-25 34 3 38-21 46-8"
        stroke="currentColor"
        strokeWidth="1"
        opacity=".4"
      />
      <circle cx="390" cy="17" r="4" fill="currentColor" />
    </svg>
  );
}
export function EngineeringArt() {
  return (
    <svg viewBox="0 0 440 170" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.3">
        <path d="m220 20 64 37v74l-64 37-64-37V57l64-37Z M156 57l64 37 64-37M220 94v74M188 38l64 37v74M252 38l-64 37v74" />
        <path
          d="M156 94H90l-32-32H0M284 94h65l32-32h59M220 20V0M90 94l-30 30H0M349 94l30 30h61"
          opacity=".4"
        />
        <circle cx="90" cy="94" r="4" />
        <circle cx="349" cy="94" r="4" />
        <circle cx="58" cy="62" r="3" />
        <circle cx="381" cy="62" r="3" />
      </g>
    </svg>
  );
}
