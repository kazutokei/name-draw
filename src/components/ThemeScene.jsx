import React, { useMemo } from 'react';
import WinterScene from './WinterScene';

/*
  Fixed, decorative backdrop for every occasion. Every celebration has its own
  distinct architectural or environmental world (no recycled rolling hills):
  - Christmas: snowy alpine peaks, pine treeline & lit village (WinterScene)
  - New Year's Eve: lit skyscraper skyline & fireworks
  - Gift Exchange (general): grand spotlight theater stage, velvet curtains & footlights
  - Eid: Moorish palace skyline, glowing horseshoe-arch colonnade & date palms
  - Valentine's Day: billowing cloud-sea, domed rose gazebo & Parisian streetlamp promenade
  - Other: twilight festival fairground with spinning Ferris wheel, striped big-top tents & bunting
*/

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const v = (name) => `var(${name})`;

/* ---------- shared stars ---------- */

function Stars({ count = 32, seed = 7 }) {
  const { steady, twinkle } = useMemo(() => {
    const r = seeded(seed);
    const steadyList = [];
    const twinkleList = [];
    for (let i = 0; i < count; i++) {
      const star = {
        cx: r() * 1440,
        cy: r() * 420,
        r: 0.6 + r() * 1.6,
        o: 0.35 + r() * 0.6,
      };
      r();
      if (i % 3 === 0) twinkleList.push(star);
      else steadyList.push(star);
    }
    return { steady: steadyList, twinkle: twinkleList };
  }, [count, seed]);

  return (
    <>
      <svg className="scene-stars" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMid slice">
        {steady.map((s, i) => (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="#ffffff" opacity={s.o} />
        ))}
      </svg>
      <svg className="scene-stars scene-stars-twinkle" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMid slice">
        {twinkle.map((s, i) => (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="#ffffff" opacity={s.o} />
        ))}
      </svg>
    </>
  );
}

/* ---------- Gift Exchange (general): Grand Spotlight Stage & Velvet Curtains ---------- */

const CONFETTI_COLORS = ['var(--gold)', 'var(--red)', 'var(--night-600)', '#ffffff', '#7ad7c4'];
const STAGE_ARCHES = Array.from({ length: 13 }, (_, i) => 72 + i * 108);
const FOOTLIGHTS = Array.from({ length: 11 }, (_, i) => {
  const t = 0.06 + (i * 0.88) / 10;
  return {
    x: 1440 * t,
    y: 794 - 64 * t * (1 - t),
  };
});

