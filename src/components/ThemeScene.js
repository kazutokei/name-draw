import React, { useMemo } from 'react';
import WinterScene from './WinterScene';

/*
  Fixed, decorative backdrop for every occasion. Christmas keeps the original
  snowy village; the other occasions share the same structure (sky gradient,
  glowing orb, layered hills, light ground that the cards sit on) but swap in
  their own decoration. Colours come from the CSS theme variables, so a
  backdrop re-tints itself when the theme changes. Purely decorative: hidden
  from assistive tech and pointer events.
*/

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const v = (name) => `var(${name})`;

/* ---------- shared pieces ---------- */

function Stars({ count = 70, seed = 7 }) {
  const stars = useMemo(() => {
    const r = seeded(seed);
    return Array.from({ length: count }, () => ({
      cx: r() * 1440,
      cy: r() * 420,
      r: 0.6 + r() * 1.6,
      o: 0.35 + r() * 0.6,
      d: 2 + r() * 4,
    }));
  }, [count, seed]);

  return (
    <svg className="scene-stars" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMid slice">
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={s.cx} cy={s.cy} r={s.r}
          fill="#ffffff"
          className="scene-star"
          style={{ opacity: s.o, animationDuration: `${s.d}s` }}
        />
      ))}
    </svg>
  );
}

// Back hills + light front ground. `children` is drawn between them.
function Land({ gradientId, children, hills = true }) {
  return (
    <svg className="scene-land" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: v('--scene-ground-top') }} />
          <stop offset="1" style={{ stopColor: v('--scene-ground-bottom') }} />
        </linearGradient>
      </defs>
      {hills && (
        <>
          <path d="M0,640 Q260,520 560,610 T1120,590 T1440,620 V900 H0Z" style={{ fill: v('--scene-hill-1') }} />
          <path d="M0,720 Q320,630 680,700 T1440,690 V900 H0Z" style={{ fill: v('--scene-hill-2') }} />
        </>
      )}
      {children}
      <path d="M0,772 Q360,742 720,768 T1440,760 V900 H0Z" style={{ fill: v('--scene-hill-3') }} />
      <path d="M0,812 Q300,782 640,806 T1440,800 V900 H0Z" fill={`url(#${gradientId})`} />
    </svg>
  );
}

/* ---------- general (gift exchange / custom occasion) ---------- */

const CONFETTI_COLORS = ['var(--gold)', 'var(--red)', 'var(--night-600)', '#ffffff', '#7ad7c4'];

