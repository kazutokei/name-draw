// Occasions → themes.
// Each occasion maps to a visual theme (see the [data-theme] blocks in App.css)
// plus a little copy so the app feels made for the event, not just recoloured.

export const DEFAULT_OCCASION = 'exchange';

export const OCCASIONS = [
  {
    id: 'exchange',
    label: 'Gift exchange',
    theme: 'general',
    greeting: 'Draw a name',
    tagline: 'Pick, swap and surprise',
    themeColor: '#1b1850',
  },
  {
    id: 'christmas',
    label: 'Christmas',
    theme: 'christmas',
    greeting: 'Happy Holidays',
    tagline: 'Swap gifts, share the cheer',
    themeColor: '#0f1f45',
  },
  {
    id: 'newyear',
    label: "New Year's Eve",
    theme: 'newyear',
    greeting: 'Countdown time',
    tagline: 'Make the new year start with a surprise',
    themeColor: '#0c1236',
  },
  {
    id: 'eid',
    label: 'Eid gift exchange',
    theme: 'eid',
    greeting: 'Eid Mubarak',
    tagline: 'Share gifts, share the joy',
    themeColor: '#07302d',
  },
  {
    id: 'valentine',
    label: "Valentine's Day",
    theme: 'valentine',
    greeting: 'Spread the love',
    tagline: 'Draw a name, make someone smile',
    themeColor: '#451030',
  },
  {
    id: 'other',
    label: 'Other',
    theme: 'general',
    greeting: 'Draw a name',
    tagline: 'Pick, swap and surprise',
    themeColor: '#1b1850',
  },
];

export const getOccasion = (id) =>
  OCCASIONS.find((o) => o.id === id) || OCCASIONS[0];

// Name suggested for the celebration, e.g. "Christmas 2026".
export const suggestedName = (id) => {
  if (id === 'other') return '';
  return `${getOccasion(id).label} ${new Date().getFullYear()}`;
};

// Apply a theme to the whole document so body, scene, cards and
// SweetAlert popups all pick up the same variables.
export const applyTheme = (occasionId) => {
  const occasion = getOccasion(occasionId);
  const root = document.documentElement;
  root.setAttribute('data-theme', occasion.theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', occasion.themeColor);
};
