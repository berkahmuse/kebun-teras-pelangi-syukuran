// Staged scenes for the four screenshots. Each one builds a deterministic
// garden state (same seed every time) that shows the game at its best:
// beds with crops at several growth stages, the watering can in hand, the
// seed + harvest inventory and the season calendar on screen.
import { CROP_ORDER } from './config.js';
import { makeWeekOrders } from './state.js';

function setBed(garden, terrace, bed, crop, growth, water, fertility) {
  const b = garden.beds[terrace * 5 + bed];
  b.tilled = true;
  b.crop = crop;
  b.growth = growth;
  b.water = water;
  b.fertility = fertility === undefined ? 3 : fertility;
  b.plantedDay = garden.day - 2;
  return b;
}

function clearMessage(garden) {
  garden.message = '';
  garden.messageUntil = 0;
}

export function stageShot(garden, name) {
  garden.paused = false;
  garden.helpOpen = false;
  garden.over = false;
  garden.tool = 'can';
  garden.selectedSeed = 'tomat';
  clearMessage(garden);

  if (name === 'cover') {
    // Summer day 10: the hillside in full colour, crops at every stage,
    // gardener mid-terrace holding the watering can.
    garden.day = 10;
    garden.coins = 132;
    garden.weatherToday = 'cerah';
    garden.weatherTomorrow = 'hujan';
    garden.bees = 64;
    garden.compost = 3;
    garden.seeds = { bayam: 2, wortel: 4, stroberi: 1, tomat: 3, cabai: 2, jagung: 1, terong: 2, labu: 1 };
    garden.harvested = { bayam: 2, wortel: 1, stroberi: 0, tomat: 3, cabai: 0, jagung: 0, terong: 0, labu: 0 };
    setBed(garden, 0, 0, 'tomat', 1, 70, 3).bee = true;
    setBed(garden, 0, 1, 'tomat', 0.55, 80, 3);
    setBed(garden, 0, 2, 'stroberi', 0.85, 60, 2);
    setBed(garden, 0, 3, 'cabai', 0.3, 90, 3);
    setBed(garden, 0, 4, 'bayam', 1, 65, 3);
    setBed(garden, 1, 0, 'wortel', 0.45, 75, 3);
    setBed(garden, 1, 1, 'wortel', 1, 50, 2);
    setBed(garden, 1, 2, 'jagung', 0.7, 85, 3);
    setBed(garden, 1, 3, 'labu', 0.4, 70, 3);
    setBed(garden, 1, 4, 'tomat', 0.15, 95, 3);
    setBed(garden, 2, 0, 'bayam', 0.6, 95, 3);
    setBed(garden, 2, 1, 'stroberi', 1, 55, 2).bee = true;
    setBed(garden, 2, 2, 'wortel', 0.25, 100, 3);
    garden.beds[2 * 5 + 3].tilled = true;
    garden.beds[2 * 5 + 3].water = 40;
    garden.scarecrows = [false, true, false];
    garden.orders = makeWeekOrders(garden, 8);
    garden.orders[0].done = true;
    garden.gardener.x = 470;
    garden.gardener.y = 330;
    garden.gardener.facing = 1;
  } else if (name === 'plant') {
    // Spring day 2: first morning — tilled beds, first sprouts, hoe in hand.
    garden.day = 2;
    garden.coins = 48;
    garden.weatherToday = 'berawan';
    garden.weatherTomorrow = 'cerah';
    garden.bees = 20;
    garden.compost = 2;
    garden.tool = 'hoe';
    garden.selectedSeed = 'bayam';
    garden.seeds = { bayam: 3, wortel: 3, stroberi: 2, tomat: 2, cabai: 1, jagung: 1, terong: 1, labu: 1 };
    garden.harvested = Object.fromEntries(CROP_ORDER.map((c) => [c, 0]));
    setBed(garden, 0, 0, 'bayam', 0.15, 90, 3);
    setBed(garden, 0, 1, 'wortel', 0.1, 85, 3);
    setBed(garden, 0, 2, 'stroberi', 0.12, 80, 3);
    garden.beds[0 * 5 + 3].tilled = true;
    garden.beds[0 * 5 + 3].water = 30;
    garden.beds[0 * 5 + 4].tilled = true;
    setBed(garden, 1, 0, 'tomat', 0.08, 95, 3);
    setBed(garden, 1, 1, 'bayam', 0.2, 90, 3);
    garden.beds[1 * 5 + 2].tilled = true;
    garden.beds[1 * 5 + 2].water = 25;
    garden.orders = makeWeekOrders(garden, 1);
    garden.gardener.x = 300;
    garden.gardener.y = 168;
    garden.gardener.facing = 1;
  } else if (name === 'market') {
    // Autumn day 16: harvest day — ripe pumpkins and eggplants, full crates,
    // one market order already delivered.
    garden.day = 16;
    garden.coins = 214;
    garden.weatherToday = 'cerah';
    garden.weatherTomorrow = 'cerah';
    garden.bees = 82;
    garden.compost = 5;
    garden.seeds = { bayam: 1, wortel: 2, stroberi: 0, tomat: 1, cabai: 1, jagung: 0, terong: 1, labu: 2 };
    garden.harvested = { bayam: 1, wortel: 3, stroberi: 2, tomat: 2, cabai: 1, jagung: 2, terong: 1, labu: 2 };
    setBed(garden, 0, 0, 'labu', 1, 60, 2).bee = true;
    setBed(garden, 0, 1, 'labu', 0.9, 70, 3);
    setBed(garden, 0, 2, 'terong', 1, 55, 2);
    setBed(garden, 0, 3, 'cabai', 1, 65, 3);
    setBed(garden, 0, 4, 'tomat', 0.5, 80, 3);
    setBed(garden, 1, 0, 'jagung', 1, 50, 2);
    setBed(garden, 1, 1, 'wortel', 1, 60, 3);
    setBed(garden, 1, 2, 'wortel', 0.6, 75, 3);
    setBed(garden, 1, 3, 'bayam', 1, 70, 2);
    setBed(garden, 2, 0, 'terong', 0.75, 85, 3);
    setBed(garden, 2, 1, 'labu', 0.35, 90, 3);
    garden.beds[2 * 5 + 2].tilled = true;
    garden.beds[2 * 5 + 2].water = 45;
    garden.scarecrows = [true, true, false];
    garden.orders = makeWeekOrders(garden, 15);
    garden.orders[1].done = true;
    garden.ordersDone = 3;
    garden.gardener.x = 300;
    garden.gardener.y = 170;
    garden.gardener.facing = 1;
    garden.tool = 'basket';
  } else if (name === 'winter') {
    // Winter day 26: snow on the terraces, the calendar showing all four
    // seasons, hardy carrots still growing in the cold.
    garden.day = 26;
    garden.coins = 238;
    garden.weatherToday = 'cerah';
    garden.weatherTomorrow = 'hujan';
    garden.bees = 35;
    garden.compost = 4;
    garden.seeds = { bayam: 0, wortel: 2, stroberi: 0, tomat: 0, cabai: 1, jagung: 0, terong: 0, labu: 1 };
    garden.harvested = { bayam: 0, wortel: 4, stroberi: 0, tomat: 1, cabai: 0, jagung: 0, terong: 2, labu: 1 };
    setBed(garden, 0, 0, 'wortel', 0.8, 60, 2);
    setBed(garden, 0, 1, 'wortel', 1, 50, 2);
    setBed(garden, 0, 2, 'cabai', 0.4, 55, 2);
    garden.beds[0 * 5 + 3].tilled = true;
    garden.beds[0 * 5 + 3].water = 30;
    setBed(garden, 1, 0, 'wortel', 0.55, 70, 3);
    setBed(garden, 1, 1, 'labu', 0.65, 65, 2);
    setBed(garden, 2, 0, 'wortel', 0.3, 80, 3);
    setBed(garden, 2, 1, 'wortel', 0.9, 75, 2);
    garden.scarecrows = [true, false, true];
    garden.orders = makeWeekOrders(garden, 22);
    garden.orders[0].done = true;
    garden.orders[2].done = true;
    garden.ordersDone = 5;
    garden.gardener.x = 240;
    garden.gardener.y = 168;
    garden.gardener.facing = 1;
  } else {
    throw new Error(`unknown shot: ${name}`);
  }
  garden.weatherTomorrow = garden.weather[Math.min(27, garden.day)] || 'cerah';
}
