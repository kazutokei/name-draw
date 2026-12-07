import React from 'react';

/*
  Hero illustration for every occasion except Christmas (which keeps the
  cat-with-gifts artwork). A shared stack of gift boxes, tinted by the theme,
  plus a small decoration chosen per occasion.
*/

const SPARKLE = 'M0,-12 Q2,-2 12,0 Q2,2 0,12 Q-2,2 -12,0 Q-2,-2 0,-12Z';
const HEART = 'M0 14s-18-11-23-22C-27-17-22-26-14-26c5 0 9 3 14 8 5-5 9-8 14-8 8 0 13 9 9 18C18 3 0 14 0 14z';

function Sparkle({ x, y, s = 1, color = 'var(--gold)', delay = 0 }) {
  // Position on the outer <g>; pulse on the inner path so the CSS animation
  // doesn't overwrite the SVG transform.
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path
        d={SPARKLE}
        style={{ fill: color, transformBox: 'fill-box', transformOrigin: 'center', animation: `sparklePulse 2.6s ease-in-out ${delay}s infinite` }}
      />
    </g>
  );
}

function Bow({ cx, cy, s = 1 }) {
  return (
    <g transform={`translate(${cx},${cy}) scale(${s})`} style={{ fill: 'var(--gold)' }}>
      <path d="M0,0 C-10,-34 -48,-34 -40,-14 C-36,-2 -14,0 0,0Z" />
      <path d="M0,0 C10,-34 48,-34 40,-14 C36,-2 14,0 0,0Z" />
      <circle cx="0" cy="-2" r="8" style={{ fill: 'var(--red)' }} />
    </g>
  );
}

function Gifts() {
  return (
    <g>
      <ellipse cx="200" cy="326" rx="170" ry="14" fill="#000" opacity="0.14" />

      {/* left box */}
      <rect x="38" y="246" width="104" height="80" rx="6" style={{ fill: 'var(--red)' }} />
      <rect x="30" y="228" width="120" height="26" rx="6" style={{ fill: 'var(--red-dark)' }} />
      <rect x="82" y="228" width="16" height="98" style={{ fill: 'var(--gold)' }} />
      <Bow cx={90} cy={228} s={0.62} />

      {/* centre box */}
      <rect x="132" y="168" width="146" height="158" rx="8" style={{ fill: 'var(--night-600)' }} />
      <rect x="122" y="144" width="166" height="38" rx="8" style={{ fill: 'var(--night-700)' }} />
      <rect x="194" y="144" width="22" height="182" style={{ fill: 'var(--gold)' }} />
      <Bow cx={205} cy={144} s={1} />

      {/* right box */}
      <rect x="276" y="240" width="96" height="86" rx="6" style={{ fill: 'var(--gold)' }} />
      <rect x="268" y="222" width="112" height="26" rx="6" style={{ fill: 'var(--night-700)', opacity: 0.9 }} />
      <rect x="318" y="222" width="16" height="104" style={{ fill: 'var(--red)' }} />
      <Bow cx={326} cy={222} s={0.6} />
    </g>
  );
}

function Flute({ x, y, rot, fill = '#ffe9a8' }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <path d="M-13,-52 L13,-52 L9,12 Q0,22 -9,12 Z" fill="#ffffff" opacity="0.85" />
      <path d="M-11,-30 L11,-30 L9,12 Q0,22 -9,12 Z" fill={fill} opacity="0.9" />
      <rect x="-2" y="18" width="4" height="26" fill="#ffffff" opacity="0.85" />
      <rect x="-14" y="42" width="28" height="5" rx="2.5" fill="#ffffff" opacity="0.85" />
    </g>
  );
}

function Decoration({ occasion }) {
  switch (occasion) {
    case 'newyear':
      return (
        <g>
          <Flute x={150} y={86} rot={-18} />
          <Flute x={250} y={86} rot={18} fill="#ffc2e2" />
          <Sparkle x={200} y={44} s={1.5} delay={0.2} />
          <Sparkle x={86} y={70} s={1} color="#ffffff" delay={0.9} />
          <Sparkle x={320} y={62} s={1.1} color="#ffffff" delay={1.5} />
          <Sparkle x={52} y={150} s={0.8} delay={1.1} />
          <Sparkle x={352} y={150} s={0.9} delay={0.5} />
        </g>
      );
    case 'eid':
      return (
        <g>
          <path
            d="M236,40 A38,38 0 1 0 266,104 A30,30 0 1 1 236,40Z"
            transform="translate(-30,-12)"
            style={{ fill: 'var(--gold)' }}
          />
          <Sparkle x={258} y={58} s={0.8} color="#ffffff" delay={0.4} />
          <g style={{ transformOrigin: '88px 0px', animation: 'lanternSway 4.8s ease-in-out infinite alternate' }}>
            <line x1="88" y1="0" x2="88" y2="44" stroke="var(--gold)" strokeWidth="2" />
            <rect x="74" y="44" width="28" height="8" rx="2" style={{ fill: 'var(--gold)' }} />
            <path d="M76,52 Q66,84 78,104 L98,104 Q110,84 100,52Z" fill="#e8553d" />
            <ellipse cx="88" cy="80" rx="8" ry="16" fill="#fff3bd" opacity="0.75" />
            <rect x="76" y="104" width="24" height="6" rx="2" style={{ fill: 'var(--gold)' }} />
          </g>
          <Sparkle x={330} y={110} s={1} delay={1} />
          <Sparkle x={150} y={60} s={0.7} color="#ffffff" delay={1.6} />
        </g>
      );
    case 'valentine':
      return (
        <g>
          <path d={HEART} transform="translate(200,96) scale(2.1)" style={{ fill: 'var(--red)' }} />
          <path d={HEART} transform="translate(96,70) scale(0.9)" fill="#ffc2d1" />
          <path d={HEART} transform="translate(308,58) scale(0.75)" fill="#ffffff" opacity="0.9" />
          <path d={HEART} transform="translate(332,128) scale(0.55)" fill="#ffc2d1" />
          <path d={HEART} transform="translate(64,136) scale(0.5)" fill="#ffffff" opacity="0.9" />
        </g>
      );
    default:
      return (
        <g>
          <Sparkle x={200} y={60} s={1.6} delay={0.1} />
          <Sparkle x={104} y={92} s={1} color="#ffffff" delay={0.8} />
          <Sparkle x={306} y={86} s={1.2} color="#ffffff" delay={1.4} />
          <circle cx="62" cy="120" r="7" style={{ fill: 'var(--red)' }} />
          <circle cx="346" cy="128" r="8" style={{ fill: 'var(--gold)' }} />
          <rect x="140" y="106" width="14" height="6" rx="3" transform="rotate(-30 147 109)" style={{ fill: 'var(--gold)' }} />
          <rect x="258" y="112" width="14" height="6" rx="3" transform="rotate(25 265 115)" style={{ fill: 'var(--red)' }} />
        </g>
      );
  }
}

function ThemeHero({ occasion = 'exchange' }) {
  return (
    <svg
      className="hero-image"
      viewBox="0 0 400 360"
      aria-hidden="true"
      style={{ maxWidth: '440px' }}
    >
      <Decoration occasion={occasion} />
      <Gifts />
    </svg>
  );
}

export default ThemeHero;
