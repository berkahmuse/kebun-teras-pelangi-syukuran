// Game data for Kebun Teras Pelangi: crops, seasons, weather, terraces, market orders.
// All numbers are tuned so a 28-day season rewards planning: fast cheap leafy
// crops pay the bills early, slow fruit pays big in its favourite season.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const DAYS_TOTAL = 28;
export const DAYS_PER_SEASON = 7;
export const COIN_TARGET = 250;
export const ORDER_TARGET = 6;
export const START_COINS = 60;

// Three terraces down a hillside. Each has its own microclimate:
// the sunny top terrace grows fast but dries out, the shady bottom terrace
// holds water longest but grows slowest.
export const TERRACES = [
  { id: 'atas', name: 'Teras Atas', tag: 'Cerah', growth: 1.25, dry: 1.5, waterHold: 0.6, y: 96, color: '#8fce6a', soil: '#7a5230' },
  { id: 'tengah', name: 'Teras Tengah', tag: 'Seimbang', growth: 1.0, dry: 1.0, waterHold: 1.0, y: 258, color: '#79c25e', soil: '#6e4a2a' },
  { id: 'bawah', name: 'Teras Bawah', tag: 'Lembap', growth: 0.85, dry: 0.65, waterHold: 1.6, y: 420, color: '#6db35a', soil: '#5f4026' },
];
export const BEDS_PER_TERRACE = 5;

export const SEASONS = [
  { id: 'semi', name: 'Semi', color: '#7ec850', sky: '#bfe8ff', leaf: '#8fce6a' },
  { id: 'panas', name: 'Panas', color: '#f2b134', sky: '#ffe9a8', leaf: '#a8c94e' },
  { id: 'gugur', name: 'Gugur', color: '#e07840', sky: '#ffd9b0', leaf: '#d08a3e' },
  { id: 'dingin', name: 'Dingin', color: '#7fb8dd', sky: '#dceefb', leaf: '#9db8a0' },
];

export function seasonOf(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

// crop: days = days to ripen at growth 1.0; price = coins per harvest;
// fav = seasons where it pays 1.5x; flower = bees visit it; seed = buy price.
export const CROPS = {
  bayam:    { name: 'Bayam',    emoji: '🥬', days: 2, price: 5,  seed: 2,  fav: ['semi', 'panas'], flower: false, color: '#3f9e4d', desc: 'Cepat panen, murah meriah' },
  wortel:   { name: 'Wortel',   emoji: '🥕', days: 3, price: 8,  seed: 3,  fav: ['gugur', 'dingin'], flower: false, color: '#e07830', desc: 'Tahan dingin, setia' },
  stroberi: { name: 'Stroberi', emoji: '🍓', days: 4, price: 14, seed: 6,  fav: ['semi', 'panas'], flower: true,  color: '#e23b4e', desc: 'Manis, disukai lebah' },
  tomat:    { name: 'Tomat',    emoji: '🍅', days: 4, price: 15, seed: 6,  fav: ['panas'],        flower: true,  color: '#d92b1f', desc: 'Raja musim panas' },
  cabai:    { name: 'Cabai',    emoji: '🌶️', days: 5, price: 18, seed: 7,  fav: ['panas', 'gugur'], flower: false, color: '#c22e1e', desc: 'Pedas, harga tinggi' },
  jagung:   { name: 'Jagung',   emoji: '🌽', days: 5, price: 16, seed: 7,  fav: ['panas'],        flower: false, color: '#f2c230', desc: 'Sahabat labu' },
  terong:   { name: 'Terong',   emoji: '🍆', days: 6, price: 20, seed: 8,  fav: ['gugur'],        flower: false, color: '#7a3fa0', desc: 'Ungu musim gugur' },
  labu:     { name: 'Labu',     emoji: '🎃', days: 7, price: 26, seed: 10, fav: ['gugur'],        flower: true,  color: '#e07b28', desc: 'Panen besar akhir musim' },
};
export const CROP_ORDER = ['bayam', 'wortel', 'stroberi', 'tomat', 'cabai', 'jagung', 'terong', 'labu'];

// Companion pairs: planting them side by side on one terrace grows both faster.
export const COMPANIONS = [
  ['jagung', 'labu'],
  ['tomat', 'wortel'],
  ['stroberi', 'bayam'],
];
export const COMPANION_BONUS = 0.25;

export const TOOLS = [
  { id: 'hoe',      name: 'Cangkul',       key: '1', emoji: '⛏️', desc: 'Gemburkan bedeng' },
  { id: 'can',      name: 'Kaleng Siram',  key: '2', emoji: '🚿', desc: 'Siram sampai basah' },
  { id: 'basket',   name: 'Keranjang',     key: '3', emoji: '🧺', desc: 'Panen yang matang' },
  { id: 'compost',  name: 'Kompos',        key: '4', emoji: '🌱', desc: 'Pulihkan kesuburan' },
  { id: 'scarecrow',name: 'Orang-orangan', key: '5', emoji: '🎃', desc: 'Usir burung pipit' },
];

// Seed keys Q W E R T Y U I map to the 8 crops in CROP_ORDER.
export const SEED_KEYS = { q: 'bayam', w: 'wortel', e: 'stroberi', r: 'tomat', t: 'cabai', y: 'jagung', u: 'terong', i: 'labu' };

export const WEATHERS = {
  cerah:   { name: 'Cerah',   emoji: '☀️', rain: false, dry: 1.0 },
  hujan:   { name: 'Hujan',   emoji: '🌧️', rain: true,  dry: 0.0 },
  berawan: { name: 'Berawan', emoji: '⛁', rain: false, dry: 0.7 },
  panas:   { name: 'Terik',   emoji: '🔥', rain: false, dry: 1.8 },
};

export const START_SEEDS = { bayam: 3, wortel: 3, stroberi: 2, tomat: 2, cabai: 1, jagung: 1, terong: 1, labu: 1 };
export const START_COMPOST = 2;

// Market orders: each week (days 1, 8, 15, 22) three orders appear. Deliver
// from the harvest crates before Sunday ends; finishing all three pays a bonus.
export const ORDER_REWARD_MULT = 1.2;
export const WEEK_BONUS = 20;
