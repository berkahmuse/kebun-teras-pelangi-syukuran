// Boot + game loop for Kebun Teras Pelangi. A ?shot=<name>&seed=<n> URL stages
// a deterministic scene for screenshots and signals window.__shotReady;
// otherwise a fresh garden starts and the game runs on requestAnimationFrame.
import { createGarden, weatherFor } from './state.js';
import { bindInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { playSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '7');

let garden = createGarden(seed);
garden.weatherToday = weatherFor(garden, 1);
garden.weatherTomorrow = weatherFor(garden, 2);

function play(name) {
  if (!garden.muted) playSound(name);
}

bindInput(canvas, garden, play, (action) => {
  if (action === 'restart') {
    // Replace the garden's contents in place: input handlers close over this
    // same object, so a fresh object here would leave them pointing at the old one.
    const fresh = createGarden(seed);
    for (const key of Object.keys(garden)) delete garden[key];
    Object.assign(garden, fresh);
    garden.weatherToday = weatherFor(garden, 1);
    garden.weatherTomorrow = weatherFor(garden, 2);
  }
});

window.__garden = garden;
window.__shotReady = false;
window.__shotError = null;

let staged = false;
function frame(now) {
  try {
    if (shotName && !staged) {
      stageShot(garden, shotName);
      staged = true;
    }
    if (garden.gardener.walking > 0) garden.gardener.walking = Math.max(0, garden.gardener.walking - 0.05);
    render(ctx, garden, now);
    if (shotName && staged && !window.__shotReady) window.__shotReady = true;
  } catch (error) {
    window.__shotError = String(error && error.message ? error.message : error);
    console.error(error);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
