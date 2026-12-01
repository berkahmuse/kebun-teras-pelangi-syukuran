// Shared screen geometry: every clickable rectangle lives here so input.js
// (hit-testing) and render.js (drawing) can never disagree about positions.
export const LAYOUT = {
  hud: { x: 0, y: 0, w: 1280, h: 60 },
  garden: { x: 0, y: 60, w: 880, h: 580 },
  panel: { x: 888, y: 68, w: 376, h: 564 },
  toolbar: { x: 0, y: 640, w: 1280, h: 80 },
  message: { x: 16, y: 616, w: 848, h: 20 },
};

export const TOOLBAR_TOOLS = { x: 16, y: 652, w: 92, h: 56, gap: 8 };
export const TOOLBAR_SEEDS = { x: 560, y: 652, w: 82, h: 56, gap: 6 };

export const PANEL_SECTIONS = {
  calendar: { x: 896, y: 76, w: 360, h: 118 },
  orders: { x: 896, y: 202, w: 360, h: 148 },
  seeds: { x: 896, y: 358, w: 360, h: 132 },
  harvest: { x: 896, y: 498, w: 360, h: 58 },
  bees: { x: 896, y: 564, w: 360, h: 60 },
};

export const BUTTONS = {
  endDay: { x: 1120, y: 10, w: 144, h: 40 },
  help: { x: 1064, y: 10, w: 48, h: 40 },
  mute: { x: 1008, y: 10, w: 48, h: 40 },
};

export function toolButtonRect(i) {
  return {
    x: TOOLBAR_TOOLS.x + i * (TOOLBAR_TOOLS.w + TOOLBAR_TOOLS.gap),
    y: TOOLBAR_TOOLS.y, w: TOOLBAR_TOOLS.w, h: TOOLBAR_TOOLS.h,
  };
}

export function seedButtonRect(i) {
  return {
    x: TOOLBAR_SEEDS.x + i * (TOOLBAR_SEEDS.w + TOOLBAR_SEEDS.gap),
    y: TOOLBAR_SEEDS.y, w: TOOLBAR_SEEDS.w, h: TOOLBAR_SEEDS.h,
  };
}

export function orderButtonRect(i) {
  const s = PANEL_SECTIONS.orders;
  return { x: s.x + s.w - 74, y: s.y + 26 + i * 40, w: 66, h: 32 };
}

export function seedRowRect(i) {
  const s = PANEL_SECTIONS.seeds;
  const cols = 4;
  const col = i % cols;
  const row = Math.floor(i / cols);
  return { x: s.x + 8 + col * 88, y: s.y + 26 + row * 50, w: 82, h: 44 };
}

export function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
