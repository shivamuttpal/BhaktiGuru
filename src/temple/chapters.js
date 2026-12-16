/**
 * Chapter choreography for the 3D world.
 *
 * The page reports a continuous "journey" value: section i covers [i, i+1).
 * Camera keys and palette keys are placed on that axis and blended smoothly.
 * `m` gives a portrait (mobile) framing; without it the desktop framing is
 * pulled back and centred automatically.
 */

export const CHAPTERS = [
  { id: 'home', n: '१', name: 'The Mysterious Temple' },
  { id: 'gates', n: '२', name: 'Parikrama' },
  { id: 'courtyard', n: '३', name: 'The Courtyard of Devotion' },
  { id: 'maharishi', n: '४', name: 'The Secret Chamber' },
  { id: 'kundli', n: '५', name: 'The Hall of Kundli' },
  { id: 'muhurat', n: '६', name: 'Auspicious Beginnings' },
  { id: 'temples', n: '७', name: 'The Sacred Temple Map' },
  { id: 'companion', n: '८', name: 'Your Daily Companion' },
  { id: 'philosophy', n: '९', name: 'Our Philosophy' },
  { id: 'community', n: '१०', name: 'The Community' },
  { id: 'supporters', n: '११', name: 'Founding Supporters' },
  { id: 'finale', n: '१२', name: 'Grand Finale' },
];

const v = (x, y, z) => [x, y, z];

export const CAMERA_KEYS = [
  { at: 0.0, pos: v(-4.2, 2.0, 21), look: v(-4.2, 5.4, -10), m: { pos: v(0, 2.4, 25), look: v(0, 6.2, -10) } },
  { at: 0.55, pos: v(-2.4, 1.9, 17.5), look: v(-1.6, 4.6, -10), m: { pos: v(0, 2.3, 21), look: v(0, 5.2, -10) } },
  { at: 1.05, pos: v(0, 1.9, 12.5), look: v(0, 3.2, -6), m: { pos: v(0, 2.0, 16), look: v(0, 3.6, -6) } },
  { at: 1.8, pos: v(0, 1.9, 4.6), look: v(0, 2.7, -10), m: { pos: v(0, 1.9, 6.5), look: v(0, 2.8, -10) } },
  { at: 2.08, pos: v(0, 1.8, -1.6), look: v(0, 2.3, -12), m: { pos: v(0, 1.9, 0.4), look: v(0, 2.3, -12) } },
  { at: 2.92, pos: v(0, 1.85, -2.6), look: v(0, 2.3, -12), m: { pos: v(0, 1.9, -0.6), look: v(0, 2.3, -12) } },
  { at: 3.5, pos: v(3.6, 3.4, -12.6), look: v(-0.6, 6.0, -24), m: { pos: v(1.5, 3.4, -9.5), look: v(0, 6.2, -24) } },
  { at: 4.5, pos: v(0, 10, -3), look: v(0, 41, -62), m: { pos: v(0, 9, 2), look: v(0, 42, -62) } },
  { at: 5.5, pos: v(17, 6, -11), look: v(0, 6, -26) },
  { at: 6.5, pos: v(0, 36, 9), look: v(0, 0, -17) },
  { at: 7.5, pos: v(-15, 5, -5), look: v(0, 6.5, -26) },
  { at: 8.5, pos: v(-7, 2.4, 9), look: v(0, 7, -26) },
  { at: 9.5, pos: v(4.5, 2.2, 13), look: v(0, 5, -20) },
  { at: 10.5, pos: v(0, 2.2, 16), look: v(0, 6, -20) },
  { at: 11.35, pos: v(0, 1.9, 17.5), look: v(0, 6.2, -18), m: { pos: v(0, 2.2, 24), look: v(0, 6.8, -18) } },
  { at: 12.0, pos: v(0, 2.5, 22), look: v(0, 7.2, -18), m: { pos: v(0, 2.8, 29), look: v(0, 7.6, -18) } },
];

/* Palettes. lit = lamps and emissive glow, stars = night sky. */
const P = {
  sunrise: { top: '#C9B3D9', horizon: '#FFD9A6', bottom: '#E8C8A2', sun: '#FFC46B', sunAmt: 1, sunY: 0.12, stars: 0, hemi: 0.9, key: 1.6, lit: 0.25, ember: 0.25, mist: 0.9, exposure: 1.0 },
  gold: { top: '#E7BE86', horizon: '#FFE3A8', bottom: '#E9C68E', sun: '#FFB347', sunAmt: 1.3, sunY: 0.2, stars: 0, hemi: 1.0, key: 1.7, lit: 0.55, ember: 0.7, mist: 0.5, exposure: 1.05 },
  ember: { top: '#3B1528', horizon: '#B85A2E', bottom: '#5A2A1A', sun: '#FF8A3D', sunAmt: 0.8, sunY: 0.04, stars: 0.25, hemi: 0.45, key: 0.7, lit: 0.9, ember: 1, mist: 0.2, exposure: 1.0 },
  night: { top: '#080C2A', horizon: '#2A2660', bottom: '#14122E', sun: '#6A6AD8', sunAmt: 0.0, sunY: -0.2, stars: 1, hemi: 0.3, key: 0.25, lit: 1, ember: 0.6, mist: 0.0, exposure: 1.0 },
  dawn: { top: '#AFC3E8', horizon: '#FFD7B2', bottom: '#E7CDB0', sun: '#FFC27A', sunAmt: 1, sunY: 0.1, stars: 0, hemi: 0.95, key: 1.6, lit: 0.2, ember: 0.2, mist: 0.8, exposure: 1.0 },
  day: { top: '#B9D0EA', horizon: '#FFF0DC', bottom: '#EAD8BC', sun: '#FFE0A0', sunAmt: 0.8, sunY: 0.35, stars: 0, hemi: 1.05, key: 1.9, lit: 0.1, ember: 0.15, mist: 0.35, exposure: 1.0 },
  burgundy: { top: '#2A0818', horizon: '#7A2547', bottom: '#3E0D23', sun: '#FF9A5A', sunAmt: 0.5, sunY: 0.03, stars: 0.4, hemi: 0.45, key: 0.6, lit: 0.9, ember: 0.9, mist: 0.1, exposure: 1.0 },
  dusk: { top: '#24113D', horizon: '#E27B4B', bottom: '#4A2230', sun: '#FF9A5A', sunAmt: 1.1, sunY: 0.02, stars: 0.55, hemi: 0.5, key: 0.75, lit: 1, ember: 1, mist: 0.3, exposure: 1.05 },
};

export const PALETTE_KEYS = [
  { at: 0, p: P.sunrise }, { at: 0.95, p: P.sunrise },
  { at: 1.55, p: P.gold }, { at: 2.92, p: P.gold },
  { at: 3.35, p: P.ember }, { at: 3.8, p: P.ember },
  { at: 4.25, p: P.night }, { at: 4.85, p: P.night },
  { at: 5.35, p: P.dawn }, { at: 5.9, p: P.dawn },
  { at: 6.4, p: P.day }, { at: 9.7, p: P.day },
  { at: 10.3, p: P.burgundy }, { at: 10.85, p: P.burgundy },
  { at: 11.3, p: P.dusk }, { at: 12, p: P.dusk },
];
