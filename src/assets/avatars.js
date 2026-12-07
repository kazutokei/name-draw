// Custom year-round character & celebration SVG avatars as data URIs.
// Kept to clean flat shapes so they stay crisp at any size and fit every occasion.

const toSvgDataUrl = (innerSvg, bg = '#eef2ff') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="${bg}"/>${innerSvg}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const AVATARS = [
  {
    id: 1,
    name: 'Cat',
    url: toSvgDataUrl(`
      <polygon points="32,48 40,22 54,38" fill="#fb8c00"/>
      <polygon points="88,48 80,22 66,38" fill="#fb8c00"/>
      <polygon points="36,44 41,28 50,38" fill="#ffccbc"/>
      <polygon points="84,44 79,28 70,38" fill="#ffccbc"/>
      <circle cx="60" cy="62" r="27" fill="#ffa726"/>
      <ellipse cx="60" cy="70" rx="14" ry="10" fill="#ffe0b2"/>
      <circle cx="50" cy="57" r="3" fill="#263238"/>
      <circle cx="70" cy="57" r="3" fill="#263238"/>
      <polygon points="57,65 63,65 60,69" fill="#e65100"/>
      <path d="M54 73 Q60 77 66 73" fill="none" stroke="#263238" stroke-width="2" stroke-linecap="round"/>
      <line x1="28" y1="62" x2="43" y2="64" stroke="#e65100" stroke-width="1.5"/>
      <line x1="28" y1="68" x2="43" y2="68" stroke="#e65100" stroke-width="1.5"/>
      <line x1="92" y1="62" x2="77" y2="64" stroke="#e65100" stroke-width="1.5"/>
      <line x1="92" y1="68" x2="77" y2="68" stroke="#e65100" stroke-width="1.5"/>
    `, '#fff3e0'),
  },
  {
    id: 2,
    name: 'Puppy',
    url: toSvgDataUrl(`
      <ellipse cx="32" cy="60" rx="10" ry="20" fill="#8d6e63" transform="rotate(14 32 60)"/>
      <ellipse cx="88" cy="60" rx="10" ry="20" fill="#8d6e63" transform="rotate(-14 88 60)"/>
      <circle cx="60" cy="62" r="26" fill="#d7a86e"/>
      <ellipse cx="60" cy="70" rx="15" ry="11" fill="#f5e1c8"/>
      <circle cx="50" cy="56" r="3" fill="#263238"/>
      <circle cx="70" cy="56" r="3" fill="#263238"/>
      <ellipse cx="60" cy="66" rx="5" ry="3.5" fill="#3e2723"/>
      <path d="M54 74 Q60 79 66 74" fill="none" stroke="#3e2723" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="60" cy="79" rx="4" ry="5" fill="#ef5350"/>
    `, '#fff8e1'),
  },
  {
    id: 3,
    name: 'Fox',
    url: toSvgDataUrl(`
      <polygon points="32,52 36,22 54,40" fill="#e65100"/>
      <polygon points="88,52 84,22 66,40" fill="#e65100"/>
      <polygon points="35,46 38,29 49,40" fill="#ffcc80"/>
      <polygon points="85,46 82,29 71,40" fill="#ffcc80"/>
      <path d="M32 62 Q32 38 60 38 Q88 38 88 62 Q88 86 60 90 Q32 86 32 62Z" fill="#ef6c00"/>
      <path d="M35 66 Q48 64 60 88 Q42 84 35 66Z" fill="#ffffff"/>
      <path d="M85 66 Q72 64 60 88 Q78 84 85 66Z" fill="#ffffff"/>
      <circle cx="49" cy="58" r="3" fill="#263238"/>
      <circle cx="71" cy="58" r="3" fill="#263238"/>
      <circle cx="60" cy="73" r="4" fill="#263238"/>
    `, '#fbe9e7'),
  },
  {
    id: 4,
    name: 'Panda',
    url: toSvgDataUrl(`
      <circle cx="36" cy="36" r="11" fill="#263238"/>
      <circle cx="84" cy="36" r="11" fill="#263238"/>
      <circle cx="60" cy="64" r="28" fill="#ffffff" stroke="#cfd8dc" stroke-width="1.5"/>
      <ellipse cx="48" cy="58" rx="8" ry="10" fill="#263238" transform="rotate(-15 48 58)"/>
      <ellipse cx="72" cy="58" rx="8" ry="10" fill="#263238" transform="rotate(15 72 58)"/>
      <circle cx="49" cy="57" r="3" fill="#ffffff"/>
      <circle cx="71" cy="57" r="3" fill="#ffffff"/>
      <circle cx="49" cy="57" r="1.5" fill="#263238"/>
      <circle cx="71" cy="57" r="1.5" fill="#263238"/>
      <ellipse cx="60" cy="69" rx="4.5" ry="3" fill="#263238"/>
      <path d="M54 76 Q60 80 66 76" fill="none" stroke="#263238" stroke-width="2" stroke-linecap="round"/>
    `, '#e8f5e9'),
  },
  {
    id: 5,
    name: 'Bunny',
    url: toSvgDataUrl(`
      <ellipse cx="47" cy="32" rx="8" ry="20" fill="#ffffff" stroke="#e0d6e8" stroke-width="1.5" transform="rotate(-6 47 32)"/>
      <ellipse cx="73" cy="32" rx="8" ry="20" fill="#ffffff" stroke="#e0d6e8" stroke-width="1.5" transform="rotate(6 73 32)"/>
      <ellipse cx="47" cy="33" rx="4" ry="13" fill="#f8bbd0" transform="rotate(-6 47 33)"/>
      <ellipse cx="73" cy="33" rx="4" ry="13" fill="#f8bbd0" transform="rotate(6 73 33)"/>
      <circle cx="60" cy="68" r="25" fill="#ffffff" stroke="#e0d6e8" stroke-width="1.5"/>
      <circle cx="45" cy="70" r="4" fill="#f8bbd0" opacity="0.7"/>
      <circle cx="75" cy="70" r="4" fill="#f8bbd0" opacity="0.7"/>
      <circle cx="50" cy="64" r="3" fill="#263238"/>
      <circle cx="70" cy="64" r="3" fill="#263238"/>
      <polygon points="57,70 63,70 60,74" fill="#ec407a"/>
      <path d="M54 78 Q60 82 66 78" fill="none" stroke="#263238" stroke-width="2" stroke-linecap="round"/>
    `, '#fce4ec'),
  },
  {
    id: 6,
    name: 'Koala',
    url: toSvgDataUrl(`
      <circle cx="32" cy="52" r="14" fill="#90a4ae"/>
      <circle cx="88" cy="52" r="14" fill="#90a4ae"/>
      <circle cx="32" cy="52" r="8" fill="#eceff1"/>
      <circle cx="88" cy="52" r="8" fill="#eceff1"/>
      <circle cx="60" cy="64" r="26" fill="#b0bec5"/>
      <circle cx="49" cy="59" r="3" fill="#263238"/>
      <circle cx="71" cy="59" r="3" fill="#263238"/>
      <ellipse cx="60" cy="67" rx="5.5" ry="8" fill="#37474f"/>
      <path d="M54 79 Q60 83 66 79" fill="none" stroke="#263238" stroke-width="2" stroke-linecap="round"/>
    `, '#e0f2f1'),
  },
  {
    id: 7,
    name: 'Bear',
    url: toSvgDataUrl(`
      <circle cx="37" cy="39" r="10" fill="#8d6e63"/>
      <circle cx="83" cy="39" r="10" fill="#8d6e63"/>
      <circle cx="37" cy="39" r="5" fill="#d7ccc8"/>
      <circle cx="83" cy="39" r="5" fill="#d7ccc8"/>
      <circle cx="60" cy="63" r="27" fill="#a1887f"/>
      <ellipse cx="60" cy="70" rx="14" ry="11" fill="#efebe9"/>
      <circle cx="50" cy="57" r="3" fill="#263238"/>
      <circle cx="70" cy="57" r="3" fill="#263238"/>
      <ellipse cx="60" cy="66" rx="5" ry="3.5" fill="#3e2723"/>
      <path d="M54 74 Q60 78 66 74" fill="none" stroke="#3e2723" stroke-width="2" stroke-linecap="round"/>
    `, '#efebe9'),
  },
  {
    id: 8,
    name: 'Frog',
    url: toSvgDataUrl(`
      <circle cx="43" cy="43" r="11" fill="#66bb6a"/>
      <circle cx="77" cy="43" r="11" fill="#66bb6a"/>
      <circle cx="43" cy="43" r="6" fill="#ffffff"/>
      <circle cx="77" cy="43" r="6" fill="#ffffff"/>
      <circle cx="43" cy="43" r="3" fill="#263238"/>
      <circle cx="77" cy="43" r="3" fill="#263238"/>
      <ellipse cx="60" cy="67" rx="28" ry="22" fill="#66bb6a"/>
      <ellipse cx="60" cy="74" rx="18" ry="11" fill="#c8e6c9"/>
      <circle cx="42" cy="67" r="4" fill="#ef9a9a" opacity="0.7"/>
      <circle cx="78" cy="67" r="4" fill="#ef9a9a" opacity="0.7"/>
      <path d="M48 70 Q60 80 72 70" fill="none" stroke="#1b5e20" stroke-width="2.2" stroke-linecap="round"/>
    `, '#e8f5e9'),
  },
  {
    id: 9,
    name: 'Owl',
    url: toSvgDataUrl(`
      <polygon points="36,44 33,26 48,38" fill="#5c6bc0"/>
      <polygon points="84,44 87,26 72,38" fill="#5c6bc0"/>
      <circle cx="60" cy="63" r="27" fill="#7986cb"/>
      <ellipse cx="60" cy="76" rx="15" ry="12" fill="#e8eaf6"/>
      <circle cx="49" cy="57" r="9.5" fill="#ffffff"/>
      <circle cx="71" cy="57" r="9.5" fill="#ffffff"/>
      <circle cx="49" cy="57" r="4" fill="#263238"/>
      <circle cx="71" cy="57" r="4" fill="#263238"/>
      <polygon points="56,64 64,64 60,71" fill="#ffb300"/>
    `, '#ede7f6'),
  },
  {
    id: 10,
    name: 'Lion',
    url: toSvgDataUrl(`
      <circle cx="60" cy="60" r="33" fill="#e65100"/>
      <circle cx="38" cy="38" r="8" fill="#ffb74d"/>
      <circle cx="82" cy="38" r="8" fill="#ffb74d"/>
      <circle cx="60" cy="62" r="23" fill="#ffd54f"/>
      <ellipse cx="60" cy="70" rx="12" ry="9" fill="#fff8e1"/>
      <circle cx="51" cy="57" r="3" fill="#263238"/>
      <circle cx="69" cy="57" r="3" fill="#263238"/>
      <polygon points="56,65 64,65 60,69" fill="#5d4037"/>
      <path d="M55 73 Q60 77 65 73" fill="none" stroke="#5d4037" stroke-width="2" stroke-linecap="round"/>
    `, '#fff8e1'),
  },
  {
    id: 11,
    name: 'Gift Box',
    url: toSvgDataUrl(`
      <path d="M60 40 C48 26 36 32 42 40 Z" fill="#ffb300"/>
      <path d="M60 40 C72 26 84 32 78 40 Z" fill="#ffb300"/>
      <rect x="34" y="42" width="52" height="12" rx="3" fill="#3949ab"/>
      <rect x="38" y="54" width="44" height="36" rx="4" fill="#5c6bc0"/>
      <rect x="56" y="42" width="8" height="48" fill="#ffd54f"/>
      <circle cx="50" cy="68" r="2.5" fill="#ffffff"/>
      <circle cx="70" cy="68" r="2.5" fill="#ffffff"/>
      <path d="M54 76 Q60 80 66 76" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    `, '#e8eaf6'),
  },
  {
    id: 12,
    name: 'Party Star',
    url: toSvgDataUrl(`
      <polygon points="60,22 70,45 95,48 76,65 81,90 60,77 39,90 44,65 25,48 50,45" fill="#ffca28" stroke="#f57f17" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="52" cy="58" r="3" fill="#3e2723"/>
      <circle cx="68" cy="58" r="3" fill="#3e2723"/>
      <path d="M54 66 Q60 71 66 66" fill="none" stroke="#3e2723" stroke-width="2" stroke-linecap="round"/>
    `, '#fffde7'),
  },
];
