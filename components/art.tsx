export function Globe() {
  const points = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI * 2) / 16;
    return { x: 260 + Math.cos(a) * 192, y: 250 + Math.sin(a) * 192 };
  });
  return (
    <div className="globe-art">
      <svg viewBox="0 0 520 520" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="globe-fill">
            <stop stopColor="#f8d5b5" stopOpacity=".3" />
            <stop offset="1" stopColor="#e86130" stopOpacity=".03" />
          </radialGradient>
          <clipPath id="globe-clip">
            <circle cx="260" cy="250" r="192" />
          </clipPath>
        </defs>
        <g className="globe-orbits" stroke="#d7cbbc" strokeWidth=".7">
          <ellipse
            cx="260"
            cy="250"
            rx="245"
            ry="75"
            transform="rotate(-32 260 250)"
          />
          <ellipse
            cx="260"
            cy="250"
            rx="245"
            ry="75"
            transform="rotate(55 260 250)"
          />
        </g>
        <circle
          cx="260"
          cy="250"
          r="192"
          fill="url(#globe-fill)"
          stroke="#d97046"
          strokeWidth="1.2"
        />
        <g
          clipPath="url(#globe-clip)"
          stroke="#d97046"
          strokeWidth=".8"
          opacity=".7"
        >
          {[38, 80, 123, 162].map((r) => (
            <ellipse key={r} cx="260" cy="250" rx={r} ry="192" />
          ))}
          {[-150, -100, -50, 0, 50, 100, 150].map((y) => (
            <ellipse
              key={y}
              cx="260"
              cy={250 + y}
              rx={Math.sqrt(192 * 192 - y * y)}
              ry={Math.max(8, 38 - Math.abs(y) * 0.13)}
            />
          ))}
          <path d="M68 250h384M260 58v384" />
          {points
            .filter((_, i) => i % 2 === 0)
            .map((p, i) => (
              <path
                key={i}
                d={`M${p.x} ${p.y} 260 250 ${points[(i * 2 + 5) % 16].x} ${points[(i * 2 + 5) % 16].y}`}
                opacity=".35"
              />
            ))}
        </g>
        <g fill="#e66332">
          {[
            [260, 58],
            [68, 250],
            [452, 250],
            [260, 442],
            [159, 178],
            [340, 300],
            [260, 250],
            [361, 178],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i === 6 ? 5 : 3.5} />
          ))}
        </g>
        <g stroke="#292720" strokeWidth="1">
          <path d="M24 60v15m-7-7h15M477 430v15m-7-7h15" />
        </g>
      </svg>
      <div className="art-note art-note-top">
        <i />A NETWORK OF IDEAS
      </div>
      <div className="art-note art-note-bottom">
        <span>51.4988° N / 0.1749° W</span>
        <span>LONDON, UK</span>
      </div>
      <div className="globe-tag">
        <span className="status-dot" /> BUILT ON CURIOSITY
      </div>
    </div>
  );
}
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
