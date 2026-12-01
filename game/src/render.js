// All canvas drawing: sky, terraced hillside, beds and crops at every stage,
// the gardener with the tool in hand, HUD, season calendar, market orders,
// seed shop, harvest crates, bee meter, toolbar, overlays and popups.
import {
  COIN_TARGET, CROPS, CROP_ORDER, DAYS_TOTAL, SEASONS, TERRACES, TOOLS, WEATHERS,
} from './config.js';
import { BUTTONS, LAYOUT, PANEL_SECTIONS, orderButtonRect, seedButtonRect, seedRowRect, toolButtonRect } from './layout.js';
import { bedRect } from './state.js';
import { isRipe, weekOf } from './rules.js';

const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export function render(ctx, garden, now) {
  const season = SEASONS[Math.min(3, Math.floor((garden.day - 1) / 7))];
  drawSky(ctx, season, garden, now);
  drawTerraces(ctx, garden, season, now);
  drawGardener(ctx, garden, now);
  drawHud(ctx, garden, season);
  drawPanel(ctx, garden, season);
  drawToolbar(ctx, garden);
  drawMessage(ctx, garden, now);
  drawAnims(ctx, garden, now);
  if (garden.helpOpen) drawHelp(ctx);
  if (garden.paused && !garden.over) drawPaused(ctx);
  if (garden.over) drawGameOver(ctx, garden);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || ''} ${size}px ${FONT}`.trim();
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function drawSky(ctx, season, garden, now) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, season.sky);
  g.addColorStop(0.5, '#e8f3d8');
  g.addColorStop(1, '#d9e8c0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  // Distant hills.
  ctx.fillStyle = '#a9cf8e';
  ctx.beginPath();
  ctx.moveTo(0, 120);
  ctx.quadraticCurveTo(220, 40, 480, 110);
  ctx.quadraticCurveTo(760, 170, 1280, 80);
  ctx.lineTo(1280, 180);
  ctx.lineTo(0, 180);
  ctx.closePath();
  ctx.fill();
  // Sun or clouds by weather.
  const w = WEATHERS[garden.weatherToday] || WEATHERS.cerah;
  if (garden.weatherToday === 'cerah' || garden.weatherToday === 'panas') {
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.arc(1180, 46, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd94a';
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(1180 + Math.cos(a) * 34, 46 + Math.sin(a) * 34);
      ctx.lineTo(1180 + Math.cos(a) * 44, 46 + Math.sin(a) * 44);
      ctx.stroke();
    }
  }
  if (garden.weatherToday === 'hujan' || garden.weatherToday === 'berawan') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy] of [[1120, 40], [1170, 52], [1080, 56]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 34, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (garden.weatherToday === 'hujan') {
    ctx.strokeStyle = 'rgba(90,140,200,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const x = ((i * 53 + Math.floor(now / 16)) % 1280);
      const y = (i * 97 + Math.floor(now / 8)) % 720;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 14);
      ctx.stroke();
    }
  }
  // Winter snowflakes drift over the garden.
  if (season.id === 'dingin') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 30; i++) {
      const x = (i * 137 + Math.floor(now / 40)) % 1280;
      const y = (i * 211 + Math.floor(now / 22)) % 720;
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTerraces(ctx, garden, season, now) {
  for (let t = 0; t < TERRACES.length; t++) {
    const terrace = TERRACES[t];
    const top = terrace.y;
    // Grass band.
    ctx.fillStyle = terrace.color;
    roundRect(ctx, 12, top, 856, 150, 14);
    ctx.fill();
    // Stone retaining wall at the foot of the terrace.
    ctx.fillStyle = '#9a938a';
    roundRect(ctx, 12, top + 150, 856, 12, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 20; x < 860; x += 34) ctx.fillRect(x, top + 154, 2, 6);
    if (season.id === 'dingin') {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      roundRect(ctx, 12, top, 856, 10, 5);
      ctx.fill();
      roundRect(ctx, 12, top + 150, 856, 6, 3);
      ctx.fill();
    }
    // Terrace name tag.
    ctx.fillStyle = 'rgba(60,50,30,0.85)';
    roundRect(ctx, 12, top + 4, 168, 24, 12);
    ctx.fill();
    text(ctx, `${terrace.name} · ${terrace.tag}`, 22, top + 17, 12, '#fff', 'bold');
    // Scarecrow guarding this terrace.
    if (garden.scarecrows[t]) drawScarecrow(ctx, 836, top + 118);
    // Beds.
    for (let b = 0; b < 5; b++) {
      const bed = garden.beds[t * 5 + b];
      drawBed(ctx, garden, bed, season, now);
    }
  }
}

function drawBed(ctx, garden, bed, season, now) {
  const r = bedRect(bed.terrace, bed.bed);
  const isHover = garden.hoverBed === bed;
  // Soil.
  ctx.fillStyle = bed.tilled ? (bed.water > 55 ? '#4e3018' : '#6b4423') : '#8a9a5b';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = isHover ? '#ffd94a' : 'rgba(0,0,0,0.25)';
  ctx.lineWidth = isHover ? 3 : 1.5;
  ctx.stroke();
  if (bed.tilled) {
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (i * r.h) / 4);
      ctx.lineTo(r.x + r.w - 8, r.y + (i * r.h) / 4);
      ctx.stroke();
    }
    // Fertility dots (top-left).
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < Math.round(bed.fertility) ? '#8fce6a' : 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.arc(r.x + 12 + i * 10, r.y + 10, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Water sheen.
    if (bed.water > 55) {
      ctx.fillStyle = 'rgba(80,160,255,0.25)';
      roundRect(ctx, r.x + 3, r.y + r.h - 18, r.w - 6, 14, 7);
      ctx.fill();
    }
  } else {
    text(ctx, '🌿', r.cx, r.cy, 26, '#fff', '', 'center');
  }
  if (bed.crop) {
    drawCrop(ctx, bed.crop, bed.growth, r.cx, r.cy + 6, now);
    if (bed.bee) {
      text(ctx, '🐝', r.x + r.w - 16, r.y + 14, 15, '#fff', '', 'center');
    }
    if (isRipe(bed)) {
      ctx.fillStyle = '#2f7d32';
      roundRect(ctx, r.x + r.w / 2 - 34, r.y + r.h - 20, 68, 16, 8);
      ctx.fill();
      text(ctx, 'SIAP PANEN', r.cx, r.y + r.h - 11, 10, '#fff', 'bold', 'center');
    } else if (bed.water <= 0) {
      text(ctx, '💧', r.x + r.w - 14, r.y + r.h - 12, 13, '#fff', '', 'center');
    }
  }
  if (bed.bird) drawBird(ctx, r.cx, r.y - 4, now);
}

function drawCrop(ctx, cropId, growth, x, y, now) {
  const crop = CROPS[cropId];
  const sway = Math.sin(now / 600 + x) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  if (growth < 0.25) {
    // Sprout: two small leaves.
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -2);
    ctx.stroke();
    ctx.fillStyle = '#5cb85c';
    ctx.beginPath();
    ctx.ellipse(-6, -4, 7, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(6, -4, 7, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (growth < 0.6) {
    // Growing: stem + leaves, taller with growth.
    const h = 12 + growth * 26;
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(0, 10 - h);
    ctx.stroke();
    ctx.fillStyle = '#4caf50';
    for (const [lx, ly, rot] of [[-9, -h * 0.5, -0.6], [9, -h * 0.65, 0.6], [0, -h - 2, 0]]) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 9, 5, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    drawMatureCrop(ctx, cropId, crop);
  }
  ctx.restore();
}

function drawMatureCrop(ctx, cropId, crop) {
  // Bush base.
  ctx.fillStyle = '#3f9e4d';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#57b25e';
  ctx.beginPath();
  ctx.ellipse(-8, -6, 16, 11, -0.3, 0, Math.PI * 2);
  ctx.ellipse(10, -8, 15, 10, 0.3, 0, Math.PI * 2);
  ctx.fill();
  const fruit = (dx, dy, color, size) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(dx, dy, size, 0, Math.PI * 2);
    ctx.fill();
  };
  switch (cropId) {
    case 'bayam':
      ctx.fillStyle = '#2f8f3e';
      for (const [dx, dy] of [[-14, -10], [0, -16], [14, -10], [-6, -4], [8, -4]]) {
        ctx.beginPath();
        ctx.ellipse(dx, dy, 9, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'wortel':
      ctx.fillStyle = '#2f8f3e';
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.ellipse(dx, -14, 5, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e07830';
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(dx - 6, 2);
        ctx.lineTo(dx + 6, 2);
        ctx.lineTo(dx, 14);
        ctx.closePath();
        ctx.fill();
      }
      break;
    case 'stroberi':
      fruit(-12, -6, '#e23b4e', 6); fruit(8, -10, '#e23b4e', 6); fruit(0, 0, '#e23b4e', 5);
      ctx.fillStyle = '#fff';
      ctx.fillRect(-14, -8, 2, 2); ctx.fillRect(6, -12, 2, 2);
      break;
    case 'tomat':
      fruit(-13, -4, '#d92b1f', 8); fruit(11, -8, '#d92b1f', 8); fruit(0, -14, '#d92b1f', 7); fruit(2, 2, '#e2574a', 6);
      break;
    case 'cabai':
      ctx.fillStyle = '#c22e1e';
      for (const [dx, dy, rot] of [[-12, -6, 0.5], [10, -8, -0.5], [0, -14, 0.2]]) {
        ctx.beginPath();
        ctx.ellipse(dx, dy, 4, 9, rot, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'jagung': {
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(0, -30);
      ctx.stroke();
      ctx.fillStyle = '#f2c230';
      ctx.beginPath();
      ctx.ellipse(6, -16, 6, 12, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7ec850';
      ctx.beginPath();
      ctx.ellipse(-8, -18, 10, 4, -0.7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'terong':
      fruit(-11, -4, '#7a3fa0', 8); fruit(10, -8, '#7a3fa0', 8); fruit(0, -12, '#9a5fc0', 7);
      break;
    case 'labu':
      ctx.fillStyle = '#e07b28';
      ctx.beginPath();
      ctx.ellipse(-6, 0, 16, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(10, 2, 12, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b85c14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -10);
      ctx.lineTo(-6, 10);
      ctx.moveTo(10, -7);
      ctx.lineTo(10, 10);
      ctx.stroke();
      break;
    default:
      fruit(0, -8, crop.color, 7);
  }
}

function drawBird(ctx, x, y, now) {
  const bob = Math.sin(now / 200) * 2;
  ctx.fillStyle = '#5a6b7a';
  ctx.beginPath();
  ctx.ellipse(x, y + bob, 12, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 10, y - 6 + bob, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b134';
  ctx.beginPath();
  ctx.moveTo(x + 15, y - 6 + bob);
  ctx.lineTo(x + 22, y - 4 + bob);
  ctx.lineTo(x + 15, y - 3 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a6b7a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 6 + bob);
  ctx.quadraticCurveTo(x - 12, y - 16 + bob, x - 2, y - 12 + bob);
  ctx.stroke();
}

function drawScarecrow(ctx, x, y) {
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x, y + 6);
  ctx.moveTo(x - 16, y - 22);
  ctx.lineTo(x + 16, y - 22);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(x, y - 38, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c22e1e';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 22);
  ctx.lineTo(x + 16, y - 22);
  ctx.lineTo(x + 12, y - 4);
  ctx.lineTo(x - 12, y - 4);
  ctx.closePath();
  ctx.fill();
}

function drawGardener(ctx, garden, now) {
  const g = garden.gardener;
  const bob = g.walking > 0 ? Math.sin(now / 120) * 2 : Math.sin(now / 500) * 1;
  const x = g.x;
  const y = g.y + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(g.facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#4a3b2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-4, 8);
  ctx.lineTo(-6, 24);
  ctx.moveTo(4, 8);
  ctx.lineTo(7, 24);
  ctx.stroke();
  // Body: green apron over shirt.
  ctx.fillStyle = '#3f7d3a';
  roundRect(ctx, -11, -10, 22, 20, 7);
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  roundRect(ctx, -11, -10, 22, 8, 4);
  ctx.fill();
  // Head + straw hat.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -18, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.ellipse(0, -24, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -25, 8, Math.PI, 0);
  ctx.fill();
  // The tool in hand — the watering can is drawn big and unmistakable.
  if (garden.tool === 'can') {
    ctx.fillStyle = '#3a86d8';
    roundRect(ctx, 10, -6, 18, 13, 4);
    ctx.fill();
    ctx.strokeStyle = '#2a68a8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(26, -2);
    ctx.lineTo(38, -12);
    ctx.stroke();
    ctx.fillStyle = '#2a68a8';
    ctx.beginPath();
    ctx.arc(39, -13, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6db9ff';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const dy = 4 + i * 4;
      ctx.beginPath();
      ctx.moveTo(40, -8 + dy);
      ctx.lineTo(44, -2 + dy);
      ctx.stroke();
    }
  } else if (garden.tool === 'hoe') {
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, 4);
    ctx.lineTo(26, -22);
    ctx.stroke();
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath();
    ctx.moveTo(26, -22);
    ctx.lineTo(34, -16);
    ctx.lineTo(30, -10);
    ctx.lineTo(24, -14);
    ctx.closePath();
    ctx.fill();
  } else if (garden.tool === 'basket') {
    ctx.fillStyle = '#b5793a';
    roundRect(ctx, 10, 2, 18, 11, 3);
    ctx.fill();
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, 2);
    ctx.quadraticCurveTo(19, -8, 26, 2);
    ctx.stroke();
  } else if (garden.tool === 'compost') {
    ctx.fillStyle = '#6b8e23';
    ctx.beginPath();
    ctx.arc(19, 6, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '🌱', 19, 6, 11, '#fff', '', 'center');
  } else if (garden.tool === 'scarecrow') {
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(19, -4, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Name tag above the gardener's hat, so it never covers a bed's ripe label.
  ctx.fillStyle = 'rgba(60,50,30,0.75)';
  roundRect(ctx, g.x - 34, g.y - 52, 68, 16, 8);
  ctx.fill();
  text(ctx, 'Pekebun', g.x, g.y - 43, 10, '#fff', 'bold', 'center');
}

function drawHud(ctx, garden, season) {
  ctx.fillStyle = '#3d5a2e';
  ctx.fillRect(0, 0, 1280, 60);
  ctx.fillStyle = '#2c4220';
  ctx.fillRect(0, 56, 1280, 4);
  text(ctx, '🌻 KEBUN TERAS PELANGI', 16, 24, 22, '#fff', 'bold');
  text(ctx, 'Teras · Lebah · Pasar — 28 hari, 4 musim', 16, 46, 12, '#cfe8b8');
  // Coins.
  ctx.fillStyle = '#fff3c4';
  roundRect(ctx, 400, 10, 130, 40, 20);
  ctx.fill();
  text(ctx, `🪙 ${garden.coins}`, 465, 31, 20, '#7a5a00', 'bold', 'center');
  text(ctx, `target ${COIN_TARGET}`, 465, 48, 9, '#7a5a00', '', 'center');
  // Day + season.
  ctx.fillStyle = season.color;
  roundRect(ctx, 544, 10, 190, 40, 20);
  ctx.fill();
  text(ctx, `Hari ${Math.min(garden.day, 28)}/28 · ${season.name}`, 639, 26, 16, '#fff', 'bold', 'center');  text(ctx, `Minggu ${weekOf(Math.min(garden.day, 28))} · Pasar hari Minggu`, 639, 43, 10, '#fff', '', 'center');
  // Weather today + tomorrow.
  const today = WEATHERS[garden.weatherToday];
  const tomorrow = WEATHERS[garden.weatherTomorrow];
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 748, 10, 240, 40, 20);
  ctx.fill();
  text(ctx, `${today.emoji} Hari ini: ${today.name}`, 760, 25, 14, '#fff');
  text(ctx, `${tomorrow.emoji} Besok: ${tomorrow.name}`, 760, 43, 12, '#dceefb');
  // Buttons.
  const drawBtn = (r, label, active) => {
    ctx.fillStyle = active ? '#ffd94a' : 'rgba(255,255,255,0.2)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 1, 15, active ? '#7a5a00' : '#fff', 'bold', 'center');
  };
  drawBtn(BUTTONS.mute, garden.muted ? '🔇' : '🔊', false);
  drawBtn(BUTTONS.help, '?', garden.helpOpen);
  ctx.fillStyle = '#ffd94a';
  roundRect(ctx, BUTTONS.endDay.x, BUTTONS.endDay.y, BUTTONS.endDay.w, BUTTONS.endDay.h, 10);
  ctx.fill();
  text(ctx, '🌙 Akhiri Hari (E)', BUTTONS.endDay.x + BUTTONS.endDay.w / 2, BUTTONS.endDay.y + 21, 13, '#7a5a00', 'bold', 'center');
}

function drawPanel(ctx, garden, season) {
  const p = LAYOUT.panel;
  ctx.fillStyle = 'rgba(255,253,245,0.96)';
  roundRect(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,50,30,0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawCalendar(ctx, garden);
  drawOrders(ctx, garden);
  drawSeedShop(ctx, garden);
  drawHarvest(ctx, garden);
  drawBees(ctx, garden);
}

function drawCalendar(ctx, garden) {
  const s = PANEL_SECTIONS.calendar;
  text(ctx, '📅 KALENDER MUSIM — 28 hari', s.x + 8, s.y + 10, 12, '#3d5a2e', 'bold');
  const cell = 46;
  const gap = 4;
  for (let d = 1; d <= 28; d++) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const x = s.x + 8 + col * (cell + gap);
    const y = s.y + 24 + row * 24;
    const seas = SEASONS[row];
    ctx.fillStyle = seas.color;
    roundRect(ctx, x, y, cell, 20, 5);
    ctx.fill();
    if (d === garden.day) {
      ctx.strokeStyle = '#2c4220';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    const isMarket = col === 6;
    text(ctx, isMarket ? `${d}🧺` : `${d}`, x + cell / 2, y + 11, 11, '#fff', d === garden.day ? 'bold' : '', 'center');
  }
}

function drawOrders(ctx, garden) {
  const s = PANEL_SECTIONS.orders;
  text(ctx, `🧺 PESANAN PASAR — Minggu ${weekOf(Math.min(garden.day, 28))}  (${garden.ordersDone}/${6} selesai)`, s.x + 8, s.y + 10, 12, '#3d5a2e', 'bold');
  garden.orders.forEach((order, i) => {
    const y = s.y + 24 + i * 40;
    ctx.fillStyle = order.done ? '#e6f4d8' : '#fff8e1';
    roundRect(ctx, s.x + 8, y, s.w - 16, 34, 8);
    ctx.fill();
    ctx.strokeStyle = order.done ? '#8fce6a' : '#e8c95a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const itemsText = order.items.map((it) => `${it.count}× ${CROPS[it.crop].emoji}${CROPS[it.crop].name}`).join(' + ');
    text(ctx, order.done ? `✓ ${itemsText}` : itemsText, s.x + 16, y + 12, 12, '#3d3a2a', order.done ? '' : 'bold');
    text(ctx, `+${order.reward} 🪙`, s.x + 16, y + 26, 11, '#7a5a00');
    const btn = orderButtonRect(i);
    ctx.fillStyle = order.done ? '#8fce6a' : '#3f7d3a';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    text(ctx, order.done ? '✓ Terkirim' : 'Antar', btn.x + btn.w / 2, btn.y + 17, 11, '#fff', 'bold', 'center');
  });
}

function drawSeedShop(ctx, garden) {
  const s = PANEL_SECTIONS.seeds;
  text(ctx, '🌰 TOKO BENIH — klik untuk beli benih', s.x + 8, s.y + 10, 12, '#3d5a2e', 'bold');
  CROP_ORDER.forEach((cropId, i) => {
    const r = seedRowRect(i);
    const crop = CROPS[cropId];
    const selected = garden.selectedSeed === cropId;
    ctx.fillStyle = selected ? '#dcefb9' : '#f4efe2';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#3f7d3a' : 'rgba(0,0,0,0.12)';
    ctx.lineWidth = selected ? 2.5 : 1;
    ctx.stroke();
    text(ctx, crop.emoji, r.x + 14, r.y + 13, 16, '#fff', '', 'center');
    text(ctx, crop.name, r.x + 26, r.y + 12, 11, '#3d3a2a', 'bold');
    text(ctx, `punya ${garden.seeds[cropId] || 0} · ${crop.seed}🪙`, r.x + 26, r.y + 29, 10, '#7a5a00');
  });
}

function drawHarvest(ctx, garden) {
  const s = PANEL_SECTIONS.harvest;
  text(ctx, '🧺 KERANJANG PANEN (untuk pesanan pasar)', s.x + 8, s.y + 10, 12, '#3d5a2e', 'bold');
  let x = s.x + 8;
  CROP_ORDER.forEach((cropId) => {
    const n = garden.harvested[cropId] || 0;
    ctx.fillStyle = n > 0 ? '#fff3c4' : '#f0ede4';
    roundRect(ctx, x, s.y + 24, 40, 28, 6);
    ctx.fill();
    text(ctx, CROPS[cropId].emoji, x + 20, s.y + 33, 13, '#fff', '', 'center');
    text(ctx, `${n}`, x + 20, s.y + 46, 10, '#3d3a2a', 'bold', 'center');
    x += 44;
  });
}

function drawBees(ctx, garden) {
  const s = PANEL_SECTIONS.bees;
  text(ctx, `🐝 SARANG LEBAH — kebahagiaan ${garden.bees}%`, s.x + 8, s.y + 10, 12, '#3d5a2e', 'bold');
  ctx.fillStyle = '#e8e0c8';
  roundRect(ctx, s.x + 8, s.y + 26, s.w - 16, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#f2b134';
  roundRect(ctx, s.x + 8, s.y + 26, ((s.w - 16) * garden.bees) / 100, 14, 7);
  ctx.fill();
  text(ctx, 'Stroberi, tomat & labu memanggil lebah — panen +50% koin!', s.x + 8, s.y + 52, 10, '#7a7a6a');
}

function drawToolbar(ctx, garden) {
  ctx.fillStyle = '#3d5a2e';
  ctx.fillRect(0, 640, 1280, 80);
  ctx.fillStyle = '#2c4220';
  ctx.fillRect(0, 640, 1280, 3);
  TOOLS.forEach((tool, i) => {
    const r = toolButtonRect(i);
    const selected = garden.tool === tool.id;
    ctx.fillStyle = selected ? '#ffd94a' : 'rgba(255,255,255,0.14)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (selected) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, tool.emoji, r.x + r.w / 2, r.y + 18, 20, '#fff', '', 'center');
    text(ctx, tool.name, r.x + r.w / 2, r.y + 38, 10, selected ? '#7a5a00' : '#fff', 'bold', 'center');
    text(ctx, `[${tool.key}]`, r.x + r.w / 2, r.y + 50, 9, selected ? '#7a5a00' : '#cfe8b8', '', 'center');
  });
  text(ctx, 'BENIH:', 566, 682, 12, '#cfe8b8', 'bold', 'right');
  CROP_ORDER.forEach((cropId, i) => {
    const r = seedButtonRect(i);
    const crop = CROPS[cropId];
    const selected = garden.selectedSeed === cropId;
    ctx.fillStyle = selected ? '#ffd94a' : 'rgba(255,255,255,0.14)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (selected) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, crop.emoji, r.x + r.w / 2, r.y + 20, 20, '#fff', '', 'center');
    text(ctx, `${crop.name} ×${garden.seeds[cropId] || 0}`, r.x + r.w / 2, r.y + 40, 9, selected ? '#7a5a00' : '#fff', 'bold', 'center');
    text(ctx, `[${'qwertyui'[i].toUpperCase()}]`, r.x + r.w / 2, r.y + 51, 8, selected ? '#7a5a00' : '#cfe8b8', '', 'center');
  });
}

function drawMessage(ctx, garden, now) {
  if (!garden.message || now > garden.messageUntil) return;
  ctx.fillStyle = 'rgba(44,66,32,0.92)';
  roundRect(ctx, LAYOUT.message.x, LAYOUT.message.y, LAYOUT.message.w, LAYOUT.message.h, 10);
  ctx.fill();
  text(ctx, garden.message, LAYOUT.message.x + 12, LAYOUT.message.y + 11, 12, '#fff');
}

function drawAnims(ctx, garden, now) {
  garden.anims = garden.anims.filter((a) => now - a.born < a.life);
  for (const a of garden.anims) {
    const age = (now - a.born) / a.life;
    ctx.globalAlpha = 1 - age;
    text(ctx, a.text, a.x, a.y - age * 30, 15, a.color, 'bold', 'center');
    ctx.globalAlpha = 1;
  }
  garden.birds = garden.birds.filter((b) => now - b.born < b.life);
  garden.beesFlying = garden.beesFlying.filter((b) => now - b.born < b.life);
  for (const b of garden.beesFlying) {
    const age = (now - b.born) / b.life;
    const x = b.x + Math.sin(age * 12) * 14;
    const y = b.y - age * 26;
    text(ctx, '🐝', x, y, 14, '#fff', '', 'center');
  }
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(20,30,15,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fffdf5';
  roundRect(ctx, 340, 110, 600, 500, 16);
  ctx.fill();
  text(ctx, '🌻 Cara Bermain — Kebun Teras Pelangi', 640, 146, 22, '#3d5a2e', 'bold', 'center');
  const lines = [
    ['🎯 Tujuan', 'Kumpulkan 250 koin & selesaikan 6 pesanan pasar sebelum Hari ke-28 berakhir.'],
    ['⛏️ 1 Cangkul', 'Gemburkan bedeng kosong. Tanah yang sering dipanen jadi tandus.'],
    ['🚿 2 Kaleng Siram', 'Siram bedeng tiap hari — tanaman hanya tumbuh saat basah. Klik bedeng'],
    ['', 'gembur yang kosong sambil memegang kaleng untuk langsung menanam benih.'],
    ['🧺 3 Keranjang', 'Panen tanaman yang sudah matang (tanda SIAP PANEN).'],
    ['🌱 4 Kompos', 'Pulihkan 1 kesuburan tanah. Kompos didapat dari setiap panen.'],
    ['🎃 5 Orang-orangan', 'Jaga satu teras dari burung pipit (8 koin). Burung memakan panen'],
    ['', 'matang yang dibiarkan semalaman.'],
    ['🌰 Benih Q–I', 'Pilih benih (bayam 2h, wortel 3h, stroberi 4h, tomat 4h, cabai 5h,'],
    ['', 'jagung 5h, terong 6h, labu 7h) — klik bedeng gembur, beli di panel kanan.'],
    ['☀️ Teras', 'Atas tumbuh cepat tapi cepat kering · Bawah lembap, tumbuh pelan.'],
    ['🐝 Lebah', 'Tanam stroberi, tomat & labu — lebah mengunjungi bunganya, panen +50%.'],
    ['🤝 Tetangga baik', 'Jagung di samping labu, tomat di samping wortel tumbuh 25% lebih cepat.'],
    ['🧺 Pesanan pasar', 'Setiap minggu ada 3 pesanan. Antar dari keranjang panen sebelum'],
    ['', 'Minggu berakhir. Selesaikan ketiganya: bonus Juragan Pasar +20 koin.'],
    ['🌧️ Cuaca', 'Hujan menyiram gratis. Terik mengeringkan bedeng dua kali lipat.'],
    ['⌨️ Tombol', 'WASD/arrow jalan · Spasi pakai alat · E akhiri hari · P jeda · M suara · H bantuan'],
  ];
  let y = 182;
  for (const [head, body] of lines) {
    text(ctx, head, 380, y, 13, '#3d5a2e', 'bold');
    text(ctx, body, 560, y, 13, '#3d3a2a');
    y += 22;
  }
  text(ctx, 'Klik di mana saja untuk menutup', 640, 580, 13, '#7a7a6a', '', 'center');
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20,30,15,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, '⏸ JEDA — tekan P untuk lanjut', 640, 360, 28, '#fff', 'bold', 'center');
}

function drawGameOver(ctx, garden) {
  ctx.fillStyle = 'rgba(20,30,15,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fffdf5';
  roundRect(ctx, 340, 220, 600, 280, 16);
  ctx.fill();
  text(ctx, garden.overTitle, 640, 272, 30, '#3d5a2e', 'bold', 'center');
  text(ctx, garden.overDetail, 640, 316, 15, '#3d3a2a', '', 'center');
  text(ctx, `💰 ${garden.coins} koin  ·  🧺 ${garden.ordersDone} pesanan  ·  🌱 ${garden.stats.planted} ditanam  ·  🧺 ${garden.stats.harvestedCount} dipanen`, 640, 352, 14, '#7a5a00', '', 'center');
  text(ctx, `⭐ Peringkat: ${rankTitle(garden)}`, 640, 386, 16, '#3d5a2e', 'bold', 'center');
  text(ctx, 'Tekan R untuk berkebun lagi', 640, 440, 14, '#7a7a6a', '', 'center');
}

function rankTitle(garden) {
  if (garden.coins >= 250 && garden.ordersDone >= 6) return 'Juragan Kebun Pelangi';
  if (garden.coins >= 180) return 'Tukang Kebun Andal';
  if (garden.coins >= 100) return 'Pekebun Rajin';
  return 'Pekebun Pemula';
}
