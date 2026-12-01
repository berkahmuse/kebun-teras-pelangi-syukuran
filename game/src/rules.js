// Game rules: tilling, planting, watering, harvest, compost, scarecrows,
// day advance (growth, water, weather, birds, bees), market orders and winning.
// Everything here is pure state mutation so the playtest can drive it directly.
import {
  BEDS_PER_TERRACE, COMPANION_BONUS, COMPANIONS, COIN_TARGET, CROPS, DAYS_TOTAL,
  ORDER_TARGET, SEASONS, TERRACES, WEEK_BONUS,
} from './config.js';
import {
  bedRect, floweringCount, makeWeekOrders, say, seasonIndex, terraceBeds, weatherFor, weatherInfo,
} from './state.js';

export function isRipe(bed) {
  return bed.crop !== null && bed.growth >= 1;
}

export function growthRate(garden, bed) {
  const crop = CROPS[bed.crop];
  const terrace = TERRACES[bed.terrace];
  const season = SEASONS[seasonIndex(garden.day)];
  let rate = (1 / crop.days) * terrace.growth;
  if (crop.fav.includes(season.id)) rate *= 1.25;
  if (season.id === 'dingin' && !crop.fav.includes('dingin')) rate *= 0.5;
  if (hasCompanion(garden, bed)) rate *= 1 + COMPANION_BONUS;
  return rate;
}

// A bed grows faster when a companion crop grows in a neighbouring bed.
export function hasCompanion(garden, bed) {
  if (!bed.crop) return false;
  const neighbours = terraceBeds(garden, bed.terrace).filter(
    (b) => b !== bed && Math.abs(b.bed - bed.bed) === 1 && b.crop,
  );
  return neighbours.some((n) =>
    COMPANIONS.some(([a, b]) =>
      (a === bed.crop && b === n.crop) || (b === bed.crop && a === n.crop)),
  );
}

export function harvestValue(garden, bed) {
  const crop = CROPS[bed.crop];
  const season = SEASONS[seasonIndex(garden.day)];
  let value = crop.price;
  if (crop.fav.includes(season.id)) value = Math.round(value * 1.5);
  if (bed.bee) value = Math.round(value * 1.5);
  return value;
}

export function addAnim(garden, x, y, text, color) {
  garden.anims.push({ x, y, text, color: color || '#fff', born: performance.now(), life: 1400 });
}

export function useToolOn(garden, bed, play) {
  const r = bedRect(bed.terrace, bed.bed);
  switch (garden.tool) {
    case 'hoe': {
      if (bed.crop) { say(garden, 'Bedeng ini sudah ditanami — panen dulu sebelum dicangkul.'); play('error'); return false; }
      if (bed.tilled) { say(garden, 'Bedeng ini sudah gembur, siap ditanam.'); return false; }
      bed.tilled = true;
      bed.water = Math.max(bed.water, 20);
      addAnim(garden, r.cx, r.y + 10, '✦ gembur!', '#d8b25a');
      play('hoe');
      return true;
    }
    case 'can': {
      if (!bed.tilled) { say(garden, 'Cangkul dulu bedengnya sebelum disiram.'); play('error'); return false; }
      bed.water = 100;
      garden.stats.watered += 1;
      addAnim(garden, r.cx, r.y + 10, '💧 segar!', '#6db9ff');
      play('water');
      return true;
    }
    case 'basket': {
      if (!isRipe(bed)) {
        say(garden, bed.crop ? 'Belum matang — tunggu sampai tumbuh penuh.' : 'Tidak ada yang bisa dipanen di sini.');
        play('error');
        return false;
      }
      const value = harvestValue(garden, bed);
      const crop = bed.crop;
      garden.coins += value;
      garden.stats.earned += value;
      garden.stats.harvestedCount += 1;
      garden.harvested[crop] += 1;
      garden.compost += 1;
      bed.fertility = Math.max(0, bed.fertility - 1);
      bed.crop = null;
      bed.growth = 0;
      bed.bird = false;
      bed.bee = false;
      addAnim(garden, r.cx, r.cy, `+${value} 🪙`, '#ffd94a');
      say(garden, `${CROPS[crop].name} dipanen! +${value} koin, +1 kompos.`);
      play('harvest');
      return true;
    }
    case 'compost': {
      if (garden.compost <= 0) { say(garden, 'Kompos habis — panen tanaman untuk membuat kompos.'); play('error'); return false; }
      if (bed.fertility >= 3) { say(garden, 'Tanah ini sudah subur penuh.'); return false; }
      garden.compost -= 1;
      bed.fertility += 1;
      addAnim(garden, r.cx, r.y + 10, '🌱 subur!', '#8fce6a');
      play('compost');
      return true;
    }
    case 'scarecrow': {
      if (garden.scarecrows[bed.terrace]) { say(garden, `${TERRACES[bed.terrace].name} sudah dijaga orang-orangan.`); return false; }
      if (garden.coins < 8) { say(garden, 'Orang-orangan butuh 8 koin.'); play('error'); return false; }
      garden.coins -= 8;
      garden.scarecrows[bed.terrace] = true;
      addAnim(garden, r.cx, r.y + 10, '🎃 dijaga!', '#ffb347');
      say(garden, `${TERRACES[bed.terrace].name} kini dijaga orang-orangan.`);
      play('scarecrow');
      return true;
    }
    default:
      return false;
  }
}

