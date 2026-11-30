// Custom inclusive winter, party, and holiday character SVG avatars as data URIs.
// Includes both classic holiday characters and secular winter/animal/gift characters
// so everyone at the party feels welcome regardless of background or beliefs.

const toSvgDataUrl = (innerSvg, bg = '#eef5ee') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="${bg}"/>${innerSvg}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const AVATARS = [
  {
    id: 1,
    name: 'Snowman',
    url: toSvgDataUrl(`
      <circle cx="60" cy="72" r="27" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>
      <rect x="42" y="20" width="36" height="26" rx="3" fill="#263238"/>
      <rect x="33" y="43" width="54" height="6" rx="3" fill="#263238"/>
      <rect x="42" y="38" width="36" height="5" fill="#C62828"/>
      <circle cx="50" cy="64" r="3" fill="#263238"/>
      <circle cx="70" cy="64" r="3" fill="#263238"/>
      <polygon points="60,68 78,73 60,76" fill="#ef6c00"/>
      <circle cx="48" cy="82" r="2" fill="#263238"/>
      <circle cx="54" cy="85" r="2" fill="#263238"/>
      <circle cx="60" cy="86" r="2" fill="#263238"/>
      <circle cx="66" cy="85" r="2" fill="#263238"/>
      <circle cx="72" cy="82" r="2" fill="#263238"/>
    `, '#e3f2fd'),
  },
  {
    id: 2,
    name: 'Penguin',
    url: toSvgDataUrl(`
      <path d="M28 60 Q28 32 60 32 Q92 32 92 60" fill="none" stroke="#2E7D32" stroke-width="4"/>
      <circle cx="28" cy="64" r="9" fill="#C62828"/>
      <circle cx="92" cy="64" r="9" fill="#C62828"/>
      <circle cx="60" cy="66" r="28" fill="#263238"/>
      <path d="M40 68 Q40 50 52 54 Q60 58 68 54 Q80 50 80 68 Q80 88 60 88 Q40 88 40 68Z" fill="#ffffff"/>
      <circle cx="50" cy="62" r="3" fill="#1a2e1a"/>
      <circle cx="70" cy="62" r="3" fill="#1a2e1a"/>
      <polygon points="54,68 66,68 60,76" fill="#ff9800"/>
    `, '#e8f5e9'),
  },
  {
    id: 3,
    name: 'Polar Bear',
    url: toSvgDataUrl(`
      <circle cx="36" cy="40" r="10" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>
      <circle cx="84" cy="40" r="10" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>
      <circle cx="60" cy="64" r="28" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>
      <ellipse cx="60" cy="72" rx="12" ry="9" fill="#eceff1"/>
      <circle cx="49" cy="58" r="3" fill="#1a2e1a"/>
      <circle cx="71" cy="58" r="3" fill="#1a2e1a"/>
      <ellipse cx="60" cy="69" rx="5" ry="3.5" fill="#263238"/>
      <path d="M54 76 Q60 80 66 76" fill="none" stroke="#263238" stroke-width="2" stroke-linecap="round"/>
      <path d="M40 42 Q60 22 80 42 Z" fill="#2E7D32"/>
      <rect x="38" y="39" width="44" height="7" rx="3.5" fill="#d8e8d8"/>
      <circle cx="60" cy="24" r="5" fill="#ffffff"/>
      <path d="M35 88 Q60 96 85 88 L85 98 Q60 105 35 98 Z" fill="#C62828"/>
    `, '#e0f7fa'),
  },
  {
    id: 4,
    name: 'Cozy Cat',
    url: toSvgDataUrl(`
      <polygon points="34,54 36,28 52,44" fill="#fb8c00"/>
      <polygon points="86,54 84,28 68,44" fill="#fb8c00"/>
      <circle cx="60" cy="66" r="26" fill="#ffa726"/>
      <path d="M56 42 L60 50 L64 42" stroke="#e65100" stroke-width="2.5" fill="none"/>
      <circle cx="50" cy="62" r="3" fill="#1a2e1a"/>
      <circle cx="70" cy="62" r="3" fill="#1a2e1a"/>
      <polygon points="57,68 63,68 60,72" fill="#f48fb1"/>
      <path d="M54 74 Q60 79 66 74" fill="none" stroke="#5d4037" stroke-width="2" stroke-linecap="round"/>
      <line x1="28" y1="64" x2="42" y2="66" stroke="#5d4037" stroke-width="1.5"/>
      <line x1="28" y1="70" x2="42" y2="70" stroke="#5d4037" stroke-width="1.5"/>
      <line x1="92" y1="64" x2="78" y2="66" stroke="#5d4037" stroke-width="1.5"/>
      <line x1="92" y1="70" x2="78" y2="70" stroke="#5d4037" stroke-width="1.5"/>
      <path d="M44 42 Q60 24 76 42 Z" fill="#2E7D32"/>
      <rect x="42" y="39" width="36" height="6" rx="3" fill="#C62828"/>
      <circle cx="60" cy="24" r="4.5" fill="#ffffff"/>
    `, '#fff3e0'),
  },
  {
    id: 5,
    name: 'Happy Puppy',
    url: toSvgDataUrl(`
      <ellipse cx="32" cy="64" rx="8" ry="16" fill="#d4a359"/>
      <ellipse cx="88" cy="64" rx="8" ry="16" fill="#d4a359"/>
      <circle cx="60" cy="62" r="26" fill="#f3c677"/>
      <circle cx="50" cy="58" r="3" fill="#1a2e1a"/>
      <circle cx="70" cy="58" r="3" fill="#1a2e1a"/>
      <ellipse cx="60" cy="66" rx="5" ry="4" fill="#263238"/>
      <path d="M54 72 Q60 77 66 72" fill="none" stroke="#5d4037" stroke-width="2" stroke-linecap="round"/>
      <path d="M57 74 Q60 82 63 74 Z" fill="#ef5350"/>
      <path d="M38 86 Q60 94 82 86 L82 95 Q60 102 38 95 Z" fill="#2E7D32"/>
    `, '#fef9e7'),
  },
  {
    id: 6,
    name: 'Winter Fox',
    url: toSvgDataUrl(`
      <polygon points="32,54 32,24 52,42" fill="#e65100"/>
      <polygon points="88,54 88,24 68,42" fill="#e65100"/>
      <polygon points="36,48 36,30 48,42" fill="#ffe0b2"/>
      <polygon points="84,48 84,30 72,42" fill="#ffe0b2"/>
      <circle cx="60" cy="64" r="27" fill="#ef6c00"/>
      <path d="M34 66 Q46 58 60 74 Q74 58 86 66 Q80 90 60 91 Q40 90 34 66Z" fill="#ffffff"/>
      <circle cx="49" cy="60" r="3" fill="#1a2e1a"/>
      <circle cx="71" cy="60" r="3" fill="#1a2e1a"/>
      <circle cx="60" cy="72" r="4" fill="#263238"/>
      <path d="M40 88 Q60 95 80 88 L80 97 Q60 103 40 97 Z" fill="#2E7D32"/>
    `, '#fff3e0'),
  },
  {
    id: 7,
    name: 'Snowy Owl',
    url: toSvgDataUrl(`
      <circle cx="60" cy="64" r="28" fill="#eceff1"/>
      <ellipse cx="49" cy="60" rx="10" ry="11" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>
      <ellipse cx="71" cy="60" rx="10" ry="11" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>
      <circle cx="49" cy="60" r="3.5" fill="#1a2e1a"/>
      <circle cx="71" cy="60" r="3.5" fill="#1a2e1a"/>
      <polygon points="56,66 64,66 60,74" fill="#fbc02d"/>
      <path d="M44 80 Q50 84 56 80 M64 80 Q70 84 76 80" fill="none" stroke="#b0bec5" stroke-width="2" stroke-linecap="round"/>
    `, '#e8eaf6'),
  },
  {
    id: 8,
    name: 'Gingerbread',
    url: toSvgDataUrl(`
      <circle cx="60" cy="62" r="30" fill="#a1662f"/>
      <path d="M33 48 Q40 42 46 48 Q53 54 60 48 Q67 42 74 48 Q80 54 87 48" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
      <circle cx="49" cy="60" r="4" fill="#ffffff"/>
      <circle cx="49" cy="60" r="2" fill="#1a2e1a"/>
      <circle cx="71" cy="60" r="4" fill="#ffffff"/>
      <circle cx="71" cy="60" r="2" fill="#1a2e1a"/>
      <circle cx="42" cy="68" r="4" fill="#f48fb1"/>
      <circle cx="78" cy="68" r="4" fill="#f48fb1"/>
      <path d="M50 74 Q60 82 70 74" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <polygon points="48,92 60,97 48,102" fill="#C62828"/>
      <polygon points="72,92 60,97 72,102" fill="#C62828"/>
      <circle cx="60" cy="97" r="4" fill="#2E7D32"/>
    `, '#fff8e1'),
  },
  {
    id: 9,
    name: 'Gift Box',
    url: toSvgDataUrl(`
      <rect x="34" y="46" width="52" height="44" rx="6" fill="#2E7D32"/>
      <rect x="30" y="38" width="60" height="12" rx="4" fill="#388E3C"/>
      <rect x="55" y="38" width="10" height="52" fill="#C62828"/>
      <path d="M60 38 Q46 24 40 34 Q46 40 60 38 Z" fill="#C62828"/>
      <path d="M60 38 Q74 24 80 34 Q74 40 60 38 Z" fill="#C62828"/>
      <circle cx="47" cy="66" r="3" fill="#ffffff"/>
      <circle cx="73" cy="66" r="3" fill="#ffffff"/>
      <path d="M53 74 Q60 79 67 74" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
    `, '#eef5ee'),
  },
  {
    id: 10,
    name: 'Santa',
    url: toSvgDataUrl(`
      <circle cx="60" cy="66" r="28" fill="#fbd3b6"/>
      <path d="M32 68 Q30 104 60 108 Q90 104 88 68 Q75 76 60 76 Q45 76 32 68Z" fill="#ffffff"/>
      <path d="M44 74 Q60 84 76 74 Q68 82 60 80 Q52 82 44 74Z" fill="#f1f5f9"/>
      <circle cx="49" cy="60" r="3" fill="#1a2e1a"/>
      <circle cx="71" cy="60" r="3" fill="#1a2e1a"/>
      <circle cx="43" cy="67" r="4" fill="#f48fb1" opacity="0.6"/>
      <circle cx="77" cy="67" r="4" fill="#f48fb1" opacity="0.6"/>
      <circle cx="60" cy="67" r="4.5" fill="#e57373"/>
      <path d="M30 48 Q60 14 90 48 Z" fill="#C62828"/>
      <rect x="28" y="44" width="64" height="10" rx="5" fill="#ffffff"/>
      <circle cx="88" cy="26" r="7" fill="#ffffff"/>
    `, '#fdecea'),
  },
  {
    id: 11,
    name: 'Elf',
    url: toSvgDataUrl(`
      <polygon points="24,62 34,54 34,70" fill="#fbd3b6"/>
      <polygon points="96,62 86,54 86,70" fill="#fbd3b6"/>
      <circle cx="60" cy="66" r="26" fill="#fbd3b6"/>
      <circle cx="50" cy="64" r="3" fill="#1a2e1a"/>
      <circle cx="70" cy="64" r="3" fill="#1a2e1a"/>
      <circle cx="43" cy="70" r="3.5" fill="#f48fb1" opacity="0.6"/>
      <circle cx="77" cy="70" r="3.5" fill="#f48fb1" opacity="0.6"/>
      <path d="M52 74 Q60 82 68 74" fill="none" stroke="#1a2e1a" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M32 50 L60 14 L88 50 Z" fill="#2E7D32"/>
      <path d="M30 48 Q45 55 60 48 Q75 55 90 48 L88 56 Q75 62 60 55 Q45 62 32 56 Z" fill="#C62828"/>
      <circle cx="60" cy="14" r="5.5" fill="#fbc02d"/>
    `, '#e8f5e9'),
  },
  {
    id: 12,
    name: 'Rudolph',
    url: toSvgDataUrl(`
      <path d="M40 38 L32 18 M36 28 L26 24 M34 22 L40 16" stroke="#6d4c41" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M80 38 L88 18 M84 28 L94 24 M86 22 L80 16" stroke="#6d4c41" stroke-width="4" stroke-linecap="round" fill="none"/>
      <ellipse cx="30" cy="52" rx="10" ry="6" transform="rotate(-20 30 52)" fill="#8d6e63"/>
      <ellipse cx="90" cy="52" rx="10" ry="6" transform="rotate(20 90 52)" fill="#8d6e63"/>
      <circle cx="60" cy="66" r="28" fill="#8d6e63"/>
      <ellipse cx="60" cy="76" rx="18" ry="14" fill="#d7ccc8"/>
      <circle cx="49" cy="58" r="3.2" fill="#1a2e1a"/>
      <circle cx="71" cy="58" r="3.2" fill="#1a2e1a"/>
      <circle cx="60" cy="70" r="7" fill="#C62828"/>
      <circle cx="58" cy="68" r="2" fill="#ff8a80"/>
      <path d="M52 81 Q60 87 68 81" fill="none" stroke="#4e342e" stroke-width="2.5" stroke-linecap="round"/>
    `, '#fff3e0'),
  },
];
