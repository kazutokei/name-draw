import React from 'react';

/*
  Hero illustration for every occasion. Each celebration gets its own distinct,
  lightweight inline SVG scene tinted by the active CSS theme tokens.
*/

const SPARKLE = 'M0,-12 Q2,-2 12,0 Q2,2 0,12 Q-2,2 -12,0 Q-2,-2 0,-12Z';
const HEART = 'M0 14s-18-11-23-22C-27-17-22-26-14-26c5 0 9 3 14 8 5-5 9-8 14-8 8 0 13 9 9 18C18 3 0 14 0 14z';

function Sparkle({ x, y, s = 1, color = 'var(--gold)', delay = 0 }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path
        d={SPARKLE}
        style={{
          fill: color,
          transformBox: 'fill-box',
          transformOrigin: 'center',
          animation: `sparklePulse 2.6s ease-in-out ${delay}s infinite`,
        }}
      />
    </g>
  );
}

/* ---------- Gift Exchange: Name-draw glass bowl & floating golden ticket ---------- */

function ExchangeHero() {
  return (
    <g>
      <defs>
        <linearGradient id="bowlGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
          <stop offset="50%" stopColor="#d9d5ff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.28" />
        </linearGradient>
      </defs>

      <ellipse cx="200" cy="328" rx="134" ry="13" fill="#000" opacity="0.16" />

      {/* Back rim of bowl */}
      <ellipse cx="200" cy="184" rx="88" ry="18" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.45)" strokeWidth="3" />

      {/* Folded name slips inside the bowl */}
      <g>
        <g transform="translate(152,276) rotate(-18)">
          <rect x="-26" y="-14" width="52" height="28" rx="5" style={{ fill: 'var(--red)' }} />
          <line x1="-22" y1="0" x2="22" y2="0" stroke="#ffffff" strokeWidth="2" opacity="0.3" />
        </g>
        <g transform="translate(238,282) rotate(14)">
          <rect x="-26" y="-14" width="52" height="28" rx="5" fill="#7ad7c4" />
          <line x1="-22" y1="0" x2="22" y2="0" stroke="#12102e" strokeWidth="2" opacity="0.2" />
        </g>
        <g transform="translate(198,292) rotate(-4)">
          <rect x="-28" y="-14" width="56" height="28" rx="5" style={{ fill: 'var(--gold)' }} />
          <line x1="-24" y1="0" x2="24" y2="0" stroke="#5a3d00" strokeWidth="2" opacity="0.25" />
        </g>
        <g transform="translate(142,240) rotate(22)">
          <rect x="-25" y="-13" width="50" height="26" rx="5" fill="#ffffff" />
          <line x1="-18" y1="-2" x2="14" y2="-2" stroke="#5750c8" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
        </g>
        <g transform="translate(248,244) rotate(-20)">
          <rect x="-25" y="-13" width="50" height="26" rx="5" style={{ fill: 'var(--night-600)' }} />
          <line x1="-20" y1="0" x2="20" y2="0" stroke="#ffffff" strokeWidth="2" opacity="0.3" />
        </g>
        <g transform="translate(196,256) rotate(8)">
          <rect x="-26" y="-14" width="52" height="28" rx="5" style={{ fill: 'var(--red)' }} />
          <line x1="-18" y1="0" x2="18" y2="0" stroke="#ffffff" strokeWidth="2" opacity="0.35" />
        </g>
        <g transform="translate(212,224) rotate(-11)">
          <rect x="-26" y="-13" width="52" height="26" rx="5" style={{ fill: 'var(--gold)' }} />
          <line x1="-16" y1="0" x2="16" y2="0" stroke="#5a3d00" strokeWidth="2" opacity="0.25" />
        </g>
      </g>

      {/* Translucent glass bowl shell */}
      <path
        d="M112,184 C90,236 104,316 200,322 C296,316 310,236 288,184 A88,18 0 0 1 112,184 Z"
        fill="url(#bowlGlass)"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="3"
      />
      <path d="M112,184 A88,18 0 0 0 288,184" fill="none" stroke="#ffffff" strokeWidth="3.5" opacity="0.7" />
      <path d="M126,210 C116,248 124,284 148,300" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" opacity="0.32" />
      <circle cx="270" cy="236" r="5" fill="#ffffff" opacity="0.28" />

      {/* Stray folded slip resting beside the bowl */}
      <g transform="translate(314,306) rotate(14)">
        <rect x="-22" y="-11" width="44" height="22" rx="4" fill="#ffffff" />
        <rect x="-14" y="-3" width="20" height="3.5" rx="2" style={{ fill: 'var(--night-600)', opacity: 0.45 }} />
        <rect x="-14" y="3" width="12" height="3" rx="1.5" style={{ fill: 'var(--red)', opacity: 0.6 }} />
      </g>

      {/* Picked golden name ticket floating above the bowl */}
      <g className="hero-float" style={{ animationDelay: '0s' }}>
        <circle cx="200" cy="100" r="56" style={{ fill: 'var(--gold)' }} opacity="0.14" />
        <g transform="translate(200,100) rotate(-8)">
          <path
            d="M-58,-30 H58 V-10 A10,10 0 0 0 58,10 V30 H-58 V10 A10,10 0 0 0 -58,-10 Z"
            style={{ fill: 'var(--gold)' }}
          />
          <rect
            x="-46" y="-21" width="92" height="42" rx="4"
            fill="none" stroke="var(--gold-ink)" strokeWidth="2" strokeDasharray="4 4" opacity="0.35"
          />
          <circle cx="-24" cy="0" r="12" style={{ fill: 'var(--red)' }} />
          <path d={SPARKLE} transform="translate(-24,0) scale(0.62)" fill="#ffffff" />
          <rect x="-4" y="-8" width="40" height="6" rx="3" style={{ fill: 'var(--gold-ink)' }} opacity="0.65" />
          <rect x="-4" y="4" width="28" height="5" rx="2.5" style={{ fill: 'var(--gold-ink)' }} opacity="0.4" />
        </g>
      </g>

      {/* Sparkles & festive confetti */}
      <Sparkle x={200} y={32} s={1.35} delay={0.1} />
      <Sparkle x={100} y={84} s={0.95} color="#ffffff" delay={0.8} />
      <Sparkle x={306} y={76} s={1.1} color="#ffffff" delay={1.4} />
      <circle cx="72" cy="152" r="6" style={{ fill: 'var(--red)' }} />
      <circle cx="334" cy="156" r="7" fill="#7ad7c4" />
      <rect x="86" y="206" width="12" height="5" rx="2.5" transform="rotate(-28 92 208)" style={{ fill: 'var(--gold)' }} />
      <rect x="308" y="200" width="12" height="5" rx="2.5" transform="rotate(24 314 202)" style={{ fill: 'var(--red)' }} />
    </g>
  );
}