export function plantSeed(garden, bed, play) {
  const cropId = garden.selectedSeed;
  const crop = CROPS[cropId];
  if (!bed.tilled) { say(garden, 'Cangkul dulu bedengnya sebelum menanam.'); play('error'); return false; }
  if (bed.crop) { say(garden, 'Bedeng ini sudah ada tanamannya.'); play('error'); return false; }
  if (bed.fertility <= 0) { say(garden, 'Tanah ini tandus — beri kompos dulu.'); play('error'); return false; }
  if ((garden.seeds[cropId] || 0) <= 0) { say(garden, `${crop.name} habis — beli benih di panel kanan.`); play('error'); return false; }
  garden.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.growth = 0.02;
  bed.plantedDay = garden.day;
  bed.bee = false;
  garden.stats.planted += 1;
  const r = bedRect(bed.terrace, bed.bed);
  addAnim(garden, r.cx, r.y + 10, `${crop.emoji} ${crop.name}`, '#fff');
  say(garden, `${crop.name} ditanam — siram tiap hari supaya tumbuh.`);
  play('plant');
  return true;
}

export function buySeed(garden, cropId, play) {
  const crop = CROPS[cropId];
  if (garden.coins < crop.seed) { say(garden, `Butuh ${crop.seed} koin untuk benih ${crop.name}.`); play('error'); return false; }
  garden.coins -= crop.seed;
  garden.seeds[cropId] = (garden.seeds[cropId] || 0) + 1;
  garden.selectedSeed = cropId;
  play('coin');
  return true;
}

// Deliver one market order from the harvest crates.
export function deliverOrder(garden, order, play) {
  if (order.done) return false;
  for (const item of order.items) {
    if ((garden.harvested[item.crop] || 0) < item.count) {
      say(garden, `Butuh ${item.count}× ${CROPS[item.crop].name} di keranjang panen.`);
      play('error');
      return false;
    }
  }
  for (const item of order.items) garden.harvested[item.crop] -= item.count;
  order.done = true;
  garden.ordersDone += 1;
  garden.coins += order.reward;
  garden.stats.earned += order.reward;
  say(garden, `Pesanan ${order.id} diantar! +${order.reward} koin.`);
  play('order');
  const weekOrders = garden.orders.filter((o) => o.week === order.week);
  if (weekOrders.every((o) => o.done)) {
    garden.coins += WEEK_BONUS;
    garden.weekBonus += WEEK_BONUS;
    say(garden, `Semua pesanan minggu ${order.week} selesai! Bonus Juragan Pasar +${WEEK_BONUS} koin.`, 5200);
    play('weekbonus');
  }
  return true;
}

// One bird visits each day a ripe crop is left unguarded.
export function birdVisit(garden) {
  const ripe = garden.beds.filter((b) => isRipe(b) && !b.bird);
  if (ripe.length === 0) return;
  const target = ripe[Math.floor(garden.rng() * ripe.length)];
  if (garden.scarecrows[target.terrace]) {
    say(garden, `Burung pipit kabur — ${TERRACES[target.terrace].name} dijaga orang-orangan!`);
    return;
  }
  target.bird = true;
  const r = bedRect(target.terrace, target.bed);
  garden.birds.push({ x: r.cx, y: r.y - 6, born: performance.now(), life: 2600 });
  say(garden, `Burung pipit hinggap di ${CROPS[target.crop].name}! Panen cepat sebelum dimakan.`, 4600);
}

