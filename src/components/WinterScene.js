import React, { useMemo } from 'react';

/*
  Fixed, decorative winter-night backdrop: starry sky, moon, snowy mountains,
  pine treeline and a little lit-up village. Deliberately secular (winter /
  snow / lights) so every guest feels at home, whatever they celebrate.
  Purely decorative — hidden from assistive tech and pointer events.
*/

// Small deterministic PRNG so the stars/snow don't reshuffle on every render.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function pinePath(x, baseY, h) {
  const w = h * 0.56;
  const p = (dx, dy) => `${(x + dx).toFixed(1)},${(baseY - dy).toFixed(1)}`;
  return `M${p(0, h)} L${p(w * 0.32, h * 0.62)} L${p(w * 0.18, h * 0.62)} L${p(w * 0.42, h * 0.3)} `
    + `L${p(w * 0.26, h * 0.3)} L${p(w * 0.5, 0)} L${p(-w * 0.5, 0)} L${p(-w * 0.26, h * 0.3)} `
    + `L${p(-w * 0.42, h * 0.3)} L${p(-w * 0.18, h * 0.62)} L${p(-w * 0.32, h * 0.62)} Z`;
}

const PEAKS = [[180, 430], [520, 360], [900, 420], [1260, 400]];

// Village: back row first so the front row overlaps it.
const HOUSES = [
  { x: 470, base: 742, w: 58, h: 70, wall: '#7f97d6' },
  { x: 560, base: 736, w: 46, h: 92, wall: '#b3a2e6' },
  { x: 640, base: 740, w: 62, h: 64, wall: '#e9b0c4' },
  { x: 742, base: 734, w: 50, h: 100, wall: '#8fb0e8' },
  { x: 830, base: 742, w: 60, h: 72, wall: '#f1cf98' },
  { x: 920, base: 738, w: 48, h: 86, wall: '#a99ae0' },
  { x: 510, base: 790, w: 64, h: 66, wall: '#f1cf98' },
  { x: 600, base: 796, w: 52, h: 84, wall: '#e29fb6' },
  { x: 690, base: 792, w: 70, h: 62, wall: '#9fb6ec' },
  { x: 790, base: 798, w: 54, h: 80, wall: '#c3b4ef' },
  { x: 876, base: 792, w: 66, h: 64, wall: '#eab3c6' },
];

function House({ x, base, w, h, wall }) {
  const top = base - h;
  const peak = top - w * 0.55;
  const winW = Math.max(9, w * 0.2);
  const rows = h > 75 ? [top + 14, top + 40] : [top + 16];
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={wall} />
      <rect x={x} y={top} width={w} height={h} fill="#0f1f45" opacity="0.12" />
      <polygon points={`${x - 6},${top + 2} ${x + w / 2},${peak} ${x + w + 6},${top + 2}`} fill="#3a4f8f" />
      <polyline
        points={`${x - 7},${top + 3} ${x + w / 2},${peak - 2} ${x + w + 7},${top + 3}`}
        fill="none" stroke="#f7faff" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"
      />
      {rows.map((wy) => (
        <g key={wy}>
          <rect x={x + w * 0.18} y={wy} width={winW} height={winW * 1.1} rx="1.5" fill="#ffd77a" />
          <rect x={x + w * 0.82 - winW} y={wy} width={winW} height={winW * 1.1} rx="1.5" fill="#ffe7a8" />
        </g>
      ))}
    </g>
  );
}