/* ---------- New Year's Eve: Midnight countdown clock & champagne pop ---------- */

function NewYearHero() {
  const ticks = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <g>
      <ellipse cx="200" cy="328" rx="158" ry="13" fill="#000" opacity="0.18" />

      {/* Left: tilted champagne bottle */}
      <g transform="translate(88,256) rotate(-24)">
        <rect x="-24" y="-36" width="48" height="92" rx="14" fill="#1b4332" />
        <path d="M-24,-22 C-24,-46 -11,-54 -9,-86 H9 C11,-54 24,-46 24,-22 Z" fill="#1b4332" />
        <path d="M-10,-86 H10 L11,-54 H-11 Z" style={{ fill: 'var(--gold)' }} />
        <rect x="-11" y="-92" width="22" height="7" rx="3" style={{ fill: 'var(--gold)' }} />
        <rect x="-20" y="-8" width="40" height="34" rx="4" fill="#fff8e6" />
        <rect x="-13" y="2" width="26" height="4" rx="2" style={{ fill: 'var(--gold-ink)' }} opacity="0.5" />
        <path d={SPARKLE} transform="translate(0,15) scale(0.55)" style={{ fill: 'var(--red)' }} />
        <rect x="-16" y="-26" width="5" height="66" rx="2.5" fill="#ffffff" opacity="0.18" />
      </g>

      {/* Popped cork & fizzing bubbles */}
      <g className="hero-float" style={{ animationDelay: '-0.6s' }}>
        <g transform="translate(46,122) rotate(-36)">
          <rect x="-8" y="-12" width="16" height="14" rx="4" fill="#e6b87d" />
          <rect x="-6" y="0" width="12" height="10" rx="2" fill="#c9965b" />
        </g>
        <circle cx="62" cy="146" r="4" style={{ fill: 'var(--gold)' }} />
        <circle cx="76" cy="134" r="3" fill="#ffffff" opacity="0.85" />
        <circle cx="52" cy="160" r="2.5" fill="#ffc2e2" />
        <circle cx="92" cy="122" r="4.5" style={{ fill: 'var(--gold)' }} opacity="0.8" />
      </g>

      {/* Center: Art-Deco midnight countdown clock */}
      <g>
        {/* Pedestal */}
        <path d="M150,324 L164,294 H248 L262,324 Z" style={{ fill: 'var(--night-700)' }} />
        <rect x="142" y="318" width="128" height="8" rx="4" style={{ fill: 'var(--gold)' }} />

        {/* Top crown finial */}
        <path d="M188,136 Q206,110 224,136 Z" style={{ fill: 'var(--gold)' }} />
        <circle cx="206" cy="116" r="6" style={{ fill: 'var(--gold)' }} />

        {/* Outer bezel & clock face */}
        <circle cx="206" cy="218" r="84" style={{ fill: 'var(--gold)' }} />
        <circle cx="206" cy="218" r="74" style={{ fill: 'var(--night-800)' }} />
        <circle cx="206" cy="218" r="66" fill="none" stroke="var(--gold)" strokeWidth="1.5" opacity="0.4" />

        {/* Hour markers */}
        {ticks.map((deg, idx) => (
          <g key={deg} transform={`translate(206,218) rotate(${deg})`}>
            {idx % 3 === 0 ? (
              <rect x="-2.5" y="-62" width="5" height="13" rx="2.5" style={{ fill: 'var(--gold)' }} />
            ) : (
              <circle cx="0" cy="-56" r="2.5" fill="#ffffff" opacity="0.65" />
            )}
          </g>
        ))}

        {/* Hands approaching 12:00 (11:58) */}
        <g transform="translate(206,218)">
          <line x1="0" y1="6" x2="-4" y2="-36" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="0" y1="8" x2="-11" y2="-52" style={{ stroke: 'var(--gold)' }} strokeWidth="4" strokeLinecap="round" />
          <line x1="0" y1="12" x2="18" y2="-46" style={{ stroke: 'var(--red)' }} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="6.5" style={{ fill: 'var(--gold)' }} />
          <circle cx="0" cy="0" r="2.5" style={{ fill: 'var(--night-800)' }} />
        </g>
      </g>

      {/* Right: Champagne flute */}
      <g transform="translate(324,250) rotate(10)">
        <path d="M-18,-62 H18 L12,10 Q0,24 -12,10 Z" fill="#ffffff" opacity="0.88" />
        <path d="M-15,-34 H15 L11,10 Q0,22 -11,10 Z" fill="#ffe49e" />
        <circle cx="-4" cy="-14" r="2.2" fill="#ffffff" opacity="0.85" />
        <circle cx="5" cy="-24" r="1.8" fill="#ffffff" opacity="0.85" />
        <circle cx="1" cy="-4" r="1.5" fill="#ffffff" opacity="0.8" />
        <rect x="-2.2" y="18" width="4.4" height="44" fill="#ffffff" opacity="0.88" />
        <ellipse cx="0" cy="64" rx="18" ry="4.5" fill="#ffffff" opacity="0.9" />
      </g>

      {/* Top midnight starburst & sparkles */}
      <g transform="translate(206,62)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
          <line
            key={a}
            x1="0" y1={i % 2 === 0 ? -14 : -10}
            x2="0" y2={i % 2 === 0 ? -28 : -20}
            transform={`rotate(${a})`}
            stroke={i % 2 === 0 ? 'var(--gold)' : '#ffc2e2'}
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}
        <circle cx="0" cy="0" r="5" fill="#ffffff" />
      </g>
      <Sparkle x={126} y={76} s={1.1} color="#ffffff" delay={0.3} />
      <Sparkle x={294} y={84} s={1.25} delay={0.9} />
      <Sparkle x={346} y={142} s={0.85} color="#ffc2e2" delay={1.5} />
    </g>
  );
}