// Bees drift to flowering crops; a visited crop pays +50% at harvest.
export function beeVisit(garden) {
  const flowers = garden.beds.filter(
    (b) => b.crop && CROPS[b.crop].flower && b.growth >= 0.5 && b.growth < 1 && !b.bee,
  );
  if (flowers.length === 0) return;
  const target = flowers[Math.floor(garden.rng() * flowers.length)];
  target.bee = true;
  garden.bees = Math.min(100, garden.bees + 6);
  const r = bedRect(target.terrace, target.bed);
  garden.beesFlying.push({ x: r.cx, y: r.y + 20, born: performance.now(), life: 2200 });
}

export function endDay(garden, play) {
  if (garden.over) return false;
  const info = weatherInfo(garden, garden.day);
  // Growth: watered crops grow, dry ones stall; rain waters everything free.
  for (const bed of garden.beds) {
    if (!bed.crop) {
      if (bed.tilled && bed.fertility < 3) bed.fertility = Math.min(3, bed.fertility + 0.5);
      continue;
    }
    if (info.rain) bed.water = 100;
    if (bed.water > 0) {
      bed.growth = Math.min(1, bed.growth + growthRate(garden, bed));
      bed.water = Math.max(0, bed.water - 45 * info.dry * TERRACES[bed.terrace].dry * TERRACES[bed.terrace].waterHold);
    }
    if (bed.bird) {
      // A bird left overnight eats the ripe crop.
      const crop = bed.crop;
      bed.crop = null;
      bed.growth = 0;
      bed.bird = false;
      bed.bee = false;
      say(garden, `Burung pipit memakan ${CROPS[crop].name} semalam! Pasang orang-orangan.`, 5200);
    }
  }
  // Bees love flowers: hive happiness follows the blooming count.
  const flowers = floweringCount(garden);
  garden.bees = Math.max(5, Math.min(100, garden.bees + (flowers >= 3 ? 8 : flowers >= 1 ? 3 : -4)));
  if (flowers >= 1 && garden.rng() < 0.7) beeVisit(garden);
  if (garden.rng() < 0.45) birdVisit(garden);

  garden.day += 1;
  garden.weatherToday = weatherFor(garden, garden.day);
  garden.weatherTomorrow = weatherFor(garden, garden.day + 1);
  if (garden.day > DAYS_TOTAL) {
    finishGame(garden);
    play('finish');
    return true;
  }
  // New week, new orders.
  if ((garden.day - 1) % 7 === 0) {
    garden.orders = makeWeekOrders(garden, garden.day);
    say(garden, `Minggu baru! 3 pesanan pasar menanti — antar sebelum hari Minggu berakhir.`, 5200);
  } else if (info.rain) {
    say(garden, `Hujan semalam menyiram semua bedeng gratis. Hari ke-${garden.day}, ${weatherInfo(garden, garden.day).name}.`);
  } else {
    say(garden, `Hari ke-${garden.day} — ${weatherInfo(garden, garden.day).name}. Jangan lupa menyiram!`);
  }
  play('day');
  return true;
}

export function finishGame(garden) {
  garden.over = true;
  const won = garden.coins >= COIN_TARGET && garden.ordersDone >= ORDER_TARGET;
  const nearWon = garden.coins >= COIN_TARGET || garden.ordersDone >= ORDER_TARGET;
  if (won) {
    garden.overTitle = '🏆 PANEN RAYA!';
    garden.overDetail = `Kamu Juragan Kebun Pelangi: ${garden.coins} koin dan ${garden.ordersDone} pesanan selesai.`;
  } else if (nearWon) {
    garden.overTitle = '🌻 Panen Lumayan';
    garden.overDetail = `Hampir sampai! ${garden.coins} koin (target ${COIN_TARGET}) dan ${garden.ordersDone} pesanan (target ${ORDER_TARGET}). Coba lagi musim depan!`;
  } else {
    garden.overTitle = '🌱 Musim Berakhir';
    garden.overDetail = `${garden.coins} koin dan ${garden.ordersDone} pesanan — kebunmu masih belajar. Tanam yang cepat panen di awal, labu di akhir!`;
  }
}

export function weekOf(day) {
  return Math.floor((day - 1) / 7) + 1;
}