function GeneralScene() {
  const pieces = useMemo(() => {
    const r = seeded(21);
    return Array.from({ length: 34 }, (_, i) => ({
      left: r() * 100,
      size: 6 + r() * 8,
      dur: 12 + r() * 12,
      delay: -r() * 24,
      sway: 20 + r() * 50,
      spin: 180 + r() * 540,
      round: i % 3 === 0,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      o: 0.5 + r() * 0.45,
    }));
  }, []);

  return (
    <div className="theme-scene" data-scene="general" aria-hidden="true">
      <Stars count={40} seed={11} />
      <div className="scene-moon" />
      <Land gradientId="groundGeneral" />
      <div className="scene-snow">
        {pieces.map((p, i) => (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size * (p.round ? 1 : 0.55)}px`,
              borderRadius: p.round ? '50%' : '2px',
              background: p.color,
              opacity: p.o,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
              '--sway': `${p.sway}px`,
              '--spin': `${p.spin}deg`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------- New Year's Eve ---------- */

const BURSTS = [
  { left: 14, top: 14, size: 200, color: '#ffd166', delay: 0 },
  { left: 72, top: 8, size: 240, color: '#ff7ac8', delay: 1.1 },
  { left: 44, top: 26, size: 170, color: '#7ad7ff', delay: 2.2 },
  { left: 88, top: 34, size: 150, color: '#ffd166', delay: 3.1 },
  { left: 28, top: 40, size: 140, color: '#c4a6ff', delay: 4 },
];

function Firework({ color }) {
  const rays = Array.from({ length: 16 }, (_, i) => (i * Math.PI * 2) / 16);
  return (
    <svg viewBox="-100 -100 200 200" width="100%" height="100%">
      {rays.map((a, i) => {
        const inner = i % 2 ? 22 : 16;
        const outer = i % 2 ? 54 : 70;
        return (
          <g key={i}>
            <line
              x1={Math.cos(a) * inner} y1={Math.sin(a) * inner}
              x2={Math.cos(a) * outer} y2={Math.sin(a) * outer}
              stroke={color} strokeWidth="3" strokeLinecap="round"
            />
            <circle cx={Math.cos(a) * (outer + 9)} cy={Math.sin(a) * (outer + 9)} r="3" fill={color} />
          </g>
        );
      })}
    </svg>
  );
}

function NewYearScene() {
  const buildings = useMemo(() => {
    const r = seeded(33);
    const list = [];
    for (let x = -10; x < 1450; x += 46 + r() * 30) {
      const w = 40 + r() * 46;
      const h = 90 + r() * 230;
      const windows = [];
      for (let wy = 800 - h + 14; wy < 770; wy += 20) {
        for (let wx = x + 8; wx < x + w - 10; wx += 14) {
          if (r() > 0.55) windows.push({ x: wx, y: wy, lit: r() > 0.4 });
        }
      }
      list.push({ x, w, h, windows });
      x += 0;
    }
    return list;
  }, []);

  return (
    <div className="theme-scene" data-scene="newyear" aria-hidden="true">
      <Stars count={90} seed={5} />
      {BURSTS.map((b, i) => (
        <div
          key={i}
          className="firework"
          style={{
            left: `${b.left}%`,
            top: `${b.top}%`,
            width: `${b.size}px`,
            height: `${b.size}px`,
            animationDelay: `${b.delay}s`,
          }}
        >
          <Firework color={b.color} />
        </div>
      ))}
      <Land gradientId="groundNewYear" hills={false}>
        <g>
          {buildings.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={800 - b.h} width={b.w} height={b.h + 20} style={{ fill: v('--scene-hill-2') }} />
              {b.windows.map((w, j) => (
                <rect
                  key={j} x={w.x} y={w.y} width="6" height="9" rx="1"
                  fill={w.lit ? '#ffd77a' : '#ffffff'} opacity={w.lit ? 0.9 : 0.12}
                />
              ))}
            </g>
          ))}
        </g>
      </Land>
    </div>
  );
}

/* ---------- Eid ---------- */

function Lantern({ x, len, size, color }) {
  const half = size / 2;
  return (
    <g>
      <line x1={x} y1="0" x2={x} y2={len} stroke="var(--gold)" strokeWidth="2" />
      <rect x={x - size * 0.28} y={len} width={size * 0.56} height={size * 0.14} rx="2" fill="var(--gold)" />
      <path
        d={`M${x - size * 0.38},${len + size * 0.14} Q${x - half},${len + size * 0.75} ${x - size * 0.3},${len + size * 1.1} L${x + size * 0.3},${len + size * 1.1} Q${x + half},${len + size * 0.75} ${x + size * 0.38},${len + size * 0.14} Z`}
        fill={color}
      />
      <ellipse cx={x} cy={len + size * 0.62} rx={size * 0.2} ry={size * 0.34} fill="#fff3bd" opacity="0.7" />
      <rect x={x - size * 0.3} y={len + size * 1.1} width={size * 0.6} height={size * 0.12} rx="2" fill="var(--gold)" />
    </g>
  );
}

const LANTERNS = [
  { x: 120, len: 70, size: 56, color: '#e8553d', delay: 0 },
  { x: 250, len: 150, size: 44, color: '#f4c05a', delay: -1.2 },
  { x: 410, len: 60, size: 50, color: '#2fb5a2', delay: -2.4 },
  { x: 1030, len: 90, size: 52, color: '#f4c05a', delay: -0.6 },
  { x: 1190, len: 170, size: 46, color: '#e8553d', delay: -1.8 },
  { x: 1330, len: 70, size: 58, color: '#2fb5a2', delay: -3 },
];

function Mosque({ x, base, s }) {
  return (
    <g transform={`translate(${x},${base}) scale(${s})`} style={{ fill: v('--scene-hill-2') }}>
      <rect x="-90" y="-60" width="180" height="62" />
      <path d="M-70,-60 A70,70 0 0 1 70,-60 Z" />
      <rect x="-2" y="-164" width="4" height="30" />
      <circle cx="0" cy="-166" r="5" />
      <path d="M-100,-60 A22,22 0 0 1 -56,-60 Z" />
      <path d="M56,-60 A22,22 0 0 1 100,-60 Z" />
      {[-124, 124].map((mx) => (
        <g key={mx}>
          <rect x={mx - 9} y="-196" width="18" height="198" />
          <path d={`M${mx - 13},-196 L${mx},-240 L${mx + 13},-196 Z`} />
          <rect x={mx - 14} y="-150" width="28" height="7" />
        </g>
      ))}
    </g>
  );
}

function EidScene() {
  return (
    <div className="theme-scene" data-scene="eid" aria-hidden="true">
      <Stars count={80} seed={9} />
      <svg className="scene-crescent" viewBox="0 0 100 100">
        <defs>
          <mask id="crescentMask">
            <rect width="100" height="100" fill="#fff" />
            <circle cx="64" cy="42" r="36" fill="#000" />
          </mask>
        </defs>
        <circle cx="46" cy="52" r="40" mask="url(#crescentMask)" style={{ fill: 'var(--gold)' }} />
      </svg>
      <svg className="scene-lanterns" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMin slice">
        {LANTERNS.map((l, i) => (
          <g
            key={i}
            className="scene-lantern"
            style={{ transformOrigin: `${l.x}px 0px`, animationDelay: `${l.delay}s` }}
          >
            <Lantern {...l} />
          </g>
        ))}
      </svg>
      <Land gradientId="groundEid">
        <Mosque x={250} base={790} s={1.05} />
        <Mosque x={1180} base={790} s={0.9} />
      </Land>
    </div>
  );
}

/* ---------- Valentine's Day ---------- */

const HEART_PATH = 'M12 21s-7.5-4.6-9.6-9.2C.8 8 3 4.5 6.6 4.5c2 0 3.6 1.1 5.4 3 1.8-1.9 3.4-3 5.4-3 3.6 0 5.8 3.5 4.2 7.3C19.5 16.4 12 21 12 21z';
const HEART_COLORS = ['#ffffff', '#ffc2d1', '#ff8fab', '#ffd6e0'];

function ValentineScene() {
  const hearts = useMemo(() => {
    const r = seeded(77);
    return Array.from({ length: 26 }, (_, i) => ({
      left: r() * 100,
      size: 12 + r() * 26,
      dur: 11 + r() * 12,
      delay: -r() * 22,
      sway: 14 + r() * 40,
      color: HEART_COLORS[i % HEART_COLORS.length],
      o: 0.35 + r() * 0.5,
    }));
  }, []);

  return (
    <div className="theme-scene" data-scene="valentine" aria-hidden="true">
      <div className="scene-moon" />
      <Land gradientId="groundValentine" />
      <div className="scene-snow">
        {hearts.map((h, i) => (
          <svg
            key={i}
            className="floating-heart"
            viewBox="0 0 24 24"
            style={{
              left: `${h.left}%`,
              width: `${h.size}px`,
              height: `${h.size}px`,
              opacity: h.o,
              animationDuration: `${h.dur}s`,
              animationDelay: `${h.delay}s`,
              '--sway': `${h.sway}px`,
            }}
          >
            <path d={HEART_PATH} fill={h.color} />
          </svg>
        ))}
      </div>
    </div>
  );
}

/* ---------- switch ---------- */

function ThemeScene({ theme = 'general' }) {
  switch (theme) {
    case 'christmas': return <WinterScene key="christmas" />;
    case 'newyear':   return <NewYearScene key="newyear" />;
    case 'eid':       return <EidScene key="eid" />;
    case 'valentine': return <ValentineScene key="valentine" />;
    default:          return <GeneralScene key="general" />;
  }
}

export default ThemeScene;