/* ---------- Eid: Ornate standing Fanous lantern, crescent moon & Eidi envelope ---------- */

function EidHero() {
  return (
    <g>
      <defs>
        <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff3bd" stopOpacity="0.65" />
          <stop offset="55%" stopColor="#f4c05a" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#f4c05a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="200" cy="328" rx="146" ry="13" fill="#000" opacity="0.18" />

      {/* Soft ambient aura behind main lantern */}
      <circle cx="192" cy="222" r="108" fill="url(#lanternGlow)" />

      {/* Upper right: glowing crescent moon & 8-point star */}
      <g transform="translate(292,84)">
        <circle cx="0" cy="0" r="46" style={{ fill: 'var(--gold)' }} opacity="0.12" />
        <path
          d="M12,-34 A36,36 0 1 0 38,22 A28,28 0 1 1 12,-34 Z"
          style={{ fill: 'var(--gold)' }}
        />
        {/* 8-pointed Rub el Hizb star */}
        <g transform="translate(26,-10) scale(0.7)">
          <rect x="-9" y="-9" width="18" height="18" fill="#fff8d6" />
          <rect x="-9" y="-9" width="18" height="18" transform="rotate(45)" fill="#fff8d6" />
        </g>
      </g>

      {/* Upper left: swaying hanging mini lantern */}
      <g style={{ transformOrigin: '78px 0px', animation: 'lanternSway 4.8s ease-in-out infinite alternate' }}>
        <line x1="78" y1="0" x2="78" y2="52" stroke="var(--gold)" strokeWidth="2.5" />
        <rect x="65" y="52" width="26" height="8" rx="3" style={{ fill: 'var(--gold)' }} />
        <path d="M67,60 Q56,88 68,110 H88 Q100,88 89,60 Z" fill="#e8553d" />
        <ellipse cx="78" cy="86" rx="8" ry="15" fill="#fff3bd" opacity="0.82" />
        <rect x="67" y="110" width="22" height="6" rx="2" style={{ fill: 'var(--gold)' }} />
        <line x1="78" y1="116" x2="78" y2="128" stroke="var(--gold)" strokeWidth="2" />
        <circle cx="78" cy="130" r="3" style={{ fill: 'var(--gold)' }} />
      </g>

      {/* Centerpiece: Ornate Standing Fanous Lantern */}
      <g transform="translate(192,0)">
        {/* Spire & ring */}
        <circle cx="0" cy="76" r="7" fill="none" stroke="var(--gold)" strokeWidth="3" />
        <path d="M-4,106 L0,82 L4,106 Z" style={{ fill: 'var(--gold)' }} />

        {/* Scalloped dome */}
        <path d="M-44,158 C-44,124 -18,106 0,104 C18,106 44,124 44,158 Z" style={{ fill: 'var(--night-600)' }} />
        <path d="M-18,158 C-18,128 -6,108 0,104 C6,108 18,128 18,158" fill="none" stroke="var(--gold)" strokeWidth="2.5" opacity="0.85" />
        <rect x="-54" y="156" width="108" height="12" rx="5" style={{ fill: 'var(--gold)' }} />

        {/* Hexagonal lantern body */}
        <polygon points="-46,168 46,168 38,292 -38,292" style={{ fill: 'var(--night-700)' }} stroke="var(--gold)" strokeWidth="4" strokeLinejoin="round" />

        {/* Glowing arched center glass window */}
        <path d="M-24,284 V212 Q-24,186 0,178 Q24,186 24,212 V284 Z" fill="#fff3bd" />
        {/* Warm candle flame inside */}
        <path d="M0,214 C9,228 11,244 0,254 C-11,244 -9,228 0,214 Z" fill="#ffb703" opacity="0.85" />
        <ellipse cx="0" cy="242" rx="4" ry="7" fill="#ffffff" opacity="0.85" />
        {/* Delicate arch mullions */}
        <line x1="-24" y1="242" x2="24" y2="242" stroke="var(--gold)" strokeWidth="2.5" />
        <line x1="0" y1="178" x2="0" y2="284" stroke="var(--gold)" strokeWidth="2" opacity="0.55" />

        {/* Side glowing slits */}
        <path d="M-39,276 L-41,196 L-31,196 L-30,276 Z" fill="#ffd97d" opacity="0.65" />
        <path d="M39,276 L41,196 L31,196 L30,276 Z" fill="#ffd97d" opacity="0.65" />

        {/* Stepped brass base */}
        <rect x="-48" y="290" width="96" height="12" rx="4" style={{ fill: 'var(--gold)' }} />
        <path d="M-40,302 H40 L54,324 H-54 Z" style={{ fill: 'var(--red)' }} />
        <rect x="-58" y="320" width="116" height="7" rx="3.5" style={{ fill: 'var(--gold)' }} />
      </g>

      {/* Lower right: gold-trimmed festive Eidi envelope */}
      <g transform="translate(306,288) rotate(11)">
        <rect x="-36" y="-24" width="72" height="48" rx="6" style={{ fill: 'var(--night-600)' }} stroke="var(--gold)" strokeWidth="2.5" />
        <path d="M-36,-22 L0,4 L36,-22" fill="none" stroke="var(--gold)" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="0" cy="4" r="8" style={{ fill: 'var(--gold)' }} />
        <path d="M2,-1 A5,5 0 1 0 5,7 A4,4 0 1 1 2,-1 Z" style={{ fill: 'var(--night-800)' }} />
      </g>

      <Sparkle x={136} y={70} s={0.95} color="#ffffff" delay={0.3} />
      <Sparkle x={338} y={168} s={1.05} delay={1.0} />
      <Sparkle x={78} y={208} s={0.8} color="#ffffff" delay={1.6} />
    </g>
  );
}