function GeneralScene() {
  const pieces = useMemo(() => {
    const r = seeded(21);
    return Array.from({ length: 10 }, (_, i) => ({
      left: r() * 100,
      size: 6 + r() * 8,
      dur: 13 + r() * 12,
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
      <Stars count={36} seed={11} />

      <svg className="scene-land" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="groundGeneral" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: v('--scene-ground-top') }} />
            <stop offset="1" style={{ stopColor: v('--scene-ground-bottom') }} />
          </linearGradient>
          <linearGradient id="spotBeam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#ffd97d" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#b8b0ff" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Sweeping stage spotlight beams */}
        <polygon points="150,795 290,795 620,0 440,0" fill="url(#spotBeam)" />
        <polygon points="1150,795 1290,795 980,0 800,0" fill="url(#spotBeam)" />
        <polygon points="650,795 770,795 1170,0 1020,0" fill="url(#spotBeam)" opacity="0.7" />

        {/* Stepped Art-Deco proscenium & lighted marquee arcade */}
        <g style={{ fill: v('--night-800') }}>
          <rect x="0" y="640" width="240" height="165" />
          <rect x="240" y="676" width="170" height="130" />
          <rect x="1030" y="676" width="170" height="130" />
          <rect x="1200" y="640" width="240" height="165" />
          <rect x="0" y="714" width="1440" height="92" />
        </g>

        {/* Gold Deco trim & glowing marquee arches */}
        <line x1="0" y1="714" x2="1440" y2="714" stroke="var(--gold)" strokeWidth="2" opacity="0.45" />
        {STAGE_ARCHES.map((cx) => (
          <g key={cx}>
            <path
              d={`M${cx - 34},796 V752 A34,34 0 0 1 ${cx + 34},752 V796 Z`}
              style={{ fill: v('--night-900') }}
            />
            <path
              d={`M${cx - 26},796 V754 A26,26 0 0 1 ${cx + 26},754 V796 Z`}
              fill="#ffd97d"
              opacity="0.16"
            />
            <circle cx={cx} cy="734" r="3" fill="#ffe9a8" opacity="0.85" />
          </g>
        ))}

        {/* Left & right velvet theater curtains with golden tiebacks */}
        <g>
          <path d="M0,0 H118 Q104,250 70,475 Q92,630 104,796 H0 Z" fill="#211b63" />
          <path d="M36,0 Q30,240 24,475 Q34,630 42,796" fill="none" stroke="#141042" strokeWidth="5" opacity="0.55" />
          <path d="M76,0 Q66,240 48,475 Q64,630 74,796" fill="none" stroke="#352d8f" strokeWidth="4" opacity="0.5" />
          <path d="M0,465 Q38,482 72,474" fill="none" stroke="var(--gold)" strokeWidth="5" strokeLinecap="round" />
          <circle cx="70" cy="476" r="6" style={{ fill: 'var(--gold)' }} />
          <path d="M66,482 L63,506 H77 L74,482 Z" style={{ fill: 'var(--gold)' }} />

          <path d="M1440,0 H1322 Q1336,250 1370,475 Q1348,630 1336,796 H1440 Z" fill="#211b63" />
          <path d="M1404,0 Q1410,240 1416,475 Q1406,630 1398,796" fill="none" stroke="#141042" strokeWidth="5" opacity="0.55" />
          <path d="M1364,0 Q1374,240 1392,475 Q1376,630 1366,796" fill="none" stroke="#352d8f" strokeWidth="4" opacity="0.5" />
          <path d="M1440,465 Q1402,482 1368,474" fill="none" stroke="var(--gold)" strokeWidth="5" strokeLinecap="round" />
          <circle cx="1370" cy="476" r="6" style={{ fill: 'var(--gold)' }} />
          <path d="M1366,482 L1363,506 H1377 L1374,482 Z" style={{ fill: 'var(--gold)' }} />
        </g>

        {/* Curved theater stage apron & warm glowing footlights */}
        <path d="M0,794 Q720,762 1440,794 V826 H0 Z" style={{ fill: v('--night-950') }} />
        <path d="M0,794 Q720,762 1440,794" fill="none" stroke="var(--gold)" strokeWidth="3.5" opacity="0.8" />
        <path d="M0,810 Q720,778 1440,810 V900 H0 Z" fill="url(#groundGeneral)" />

        {FOOTLIGHTS.map((fl, i) => (
          <g key={i} transform={`translate(${fl.x.toFixed(1)},${fl.y.toFixed(1)})`}>
            <circle cx="0" cy="-2" r="18" fill="#ffd97d" opacity="0.22" />
            <path d="M-10,2 A10,8 0 0 1 10,2 Z" style={{ fill: v('--night-800') }} />
            <circle cx="0" cy="0" r="4.5" fill="#fff3bd" />
          </g>
        ))}
      </svg>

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

/* ---------- New Year's Eve (untouched skyscraper skyline & fireworks) ---------- */

const BURSTS = [
  { left: 18, top: 14, size: 190, color: '#ffd166', delay: 0 },
  { left: 74, top: 12, size: 210, color: '#ff7ac8', delay: 2.2 },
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
    }
    return list;
  }, []);

  return (
    <div className="theme-scene" data-scene="newyear" aria-hidden="true">
      <Stars count={36} seed={5} />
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
      <svg className="scene-land" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="groundNewYear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: v('--scene-ground-top') }} />
            <stop offset="1" style={{ stopColor: v('--scene-ground-bottom') }} />
          </linearGradient>
        </defs>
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
        <path d="M0,772 Q360,742 720,768 T1440,760 V900 H0Z" style={{ fill: v('--scene-hill-3') }} />
        <path d="M0,812 Q300,782 640,806 T1440,800 V900 H0Z" fill="url(#groundNewYear)" />
      </svg>
    </div>
  );
}

/* ---------- Eid: Moorish Palace Skyline, Horseshoe-Arch Colonnade & Date Palms ---------- */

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

const EID_BAYS = Array.from({ length: 12 }, (_, i) => i * 120);
const MERLONS = Array.from({ length: 48 }, (_, i) => i * 30);

function OnionDome({ cx, base, r }) {
  return (
    <g>
      <path
        d={`M${cx - r},${base} C${cx - r * 1.12},${base - r * 0.85} ${cx - r * 0.35},${base - r * 1.35} ${cx},${base - r * 1.6} C${cx + r * 0.35},${base - r * 1.35} ${cx + r * 1.12},${base - r * 0.85} ${cx + r},${base} Z`}
      />
      <rect x={cx - 1.5} y={base - r * 1.6 - 24} width="3" height="26" />
      <circle cx={cx} cy={base - r * 1.6 - 26} r="4" />
    </g>
  );
}

function Minaret({ cx, base, h }) {
  const top = base - h;
  return (
    <g>
      <rect x={cx - 13} y={top + 48} width="26" height={h - 48} />
      <rect x={cx - 18} y={top + 46} width="36" height="7" rx="2" />
      <rect x={cx - 10} y={top + 14} width="20" height="34" />
      <path d={`M${cx - 12},${top + 14} Q${cx},${top - 16} ${cx + 12},${top + 14} Z`} />
      <rect x={cx - 1} y={top - 26} width="2" height="16" />
      <rect x={cx - 3.5} y={top + 24} width="7" height="14" rx="3.5" fill="#ffe89e" opacity="0.8" />
      <rect x={cx - 4} y={top + 74} width="8" height="18" rx="4" fill="#ffe89e" opacity="0.7" />
    </g>
  );
}

function DatePalm({ x, base, h, lean = 16 }) {
  const cx = x + lean;
  const cy = base - h;
  const fronds = [
    [-76, -10, -42, -32],
    [-64, 24, -36, -6],
    [-34, -44, -18, -32],
    [34, -42, 18, -30],
    [68, 20, 38, -8],
    [78, -12, 42, -34],
  ];
  return (
    <g fill="#042926">
      <path d={`M${x - 7},${base} Q${x + lean * 0.4},${base - h * 0.5} ${cx - 3},${cy} H${cx + 4} Q${x + lean * 0.4 + 8},${base - h * 0.5} ${x + 8},${base} Z`} />
      {fronds.map(([dx, dy, qx, qy], i) => (
        <path
          key={i}
          d={`M${cx},${cy} Q${cx + qx},${cy + qy} ${cx + dx},${cy + dy} Q${cx + qx * 0.85},${cy + qy + 12} ${cx},${cy + 5} Z`}
        />
      ))}
    </g>
  );
}

function EidScene() {
  return (
    <div className="theme-scene" data-scene="eid" aria-hidden="true">
      <Stars count={32} seed={9} />
      <svg className="scene-crescent" viewBox="-20 -20 140 140">
        <defs>
          <radialGradient id="crescentHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f4c05a" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#f4c05a" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#f4c05a" stopOpacity="0" />
          </radialGradient>
          <mask id="crescentMask">
            <rect x="-20" y="-20" width="140" height="140" fill="#fff" />
            <circle cx="64" cy="42" r="36" fill="#000" />
          </mask>
        </defs>
        <circle cx="46" cy="52" r="66" fill="url(#crescentHalo)" />
        <circle cx="46" cy="52" r="40" mask="url(#crescentMask)" style={{ fill: 'var(--gold)' }} />
      </svg>
      <div className="scene-lanterns">
        {LANTERNS.map((l, i) => {
          const w = l.size + 16;
          const h = l.len + l.size * 1.3;
          return (
            <svg
              key={i}
              className="scene-lantern-item"
              viewBox={`0 0 ${w} ${h}`}
              style={{
                left: `${(l.x / 1440) * 100}%`,
                width: `${(w / 1440) * 100}vw`,
                minWidth: `${w * 0.62}px`,
                maxWidth: `${w}px`,
                animationDelay: `${l.delay}s`,
              }}
            >
              <Lantern x={w / 2} len={l.len} size={l.size} color={l.color} />
            </svg>
          );
        })}
      </div>

      <svg className="scene-land" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="groundEid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: v('--scene-ground-top') }} />
            <stop offset="1" style={{ stopColor: v('--scene-ground-bottom') }} />
          </linearGradient>
          <linearGradient id="eidArchGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffd97d" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#f4c05a" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* Distant stepped palace skyline, domes & minarets (flat horizon, zero hills) */}
        <g fill="#0e685e">
          <rect x="0" y="654" width="470" height="146" />
          <rect x="970" y="654" width="470" height="146" />
          <rect x="470" y="678" width="500" height="122" />
          {MERLONS.map((mx) => {
            const y = mx >= 470 && mx < 960 ? 668 : 644;
            return <rect key={mx} x={mx + 4} y={y} width="16" height="12" rx="2" />;
          })}
          <OnionDome cx={225} base={654} r={54} />
          <OnionDome cx={345} base={654} r={36} />
          <OnionDome cx={1105} base={654} r={38} />
          <OnionDome cx={1225} base={654} r={56} />
          <Minaret cx={126} base={654} h={175} />
          <Minaret cx={426} base={654} h={148} />
          <Minaret cx={1018} base={654} h={152} />
          <Minaret cx={1336} base={654} h={182} />
        </g>

        {/* Warm lantern-lit interior glow behind colonnade arches */}
        <rect x="0" y="700" width="1440" height="96" fill="url(#eidArchGlow)" />

        {/* Moorish pointed horseshoe-arch colonnade (riwaq) */}
        <g fill="#08453f">
          <rect x="0" y="688" width="1440" height="10" />
          {EID_BAYS.map((bx, idx) => (
            <g key={bx}>
              <path
                d={`M${bx},696 H${bx + 120} V796 H${bx + 104} V748 C${bx + 110},722 ${bx + 82},708 ${bx + 60},702 C${bx + 38},708 ${bx + 10},722 ${bx + 16},748 V796 H${bx} Z`}
              />
              {idx % 2 === 0 && (
                <g>
                  <line x1={bx + 60} y1="704" x2={bx + 60} y2="726" stroke="#f4c05a" strokeWidth="1.5" opacity="0.7" />
                  <circle cx={bx + 60} cy="731" r="4.5" fill="#fff3bd" opacity="0.85" />
                </g>
              )}
            </g>
          ))}
        </g>
        <line x1="0" y1="696" x2="1440" y2="696" stroke="var(--gold)" strokeWidth="2" opacity="0.45" />

        {/* Framing date-palm silhouettes on the edges */}
        <DatePalm x={48} base={798} h={210} lean={18} />
        <DatePalm x={138} base={798} h={148} lean={24} />
        <DatePalm x={1396} base={798} h={220} lean={-18} />
        <DatePalm x={1306} base={798} h={152} lean={-22} />

        {/* Flat marble courtyard terrace & geometric border */}
        <rect x="0" y="794" width="1440" height="14" fill="#052e2a" />
        <line x1="0" y1="795" x2="1440" y2="795" stroke="var(--gold)" strokeWidth="2" opacity="0.55" />
        <rect x="0" y="806" width="1440" height="94" fill="url(#groundEid)" />
      </svg>
    </div>
  );
}

/* ---------- Valentine's Day: Billowing Cloudscape, Rose Gazebo & Parisian Promenade ---------- */

const HEART_PATH = 'M12 21s-7.5-4.6-9.6-9.2C.8 8 3 4.5 6.6 4.5c2 0 3.6 1.1 5.4 3 1.8-1.9 3.4-3 5.4-3 3.6 0 5.8 3.5 4.2 7.3C19.5 16.4 12 21 12 21z';
const HEART_COLORS = ['#ffffff', '#ffc2d1', '#ff8fab', '#ffd6e0'];

const BACK_CLOUDS = [
  [50, 680, 95], [165, 650, 110], [295, 690, 90], [420, 668, 105],
  [560, 705, 95], [700, 685, 100], [845, 665, 110], [980, 695, 95],
  [1115, 655, 115], [1260, 675, 105], [1395, 650, 110],
];
const FRONT_CLOUDS = [
  [0, 735, 80], [105, 718, 92], [225, 742, 78], [340, 720, 88],
  [465, 745, 82], [595, 728, 86], [725, 746, 80], [855, 724, 90],
  [985, 742, 82], [1105, 718, 94], [1235, 736, 85], [1365, 716, 92], [1440, 735, 76],
];
const BALUSTERS = Array.from({ length: 48 }, (_, i) => 15 + i * 30);
const STREETLAMPS = [305, 625, 985, 1365];

function StreetLamp({ x }) {
  return (
    <g>
      <rect x={x - 10} y="750" width="20" height="52" rx="2" fill="#59133b" />
      <rect x={x - 3.5} y="626" width="7" height="128" fill="#59133b" />
      <path d={`M${x},646 Q${x + 26},624 ${x + 30},644`} fill="none" stroke="#59133b" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx={x + 30} cy="654" r="28" fill="#ffd6e5" opacity="0.24" />
      <polygon points={`${x + 21},644 ${x + 39},644 ${x + 36},664 ${x + 24},664`} fill="#fff5f8" stroke="#59133b" strokeWidth="2.5" />
      <path d={`M${x + 19},644 L${x + 30},634 L${x + 41},644 Z`} fill="#59133b" />
    </g>
  );
}

function ValentineScene() {
  const hearts = useMemo(() => {
    const r = seeded(77);
    return Array.from({ length: 8 }, (_, i) => ({
      left: r() * 100,
      size: 12 + r() * 24,
      dur: 13 + r() * 12,
      delay: -r() * 22,
      sway: 14 + r() * 40,
      color: HEART_COLORS[i % HEART_COLORS.length],
      o: 0.35 + r() * 0.5,
    }));
  }, []);

  return (
    <div className="theme-scene" data-scene="valentine" aria-hidden="true">
      <Stars count={24} seed={42} />
      <div className="scene-moon" />

      <svg className="scene-land" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="groundValentine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: v('--scene-ground-top') }} />
            <stop offset="1" style={{ stopColor: v('--scene-ground-bottom') }} />
          </linearGradient>
        </defs>

        {/* Billowing scalloped cloud banks */}
        <g fill="#c9508a" opacity="0.72">
          {BACK_CLOUDS.map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} />
          ))}
          <rect x="0" y="690" width="1440" height="115" />
        </g>
        <g fill="#e474a7" opacity="0.82">
          {FRONT_CLOUDS.map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} />
          ))}
          <rect x="0" y="738" width="1440" height="68" />
        </g>

        {/* Left: Ornate wrought-iron domed garden love gazebo */}
        <g fill="#691846">
          <rect x="56" y="788" width="168" height="14" rx="2" />
          <rect x="72" y="666" width="8" height="124" />
          <rect x="108" y="666" width="7" height="124" />
          <rect x="165" y="666" width="7" height="124" />
          <rect x="200" y="666" width="8" height="124" />
          <path d="M76,704 A18,18 0 0 1 112,704 V668 H76 Z" />
          <path d="M112,712 A28,28 0 0 1 168,712 V668 H112 Z" />
          <path d="M168,704 A18,18 0 0 1 204,704 V668 H168 Z" />
          <rect x="62" y="660" width="156" height="10" rx="4" />
          <path d="M68,662 C68,596 212,596 212,662 Z" />
          <rect x="138" y="586" width="4" height="26" />
          <path d={HEART_PATH} transform="translate(128,568) scale(1)" fill="#ffc2d1" />
          <circle cx="140" cy="702" r="18" fill="#ffd6e5" opacity="0.3" />
          <circle cx="140" cy="702" r="5" fill="#fff5f8" />
        </g>

        {/* Right: Rose-trellis garden archways */}
        <g fill="none" stroke="#691846" strokeWidth="7">
          <path d="M1160,800 V708 A46,46 0 0 1 1252,708 V800" />
          <path d="M1236,800 V692 A54,54 0 0 1 1344,692 V800" />
        </g>
        <g fill="#ff8fab">
          <circle cx="1162" cy="712" r="6" />
          <circle cx="1206" cy="662" r="7" />
          <circle cx="1290" cy="638" r="7.5" />
          <circle cx="1344" cy="696" r="6.5" />
          <circle cx="1248" cy="684" r="6" fill="#ffc2d1" />
        </g>

        {/* Parisian wrought-iron balustrade railing & glowing streetlamps across promenade */}
        <g fill="#59133b">
          <rect x="0" y="758" width="1440" height="5" />
          <rect x="0" y="792" width="1440" height="10" />
          {BALUSTERS.map((bx) => (
            <g key={bx}>
              <rect x={bx} y="762" width="3.5" height="31" />
              <circle cx={bx + 1.75} cy="777" r="4" fill="none" stroke="#59133b" strokeWidth="2" />
            </g>
          ))}
        </g>
        {STREETLAMPS.map((lx) => (
          <StreetLamp key={lx} x={lx} />
        ))}

        {/* Flat blush stone promenade */}
        <rect x="0" y="800" width="1440" height="8" fill="#470e2e" />
        <rect x="0" y="806" width="1440" height="94" fill="url(#groundValentine)" />
      </svg>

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