function WinterScene() {
  const { steadyStars, twinkleStars, flakes, treeline, edgePines } = useMemo(() => {
    const r = seeded(7);
    const steady = [];
    const twinkle = [];
    for (let i = 0; i < 36; i++) {
      const star = {
        cx: r() * 1440,
        cy: r() * 420,
        r: 0.6 + r() * 1.6,
        o: 0.35 + r() * 0.6,
      };
      r(); // preserve PRNG sequence for treeline
      if (i % 3 === 0) twinkle.push(star);
      else steady.push(star);
    }
    const flakeList = Array.from({ length: 10 }, () => ({
      left: r() * 100,
      size: 2 + r() * 5,
      dur: 11 + r() * 12,
      delay: -r() * 20,
      sway: 10 + r() * 30,
      o: 0.45 + r() * 0.5,
    }));
    const line = [];
    for (let x = -10; x < 1460; x += 22 + r() * 18) {
      line.push({ x, h: 36 + r() * 34 });
    }
    const edges = [
      { x: 40, h: 260 }, { x: 130, h: 200 }, { x: 205, h: 150 },
      { x: 1250, h: 160 }, { x: 1330, h: 230 }, { x: 1415, h: 280 },
    ];
    return { steadyStars: steady, twinkleStars: twinkle, flakes: flakeList, treeline: line, edgePines: edges };
  }, []);

  return (
    <div className="winter-scene" aria-hidden="true">
      {/* Static & single-layer composited twinkling stars (zero per-star SVG repaints) */}
      <svg className="scene-stars" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMid slice">
        {steadyStars.map((s, i) => (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="#ffffff" opacity={s.o} />
        ))}
      </svg>
      <svg className="scene-stars scene-stars-twinkle" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMid slice">
        {twinkleStars.map((s, i) => (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="#ffffff" opacity={s.o} />
        ))}
      </svg>

      <div className="scene-moon" />

      {/* Landscape anchored to the bottom of the viewport */}
      <svg className="scene-land" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="snowGround" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f7faff" />
            <stop offset="1" stopColor="#d6e2f5" />
          </linearGradient>
        </defs>

        {/* Far mountains with snow caps */}
        <path d="M0,620 L180,430 L330,560 L520,360 L720,600 L900,420 L1080,580 L1260,400 L1440,560 V900 H0Z" fill="#2f529f" />
        {PEAKS.map(([px, py]) => (
          <polygon
            key={px}
            points={`${px},${py} ${px - 40},${py + 48} ${px - 16},${py + 38} ${px},${py + 54} ${px + 18},${py + 36} ${px + 42},${py + 50}`}
            fill="#e8f0ff"
            opacity="0.9"
          />
        ))}

        {/* Mid mountains */}
        <path d="M0,700 L260,540 L480,660 L760,520 L1000,680 L1220,560 L1440,690 V900 H0Z" fill="#22408a" />

        {/* Distant treeline */}
        <g fill="#172d63">
          {treeline.map((t, i) => <path key={i} d={pinePath(t.x, 748, t.h)} />)}
          <rect x="0" y="744" width="1440" height="40" />
        </g>

        {/* Back snow bank */}
        <path d="M0,760 Q360,722 720,752 T1440,744 V900 H0Z" fill="#dbe6f7" />

        {/* Village */}
        {HOUSES.map((h, i) => <House key={i} {...h} />)}

        {/* Front snow */}
        <path d="M0,812 Q300,782 640,806 T1440,800 V900 H0Z" fill="url(#snowGround)" />

        {/* Framing pines on the edges */}
        <g>
          {edgePines.map((p, i) => (
            <g key={i}>
              <rect x={p.x - 6} y={860 - 14} width="12" height="18" fill="#0d1a3a" />
              <path d={pinePath(p.x, 850, p.h)} fill="#0f2150" />
              <path d={pinePath(p.x, 850, p.h)} fill="none" stroke="#e8f0ff" strokeWidth="3" strokeDasharray="10 26" opacity="0.7" />
            </g>
          ))}
        </g>
      </svg>

      {/* Falling snow */}
      <div className="scene-snow">
        {flakes.map((f, i) => (
          <span
            key={i}
            className="snowflake"
            style={{
              left: `${f.left}%`,
              width: `${f.size}px`,
              height: `${f.size}px`,
              opacity: f.o,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
              '--sway': `${f.sway}px`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default React.memo(WinterScene);