/* ---------- Valentine's Day: Wax-sealed love letter, floating hearts & paper rose ---------- */

function ValentineHero() {
  return (
    <g>
      <ellipse cx="200" cy="328" rx="146" ry="13" fill="#000" opacity="0.16" />

      {/* Rising floating hearts above envelope */}
      <g className="hero-float" style={{ animationDelay: '0s' }}>
        <path d={HEART} transform="translate(198,86) scale(1.65) rotate(-6)" style={{ fill: 'var(--red)' }} />
        <path d={HEART} transform="translate(118,96) scale(0.9) rotate(-14)" fill="#ffc2d1" />
        <path d={HEART} transform="translate(274,78) scale(0.85) rotate(12)" fill="#ff7597" />
        <path d={HEART} transform="translate(238,44) scale(0.55) rotate(8)" fill="#ffffff" opacity="0.9" />
        <path d={HEART} transform="translate(86,154) scale(0.55) rotate(-10)" fill="#ffffff" opacity="0.85" />
      </g>

      {/* Stylized paper-cut rose tucked behind the right side */}
      <g transform="translate(306,232) rotate(24)">
        <path d="M0,12 Q-6,54 -14,96" fill="none" stroke="#2f856b" strokeWidth="6" strokeLinecap="round" />
        <path d="M-6,56 C-34,42 -36,68 -8,72 Z" fill="#3da385" />
        <path d="M-4,44 C22,28 28,54 -2,58 Z" fill="#2f856b" />
        {/* Layered rose petals */}
        <circle cx="0" cy="-6" r="28" style={{ fill: 'var(--red)' }} />
        <circle cx="-10" cy="-14" r="18" fill="#ff5c82" />
        <circle cx="11" cy="-12" r="17" fill="#e63963" />
        <circle cx="0" cy="4" r="18" fill="#ff7597" />
        <circle cx="0" cy="-6" r="12" style={{ fill: 'var(--red-dark)' }} />
        <path d="M-6,-6 A6,6 0 1 1 6,-4 A4,4 0 1 1 -2,-8" fill="none" stroke="#ffc2d1" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Centerpiece: Open love letter envelope */}
      <g transform="translate(194,250) rotate(-5)">
        {/* Back open flap */}
        <path d="M-104,-46 L0,-118 L104,-46 Z" fill="#f3a6bc" />

        {/* Peeking cream letter card */}
        <rect x="-82" y="-94" width="164" height="114" rx="10" fill="#fff7f9" />
        <path d={HEART} transform="translate(0,-66) scale(0.5)" style={{ fill: 'var(--red)' }} />
        <rect x="-52" y="-44" width="104" height="5" rx="2.5" fill="#e6a8ba" opacity="0.7" />
        <rect x="-38" y="-32" width="76" height="5" rx="2.5" fill="#e6a8ba" opacity="0.55" />

        {/* Envelope body & folded flaps */}
        <rect x="-104" y="-46" width="208" height="118" rx="10" fill="#fdeef3" />
        <path d="M-104,-46 L0,22 L-104,72 Z" fill="#f8d8e3" />
        <path d="M104,-46 L0,22 L104,72 Z" fill="#f8d8e3" />
        <path d="M-104,72 L0,8 L104,72 Z" fill="#fff9fb" />
        <path d="M-104,-46 L0,22 L104,-46" fill="none" stroke="#ecc3d3" strokeWidth="2.5" strokeLinejoin="round" />

        {/* Glossy crimson wax heart seal */}
        <circle cx="0" cy="18" r="22" style={{ fill: 'var(--red)' }} />
        <circle cx="0" cy="18" r="17" fill="none" stroke="#ff8fab" strokeWidth="1.8" opacity="0.6" />
        <path d={HEART} transform="translate(0,22) scale(0.42)" fill="#fff7f9" />
      </g>

      <Sparkle x={156} y={48} s={0.9} color="#ffffff" delay={0.4} />
      <Sparkle x={324} y={132} s={1.0} color="#ffc2d1" delay={1.1} />
      <Sparkle x={68} y={224} s={0.8} color="#ffc2d1" delay={1.6} />
    </g>
  );
}