/* ---------- Other: Twilight Festival Fairground (Ferris Wheel, Big-Top Tents & Bunting) ---------- */

const WHEEL_SPOKES = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12);
const BUNTING_COLORS = ['#ffb703', '#7ad7c4', '#ff6b8b', '#ffffff'];
const ORB_COLORS = ['#ffb703', '#ffd6a5', '#7ad7c4', '#ff9ebb'];

function BuntingGarland({ x1, y1, qx, qy, x2, y2, count = 9 }) {
  const flags = Array.from({ length: count }, (_, i) => {
    const t = (i + 0.8) / (count + 0.6);
    const mt = 1 - t;
    const fx = mt * mt * x1 + 2 * mt * t * qx + t * t * x2;
    const fy = mt * mt * y1 + 2 * mt * t * qy + t * t * y2;
    return { fx, fy, color: BUNTING_COLORS[i % BUNTING_COLORS.length] };
  });

  return (
    <g>
      <path d={`M${x1},${y1} Q${qx},${qy} ${x2},${y2}`} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
      {flags.map((f, i) => (
        <polygon
          key={i}
          points={`${f.fx - 9},${f.fy} ${f.fx + 9},${f.fy} ${f.fx},${f.fy + 20}`}
          fill={f.color}
          opacity="0.92"
        />
      ))}
    </g>
  );
}

