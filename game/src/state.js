// Garden state: terraces, beds, gardener, coins, inventory, orders, bees, weather.
// Pure data + tiny helpers; the rules live in rules.js, drawing in render.js.
import { BEDS_PER_TERRACE, CROPS, CROP_ORDER, START_COINS, START_COMPOST, START_SEEDS, TERRACES, WEATHERS } from './config.js';
import { makeRng, pick } from './random.js';

export const BED_W = 118;
export const BED_H = 92;
export const BED_GAP = 14;

// Bed rectangles, computed once so input, rules and render agree on geometry.
export function bedRect(terraceIndex, bedIndex) {
  const t = TERRACES[terraceIndex];
  const x = 24 + bedIndex * (BED_W + BED_GAP);
  return { x, y: t.y + 34, w: BED_W, h: BED_H, cx: x + BED_W / 2, cy: t.y + 34 + BED_H / 2 };
}

export function newBed(terraceIndex, bedIndex) {
  return {
    terrace: terraceIndex,
    bed: bedIndex,
    tilled: false,
    crop: null,       // crop id or null
    growth: 0,        // 0..1, ripe at 1
    water: 0,         // 0..100
    fertility: 3,     // 0..3, harvest costs 1
    bird: false,      // a pipit is pecking this ripe crop
    bee: false,       // a bee visited: harvest pays +50%
    plantedDay: 0,
  };
}

export function createGarden(seed) {
  const rng = makeRng(seed);
  const beds = [];
  for (let t = 0; t < TERRACES.length; t++) {
    for (let b = 0; b < BEDS_PER_TERRACE; b++) beds.push(newBed(t, b));
  }
  const garden = {
    seed,
    rng,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvested: Object.fromEntries(CROP_ORDER.map((c) => [c, 0])),
    compost: START_COMPOST,
    ordersDone: 0,
    weekBonus: 0,
    orders: [],
    weatherToday: 'cerah',
    weatherTomorrow: 'cerah',
    weather: [],
    bees: 20,          // hive happiness 0..100
    scarecrows: [false, false, false], // one per terrace
    beds,
    tool: 'can',
    selectedSeed: 'tomat',
    gardener: { x: 380, y: 330, facing: 1, walking: 0 },
    message: 'Selamat datang di Kebun Teras Pelangi! Cangkul bedeng, tanam, siram, panen.',
    messageUntil: 0,
    paused: false,
    helpOpen: false,
    over: false,
    overTitle: '',
    overDetail: '',
    muted: false,
    stats: { planted: 0, watered: 0, harvestedCount: 0, earned: 0 },
    anims: [],         // floating +coins / sparkle popups
    birds: [],         // bird positions for the bird-visit animation
    beesFlying: [],    // bee positions for the ambient bee animation
  };
  garden.weather = rollWeatherForecast(garden);
  garden.orders = makeWeekOrders(garden, 1);
  return garden;
}

export function seasonIndex(day) {
  return Math.min(3, Math.floor((day - 1) / 7));
}

// Roll a 28-day forecast once, seeded, so the calendar and the forecast agree.
export function rollWeatherForecast(garden) {
  const rng = makeRng(garden.seed * 31 + 7);
  const out = [];
  for (let d = 1; d <= 28; d++) {
    const r = rng();
    out.push(r < 0.58 ? 'cerah' : r < 0.78 ? 'hujan' : r < 0.9 ? 'berawan' : 'panas');
  }
  return out;
}

export function weatherFor(garden, day) {
  return garden.weather[Math.min(27, Math.max(0, day - 1))] || 'cerah';
}

export function weatherInfo(garden, day) {
  return WEATHERS[weatherFor(garden, day)];
}

// Three market orders for the week starting on `weekStartDay` (1, 8, 15, 22).
// Each order wants 2-4 units of one or two crops, paying market price x1.2.
export function makeWeekOrders(garden, weekStartDay) {
  const rng = makeRng(garden.seed * 97 + weekStartDay);
  const week = Math.floor((weekStartDay - 1) / 7);
  const pool = CROP_ORDER.filter((c) => CROPS[c].days <= 4 + week);
  const orders = [];
  for (let i = 0; i < 3; i++) {
    const first = pick(rng, pool);
    const items = [{ crop: first, count: 2 + Math.floor(rng() * 3) }];
    if (rng() < 0.5) {
      const second = pick(rng, pool.filter((c) => c !== first));
      items.push({ crop: second, count: 2 + Math.floor(rng() * 2) });
    }
    const reward = items.reduce((sum, it) => sum + it.count * CROPS[it.crop].price, 0);
    orders.push({ id: `w${week + 1}o${i + 1}`, week: week + 1, items, reward: Math.round(reward * 1.2), done: false });
  }
  return orders;
}

export function bedAt(garden, x, y) {
  for (const bed of garden.beds) {
    const r = bedRect(bed.terrace, bed.bed);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return bed;
  }
  return null;
}

export function terraceBeds(garden, terraceIndex) {
  return garden.beds.filter((b) => b.terrace === terraceIndex);
}

export function ripeBeds(garden) {
  return garden.beds.filter((b) => b.crop && b.growth >= 1);
}

export function floweringCount(garden) {
  return garden.beds.filter((b) => b.crop && CROPS[b.crop].flower && b.growth >= 0.5).length;
}

export function say(garden, text, ms = 3600) {
  garden.message = text;
  garden.messageUntil = performance.now() + ms;
}