/* ---------- Other Celebration: Balloon bouquet & bursting party popper ---------- */

function OtherHero() {
  return (
    <g>
      <ellipse cx="200" cy="328" rx="138" ry="13" fill="#000" opacity="0.15" />

      {/* Floating balloon bouquet */}
      <g className="hero-float" style={{ animationDelay: '-0.4s' }}>
        {/* Curved strings */}
        <path d="M142,196 Q164,244 222,282" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2.2" />
        <path d="M214,164 Q218,224 222,282" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2.2" />
        <path d="M284,202 Q264,246 222,282" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2.2" />

        {/* Left balloon */}
        <g transform="translate(138,144) rotate(-10)">
          <ellipse cx="0" cy="0" rx="40" ry="48" style={{ fill: 'var(--red)' }} />
          <polygon points="-5,47 5,47 0,55" style={{ fill: 'var(--red-dark)' }} />
          <path d="M-22,-18 C-24,-30 -14,-38 -6,-36" fill="none" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" opacity="0.45" />
        </g>

        {/* Right balloon */}
        <g transform="translate(284,152) rotate(11)">
          <ellipse cx="0" cy="0" rx="38" ry="46" fill="#7ad7c4" />
          <polygon points="-5,45 5,45 0,53" fill="#4db5a0" />
          <path d="M-20,-16 C-22,-28 -12,-35 -4,-33" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
        </g>

        {/* Center tall balloon */}
        <g transform="translate(214,104)">
          <ellipse cx="0" cy="0" rx="46" ry="56" style={{ fill: 'var(--gold)' }} />
          <polygon points="-6,55 6,55 0,64" style={{ fill: 'var(--gold)' }} />
          <path d="M-26,-22 C-28,-36 -16,-45 -6,-42" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
          <path d={SPARKLE} transform="translate(12,6) scale(0.9)" fill="#ffffff" opacity="0.85" />
        </g>

        {/* Ribbon knot at base of strings */}
        <g transform="translate(222,282)">
          <path d="M0,0 C-18,-10 -24,6 -6,10 Z" style={{ fill: 'var(--red)' }} />
          <path d="M0,0 C18,-10 24,6 6,10 Z" style={{ fill: 'var(--red)' }} />
          <circle cx="0" cy="2" r="5" style={{ fill: 'var(--gold)' }} />
          <path d="M-2,6 Q-12,24 -6,38" fill="none" stroke="var(--gold)" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M2,6 Q14,22 10,36" fill="none" stroke="var(--red)" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      </g>

      {/* Lower left: striped party popper bursting confetti */}
      <g transform="translate(106,278) rotate(-38)">
        <path d="M-30,-42 L30,-42 L4,44 Q0,50 -4,44 Z" style={{ fill: 'var(--night-600)' }} />
        <path d="M-23,-18 L23,-18 L18,-2 L-18,-2 Z" style={{ fill: 'var(--gold)' }} />
        <path d="M-13,14 L13,14 L9,28 L-9,28 Z" style={{ fill: 'var(--red)' }} />
        <ellipse cx="0" cy="-42" rx="30" ry="8" style={{ fill: 'var(--night-800)' }} stroke="var(--gold)" strokeWidth="2.5" />
      </g>

      {/* Bursting streamers & confetti from the popper */}
      <path d="M132,238 Q154,210 176,226" fill="none" stroke="var(--gold)" strokeWidth="4" strokeLinecap="round" />
      <path d="M116,220 Q100,192 122,182" fill="none" stroke="#7ad7c4" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="152" cy="198" r="5.5" style={{ fill: 'var(--red)' }} />
      <circle cx="88" cy="212" r="5" style={{ fill: 'var(--gold)' }} />
      <rect x="164" y="242" width="12" height="5.5" rx="2.5" transform="rotate(24 170 245)" fill="#ffffff" />

      <Sparkle x={78} y={96} s={1.0} color="#ffffff" delay={0.3} />
      <Sparkle x={338} y={92} s={1.15} delay={0.9} />
      <Sparkle x={324} y={248} s={0.9} color="#ffffff" delay={1.5} />
    </g>
  );
}

