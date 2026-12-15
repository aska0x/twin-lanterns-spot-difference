// config.js — board geometry, the difference catalogue and the six scenes.
// Every difference is one named change between the left picture and the right
// one; a level picks a subset, so later scenes hide more, subtler changes.

export const BOARD = {
  width: 1280, height: 720,
  panelW: 600, panelH: 500, panelY: 104,
  leftX: 24, rightX: 656,
};

// id -> where it sits in a panel (600x500 scene space), how generous the
// click ring is, and the line the game shows when you find it.
export const DIFFERENCES = {
  bird:     { x: 196, y: 84,  r: 34, label: 'One bird has flown away' },
  lantern:  { x: 306, y: 150, r: 32, label: 'The red lantern turned teal' },
  window:   { x: 118, y: 302, r: 32, label: 'A lit window went dark' },
  sail:     { x: 438, y: 356, r: 40, label: 'The sail lost its stripe' },
  flag:     { x: 528, y: 196, r: 32, label: 'The tower flag changed colour' },
  fish:     { x: 352, y: 442, r: 36, label: 'The jumping fish is gone' },
  flowers:  { x: 84,  y: 458, r: 38, label: 'Two flowers vanished' },
  sign:     { x: 248, y: 336, r: 36, label: 'The tea sign now says pie' },
  smoke:    { x: 176, y: 222, r: 34, label: 'The chimney smoke stopped' },
  cloud:    { x: 468, y: 76,  r: 42, label: 'A small cloud drifted off' },
  apples:   { x: 548, y: 318, r: 38, label: 'The tree lost its apples' },
  barrels:  { x: 58,  y: 398, r: 34, label: 'A barrel rolled away' },
  cat:      { x: 156, y: 246, r: 32, label: 'The roof cat slipped away' },
  awning:   { x: 452, y: 292, r: 38, label: 'The stall awning changed stripes' },
  moon:     { x: 84,  y: 72,  r: 38, label: 'The moon gained a crater' },
  boatlamp: { x: 500, y: 420, r: 34, label: 'The boat lamp went out' },
};

export const LEVELS = [
  {
    name: 'Harbour Dusk', seconds: 150, hints: 3,
    diffs: ['bird', 'lantern', 'window', 'sail', 'fish'],
    theme: { skyTop: '#2b2a6e', skyBot: '#f2a65a', hill: '#3d4a7a', hillFar: '#565f96',
      ground: '#1d6f7a', groundDark: '#15525c', roof: '#8a3b4f', wall: '#f4e3c2',
      tree: '#2e7d5b', sun: '#ffd98a', sunY: 120, night: 0.25, snow: false, sign: 'TEA' },
  },
  {
    name: 'Orchard Morning', seconds: 160, hints: 3,
    diffs: ['cloud', 'smoke', 'sign', 'apples', 'flowers', 'barrels'],
    theme: { skyTop: '#7ec8e3', skyBot: '#fdf3d8', hill: '#7fb069', hillFar: '#a7c98b',
      ground: '#5da271', groundDark: '#47855a', roof: '#b5542d', wall: '#fff6e0',
      tree: '#3f9142', sun: '#fff3b0', sunY: 70, night: 0, snow: false, sign: 'TEA' },
  },
  {
    name: 'Night Market', seconds: 170, hints: 3,
    diffs: ['moon', 'lantern', 'cat', 'awning', 'window', 'sign', 'boatlamp'],
    theme: { skyTop: '#120f33', skyBot: '#4a2a6e', hill: '#241d4d', hillFar: '#372b66',
      ground: '#1b3a5c', groundDark: '#122a44', roof: '#5c2e5e', wall: '#e8d8b8',
      tree: '#1f5c46', sun: '#f6ead2', sunY: 72, night: 1, snow: false, sign: 'TEA' },
  },
  {
    name: 'Alpine Cabin', seconds: 180, hints: 2,
    diffs: ['bird', 'smoke', 'flag', 'window', 'cat', 'barrels', 'flowers', 'cloud'],
    theme: { skyTop: '#a8d8ea', skyBot: '#eef7fb', hill: '#dfeef5', hillFar: '#bcd9e8',
      ground: '#e8f2f7', groundDark: '#c3dcea', roof: '#6e3b2a', wall: '#f7ead2',
      tree: '#2a6e5e', sun: '#fff7cc', sunY: 66, night: 0, snow: true, sign: 'TEA' },
  },
  {
    name: 'Oasis Noon', seconds: 190, hints: 2,
    diffs: ['cloud', 'lantern', 'sign', 'awning', 'sail', 'fish', 'apples', 'flag', 'moon'],
    theme: { skyTop: '#3aa7c9', skyBot: '#fbe8b8', hill: '#e0b36a', hillFar: '#edcb8d',
      ground: '#2a9d8f', groundDark: '#1f7a6e', roof: '#c1662e', wall: '#fdf0d0',
      tree: '#2e8b57', sun: '#fff2a8', sunY: 60, night: 0, snow: false, sign: 'TEA' },
  },
  {
    name: 'Lantern Festival', seconds: 210, hints: 2,
    diffs: ['moon', 'bird', 'lantern', 'smoke', 'cat', 'window', 'sign', 'awning', 'sail', 'boatlamp'],
    theme: { skyTop: '#1a1446', skyBot: '#8a3b6e', hill: '#2e2660', hillFar: '#453a7d',
      ground: '#14425e', groundDark: '#0e3046', roof: '#7a2e4f', wall: '#f2dfbc',
      tree: '#256b4e', sun: '#f6ead2', sunY: 76, night: 1, snow: false, sign: 'TEA' },
  },
];

export const SCORE = { find: 150, comboStep: 25, mistakeSeconds: 5, hintCost: 75 };