function OtherScene() {
  const orbs = useMemo(() => {
    const r = seeded(91);
    return Array.from({ length: 8 }, (_, i) => ({
      left: r() * 100,
      size: 8 + r() * 16,
      dur: 14 + r() * 12,
      delay: -r() * 24,
      sway: 18 + r() * 44,
      color: ORB_COLORS[i % ORB_COLORS.length],
      o: 0.25 + r() * 0.4,
    }));
  }, []);

  return (
    <div className="theme-scene" data-scene="other" aria-hidden="true">
      <Stars count={28} seed={19} />

      <svg className="scene-land" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="groundOther" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: v('--scene-ground-top') }} />
            <stop offset="1" style={{ stopColor: v('--scene-ground-bottom') }} />
          </linearGradient>
        </defs>

        {/* Top corner festival pennant bunting */}
        <BuntingGarland x1={-10} y1={74} qx={185} qy={152} x2={395} y2={16} />
        <BuntingGarland x1={1045} y1={16} qx={1255} qy={152} x2={1450} y2={74} />

        {/* Left: Grand illuminated Ferris wheel */}
        <g>
          <circle cx="215" cy="608" r="168" fill="#ffb703" opacity="0.08" />
          <g>
            <circle cx="215" cy="608" r="144" fill="none" stroke="var(--gold)" strokeWidth="4" />
            <circle cx="215" cy="608" r="116" fill="none" stroke="#ff9ebb" strokeWidth="2" opacity="0.65" />
            {WHEEL_SPOKES.map((a, i) => {
              const gx = 215 + Math.cos(a) * 144;
              const gy = 608 + Math.sin(a) * 144;
              return (
                <g key={i}>
                  <line x1="215" y1="608" x2={gx} y2={gy} stroke="var(--gold)" strokeWidth="2" opacity="0.6" />
                  <circle cx={gx} cy={gy} r="10" fill={BUNTING_COLORS[i % BUNTING_COLORS.length]} />
                  <circle cx={gx} cy={gy} r="4.5" fill="#fff8dc" />
                </g>
              );
            })}
          </g>
          {/* Stationary A-frame support legs & hub */}
          <path d="M132,798 L215,608 L298,798" fill="none" stroke="var(--night-900)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="215" cy="608" r="15" style={{ fill: 'var(--night-800)' }} stroke="var(--gold)" strokeWidth="4" />
        </g>

        {/* Left-mid smaller striped pavilion tent */}
        <g>
          <rect x="415" y="728" width="130" height="70" style={{ fill: v('--night-800') }} />
          <path d="M402,728 Q454,704 480,664 Q506,704 558,728 Z" style={{ fill: v('--night-700') }} />
          <path d="M446,728 Q468,698 480,664 Q492,698 514,728 Z" style={{ fill: v('--red') }} />
          <line x1="480" y1="638" x2="480" y2="666" stroke="var(--gold)" strokeWidth="3" />
          <polygon points="480,638 504,645 480,652" fill="#7ad7c4" />
          <rect x="462" y="746" width="36" height="52" rx="18" fill="#ffd97d" opacity="0.45" />
        </g>

        {/* Midway string-light poles across flat fairground */}
        <g>
          {[580, 740, 900, 1040].map((px) => (
            <rect key={px} x={px - 2} y="724" width="4" height="74" style={{ fill: v('--night-900') }} />
          ))}
          <path d="M580,728 Q660,756 740,728 Q820,756 900,728 Q970,752 1040,728" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.8" />
          {[620, 660, 700, 780, 820, 860, 935, 970, 1005].map((lx, i) => (
            <circle key={lx} cx={lx} cy={i % 3 === 1 ? 743 : 738} r="4" fill="#ffe89e" />
          ))}
        </g>

        {/* Right: Grand striped carnival Big-Top marquee tent */}
        <g>
          <rect x="1076" y="724" width="292" height="74" style={{ fill: v('--night-800') }} />
          <path d="M1056,724 Q1125,688 1156,626 L1288,644 Q1322,692 1388,724 Z" style={{ fill: v('--night-700') }} />
          <path d="M1112,724 Q1142,678 1156,626 L1196,632 Q1190,680 1176,724 Z" style={{ fill: v('--red') }} />
          <path d="M1238,724 Q1258,682 1288,644 L1326,684 Q1340,706 1352,724 Z" style={{ fill: v('--red') }} />
          {/* Scalloped gold awning valance */}
          <rect x="1062" y="722" width="320" height="8" rx="4" style={{ fill: 'var(--gold)' }} />
          {/* Warm glowing tent entrance */}
          <path d="M1194,798 L1216,740 L1238,798 Z" fill="#ffd97d" opacity="0.65" />
          {/* Tent peak flags */}
          <line x1="1156" y1="596" x2="1156" y2="628" stroke="var(--gold)" strokeWidth="3" />
          <polygon points="1156,596 1184,604 1156,612" style={{ fill: 'var(--gold)' }} />
          <line x1="1288" y1="616" x2="1288" y2="646" stroke="var(--gold)" strokeWidth="3" />
          <polygon points="1288,616 1312,623 1288,630" fill="#ff6b8b" />
        </g>

        {/* Flat fairground boardwalk */}
        <rect x="0" y="796" width="1440" height="10" style={{ fill: v('--night-950') }} />
        <line x1="0" y1="797" x2="1440" y2="797" stroke="var(--gold)" strokeWidth="2" opacity="0.65" />
        <rect x="0" y="805" width="1440" height="95" fill="url(#groundOther)" />
      </svg>

      {/* Soft rising festival bokeh orbs */}
      <div className="scene-snow">
        {orbs.map((o, i) => (
          <span
            key={i}
            className="festival-orb"
            style={{
              left: `${o.left}%`,
              width: `${o.size}px`,
              height: `${o.size}px`,
              background: o.color,
              opacity: o.o,
              animationDuration: `${o.dur}s`,
              animationDelay: `${o.delay}s`,
              '--sway': `${o.sway}px`,
            }}
          />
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
    case 'other':     return <OtherScene key="other" />;
    default:          return <GeneralScene key="general" />;
  }
}

export default React.memo(ThemeScene);