/* ---------- Christmas: Golden-trimmed sleigh with homage grey spotted kitty ---------- */

const HEAD_PATH = 'M144,162 C142,124 166,108 200,108 C234,108 258,124 256,162 C254,192 232,204 200,204 C168,204 146,192 144,162 Z';

function SnowflakeIcon({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.82">
      <line x1="0" y1="-12" x2="0" y2="12" />
      <line x1="-10.4" y1="-6" x2="10.4" y2="6" />
      <line x1="-10.4" y1="6" x2="10.4" y2="-6" />
      <circle cx="0" cy="0" r="2.5" fill="#ffffff" stroke="none" />
    </g>
  );
}

function ChristmasHero() {
  return (
    <g>
      <defs>
        <clipPath id="catHeadClip">
          <path d={HEAD_PATH} />
        </clipPath>
      </defs>

      <ellipse cx="200" cy="330" rx="158" ry="13" fill="#000" opacity="0.18" />

      {/* Golden sleigh struts & curled front runner */}
      <g fill="none" stroke="var(--gold)" strokeLinecap="round">
        <line x1="114" y1="296" x2="114" y2="324" strokeWidth="6" />
        <line x1="196" y1="296" x2="196" y2="324" strokeWidth="6" />
        <line x1="276" y1="294" x2="282" y2="324" strokeWidth="6" />
        <path
          d="M56,314 Q62,324 78,324 H302 C346,324 366,284 344,260 C328,242 304,256 314,274 C320,284 334,280 332,270"
          strokeWidth="6.5"
        />
      </g>

      {/* Goodies tucked inside the sleigh behind kitty */}
      <g transform="translate(110,196) rotate(-14)">
        <rect x="-26" y="-28" width="52" height="54" rx="10" style={{ fill: 'var(--night-600)' }} />
        <rect x="-5" y="-28" width="10" height="54" style={{ fill: 'var(--gold)' }} />
        <path d="M0,-28 C-8,-42 -24,-38 -18,-28 Z" style={{ fill: 'var(--gold)' }} />
        <path d="M0,-28 C8,-42 24,-38 18,-28 Z" style={{ fill: 'var(--gold)' }} />
      </g>

      {/* Striped candy cane peeking out on the right */}
      <g transform="translate(274,188) rotate(18)">
        <path d="M0,48 V-18 A17,17 0 0 1 34,-18 V-4" fill="none" stroke="#fff8f0" strokeWidth="12" strokeLinecap="round" />
        <path d="M0,48 V-18 A17,17 0 0 1 34,-18 V-4" fill="none" stroke="var(--red)" strokeWidth="12" strokeDasharray="9 11" />
      </g>

      {/* Homage grey spotted kitty riding in the sleigh */}
      <g>
        {/* Gently swaying slate-grey tail */}
        <g style={{ transformOrigin: '146px 218px', animation: 'lanternSway 3.6s ease-in-out infinite alternate' }}>
          <path
            d="M148,220 C118,204 114,154 134,148 C147,144 149,166 144,186"
            fill="none" stroke="#78818f" strokeWidth="17" strokeLinecap="round"
          />
        </g>

        {/* Shoulders */}
        <ellipse cx="200" cy="220" rx="54" ry="36" fill="#cfd6e0" />

        {/* Ears */}
        <path d="M148,136 L154,90 Q157,80 166,87 L190,114 Z" fill="#cfd6e0" />
        <path d="M155,125 L159,96 L179,115 Z" fill="#f39a92" />
        <path d="M210,114 L234,87 Q243,80 246,90 L252,136 Z" fill="#cfd6e0" />
        <path d="M221,115 L241,96 L245,125 Z" fill="#f39a92" />

        {/* Head + signature slate-grey right temple spot */}
        <path d={HEAD_PATH} fill="#cfd6e0" />
        <g clipPath="url(#catHeadClip)">
          <ellipse cx="247" cy="144" rx="24" ry="15" transform="rotate(-10 247 144)" fill="#78818f" />
        </g>

        {/* Jaunty drooping Santa hat */}
        <path
          d="M166,108 C176,62 220,46 258,66 C278,76 290,95 294,115 L275,119 C267,103 253,94 236,98 Z"
          style={{ fill: 'var(--red)' }}
        />
        <path d="M162,107 Q200,95 238,107 Q243,118 234,121 Q200,111 166,121 Q157,118 162,107 Z" fill="#fff7e6" />
        <circle cx="288" cy="122" r="13.5" fill="#fff7e6" />

        {/* Face: button eyes, rosy blushes, cute nose/smile & whiskers */}
        <ellipse cx="180" cy="156" rx="4.8" ry="6.4" fill="#232936" />
        <circle cx="178.5" cy="153.8" r="1.6" fill="#ffffff" />
        <ellipse cx="220" cy="156" rx="4.8" ry="6.4" fill="#232936" />
        <circle cx="218.5" cy="153.8" r="1.6" fill="#ffffff" />

        <ellipse cx="164" cy="168" rx="9.5" ry="5.5" fill="#f39a92" opacity="0.85" />
        <ellipse cx="236" cy="168" rx="9.5" ry="5.5" fill="#f39a92" opacity="0.85" />

        <path d="M196,161 H204 L200,166 Z" fill="#363e4f" />
        <path d="M191,170 Q195.5,175 200,169 Q204.5,175 209,170" fill="none" stroke="#363e4f" strokeWidth="2.4" strokeLinecap="round" />

        <g stroke="#464f62" strokeWidth="2.2" strokeLinecap="round">
          <line x1="134" y1="158" x2="159" y2="164" />
          <line x1="136" y1="170" x2="159" y2="170" />
          <line x1="266" y1="158" x2="241" y2="164" />
          <line x1="264" y1="170" x2="241" y2="170" />
        </g>

        {/* Cozy emerald winter scarf (homage to original green collar) */}
        <path d="M156,192 Q200,210 244,192 Q248,203 240,207 Q200,224 160,207 Q152,203 156,192 Z" fill="#1f9d72" />
        <path d="M214,204 L225,228 L207,230 L202,207 Z" fill="#177d5a" />
      </g>

      {/* Curved crimson & gold sleigh carriage */}
      <g>
        <path
          d="M58,196 C54,256 84,300 138,300 H268 C308,300 326,272 324,220 C298,224 278,218 250,218 H126 C96,218 78,198 58,196 Z"
          style={{ fill: 'var(--red)' }}
        />
        <path
          d="M76,268 C94,290 116,300 138,300 H268 C298,300 316,282 322,254 C284,268 134,274 76,268 Z"
          style={{ fill: 'var(--red-dark)' }}
          opacity="0.65"
        />
        <path
          d="M58,196 C78,198 96,218 126,218 H250 C278,218 298,224 324,220"
          fill="none" stroke="var(--gold)" strokeWidth="6" strokeLinecap="round"
        />

        {/* Decorative gold scrollwork on sleigh hull */}
        <path
          d="M120,258 C146,242 188,244 218,260 C238,270 264,268 278,252"
          fill="none" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" opacity="0.85"
        />
        <circle cx="120" cy="258" r="4" style={{ fill: 'var(--gold)' }} />
        <circle cx="278" cy="252" r="4" style={{ fill: 'var(--gold)' }} />

        {/* Holly sprig pinned to sleigh front */}
        <g transform="translate(310,224)">
          <path d="M0,0 C-10,-16 -26,-12 -20,2 Z" fill="#1f9d72" />
          <path d="M0,0 C14,-14 24,0 10,10 Z" fill="#177d5a" />
          <circle cx="0" cy="0" r="4.5" fill="#fff7e6" />
          <circle cx="-5" cy="4" r="4" style={{ fill: 'var(--gold)' }} />
        </g>

        {/* Kitty paws perched over the golden sleigh rim */}
        <ellipse cx="174" cy="218" rx="12" ry="7.5" fill="#dce2eb" />
        <line x1="170" y1="219" x2="170" y2="223" stroke="#9aa4b4" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="178" y1="219" x2="178" y2="223" stroke="#9aa4b4" strokeWidth="1.6" strokeLinecap="round" />

        <ellipse cx="226" cy="218" rx="12" ry="7.5" fill="#dce2eb" />
        <line x1="222" y1="219" x2="222" y2="223" stroke="#9aa4b4" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="230" y1="219" x2="230" y2="223" stroke="#9aa4b4" strokeWidth="1.6" strokeLinecap="round" />
      </g>

      {/* Floating North Star & snowflakes */}
      <g className="hero-float">
        <circle cx="96" cy="68" r="28" style={{ fill: 'var(--gold)' }} opacity="0.16" />
        <Sparkle x={96} y={68} s={1.65} delay={0.1} />
        <SnowflakeIcon x={326} y={88} s={1} />
        <SnowflakeIcon x={70} y={144} s={0.75} />
      </g>
      <Sparkle x={286} y={48} s={1.0} color="#ffffff" delay={0.9} />
      <Sparkle x={346} y={156} s={0.9} delay={1.5} />
    </g>
  );
}

/* ---------- Switch ---------- */

function ThemeHero({ occasion = 'exchange' }) {
  let content;
  switch (occasion) {
    case 'christmas':
      content = <ChristmasHero />;
      break;
    case 'newyear':
      content = <NewYearHero />;
      break;
    case 'eid':
      content = <EidHero />;
      break;
    case 'valentine':
      content = <ValentineHero />;
      break;
    case 'other':
      content = <OtherHero />;
      break;
    default:
      content = <ExchangeHero />;
  }

  return (
    <svg
      className="hero-image"
      viewBox="0 0 400 360"
      aria-hidden="true"
      style={{ maxWidth: '440px' }}
    >
      {content}
    </svg>
  );
}

export default ThemeHero;
