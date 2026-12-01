// Keyboard + mouse input: tools on 1-5, seeds on Q W E R T Y U I, WASD/arrows
// walk the gardener, Space uses the tool on the bed under the gardener,
// E ends the day, H help, M mute. Clicking a bed uses the current tool there;
// clicking a seed row buys that seed and selects it.
import { CROP_ORDER, SEED_KEYS, TOOLS } from './config.js';
import { BUTTONS, orderButtonRect, pointInRect, seedButtonRect, seedRowRect, toolButtonRect } from './layout.js';
import { bedAt, bedRect } from './state.js';
import { buySeed, deliverOrder, endDay, plantSeed, useToolOn } from './rules.js';

export function bindInput(canvas, garden, play, onAction) {
  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function moveGardenerTo(x, y) {
    garden.gardener.x = Math.max(30, Math.min(860, x));
    garden.gardener.y = Math.max(110, Math.min(600, y));
    garden.gardener.walking = 1;
  }

  function useToolOnBed(bed) {
    const r = bedRect(bed.terrace, bed.bed);
    moveGardenerTo(r.cx, r.cy + 46);
    // With the watering can in hand, clicking an empty tilled bed plants the
    // selected seed instead of watering bare soil.
    if (garden.tool === 'can' && !bed.crop && bed.tilled) plantSeed(garden, bed, play);
    else useToolOn(garden, bed, play);
  }

  canvas.addEventListener('click', (event) => {
    const { x, y } = canvasPos(event);
    if (garden.helpOpen) { garden.helpOpen = false; onAction(); return; }
    if (garden.over) return;
    if (pointInRect(x, y, BUTTONS.endDay)) { endDay(garden, play); onAction(); return; }
    if (pointInRect(x, y, BUTTONS.help)) { garden.helpOpen = true; play('click'); onAction(); return; }
    if (pointInRect(x, y, BUTTONS.mute)) { garden.muted = !garden.muted; onAction(); return; }
    for (let i = 0; i < TOOLS.length; i++) {
      if (pointInRect(x, y, toolButtonRect(i))) { garden.tool = TOOLS[i].id; play('click'); onAction(); return; }
    }
    for (let i = 0; i < CROP_ORDER.length; i++) {
      if (pointInRect(x, y, seedButtonRect(i))) { garden.selectedSeed = CROP_ORDER[i]; garden.tool = 'can'; play('click'); onAction(); return; }
    }
    for (let i = 0; i < garden.orders.length; i++) {
      if (pointInRect(x, y, orderButtonRect(i))) { deliverOrder(garden, garden.orders[i], play); onAction(); return; }
    }
    for (let i = 0; i < CROP_ORDER.length; i++) {
      if (pointInRect(x, y, seedRowRect(i))) { buySeed(garden, CROP_ORDER[i], play); onAction(); return; }
    }
    const bed = bedAt(garden, x, y);
    if (bed) { useToolOnBed(bed); onAction(); }
  });

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = canvasPos(event);
    garden.hover = { x, y };
    garden.hoverBed = bedAt(garden, x, y);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'm') { garden.muted = !garden.muted; onAction(); return; }
    if (garden.helpOpen) { if (key === 'h' || key === 'escape') { garden.helpOpen = false; onAction(); } return; }
    if (garden.over) { if (key === 'r') onAction('restart'); return; }
    if (key === 'p') { garden.paused = !garden.paused; onAction(); return; }
    if (key === 'h') { garden.helpOpen = true; onAction(); return; }
    if (key === 'e') { endDay(garden, play); onAction(); return; }
    if (key === ' ') {
      event.preventDefault();
      const bed = bedAt(garden, garden.gardener.x, garden.gardener.y + 20);
      if (bed) useToolOnBed(bed);
      onAction();
      return;
    }
    const tool = TOOLS.find((t) => t.key === key);
    if (tool) { garden.tool = tool.id; play('click'); onAction(); return; }
    if (SEED_KEYS[key]) { garden.selectedSeed = SEED_KEYS[key]; garden.tool = 'can'; play('click'); onAction(); return; }
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
      walkGardener(garden, key);
      onAction();
    }
  });
}

function walkGardener(garden, key) {
  const g = garden.gardener;
  const step = 26;
  if (key === 'w' || key === 'arrowup') g.y = Math.max(110, g.y - step);
  if (key === 's' || key === 'arrowdown') g.y = Math.min(600, g.y + step);
  if (key === 'a' || key === 'arrowleft') { g.x = Math.max(30, g.x - step); g.facing = -1; }
  if (key === 'd' || key === 'arrowright') { g.x = Math.min(860, g.x + step); g.facing = 1; }
  g.walking = 1;
}
