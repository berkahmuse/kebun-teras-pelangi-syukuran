[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/berkahmuse/kebun-teras-pelangi-syukuran/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/berkahmuse/kebun-teras-pelangi-syukuran/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

# 🌻 Kebun Teras Pelangi — @syukuran

Entry for the [Make the best gardening game](https://make.fun/c/best-gardening-game-20261201-2200) competition on make.fun — a complete, original gardening game that plays offline in a desktop browser from its own static files.

## The game

A terraced hillside garden on three levels, each with its own microclimate:
the sunny top terrace grows fast but dries out, the shady bottom terrace
holds water longest but grows slowest. Tend 15 beds for 28 days across four
seasons, keep the bees happy, and fill the weekly market orders to become
Juragan Kebun Pelangi.

- **8 crops** on different schedules — quick bayam (2 days) pays the bills
  early, slow labu (7 days) pays big in autumn. Each crop has favourite
  seasons that pay 1.5×.
- **Companion planting** — jagung beside labu, tomat beside wortel and
  stroberi beside bayam grow 25% faster.
- **Bees** — flowering crops (stroberi, tomat, labu) call the bees; a
  bee-visited harvest pays +50%.
- **Soil fertility** — every harvest drains a bed; compost (earned from
  harvests) restores it, fallow beds recover overnight.
- **Market orders** — three new orders every week; deliver from the harvest
  crates before Sunday ends. Finish all three for a +20 Juragan Pasar bonus.
- **Weather** — rain waters everything free, heatwaves dry beds twice as fast;
  the forecast shows today and tomorrow.
- **Birds & scarecrows** — pipits eat ripe crops left overnight unless a
  terrace is guarded by an orang-orangan.
- **Goal:** 250 coins and 6 delivered orders by the end of day 28.

## How to play

- **Mouse:** click a bed to use the tool in hand; click toolbar buttons,
  seed rows in the shop, or an order's Antar button.
- **Keyboard:** arrows/WASD walk the gardener, Space uses the tool,
  `1–5` tools, `Q–I` pick a seed, `E` end the day, `P` pause, `M` mute,
  `H` help.
- **Tip:** with the watering can in hand, clicking an empty tilled bed
  plants the selected seed at once.

## Run it

```sh
node serve.ts --port 8083
# open http://127.0.0.1:8083
```

Static files only — `game/index.html` plays offline in desktop Chrome with no
network request. Sounds are synthesised with WebAudio; there are no audio files.

## Layout

- `game/src/config.js` — crops, seasons, weather, terraces, orders, economy
- `game/src/state.js` — garden state, bed geometry, forecast, weekly orders
- `game/src/rules.js` — tilling, planting, watering, harvest, days, bees, birds
- `game/src/layout.js` — shared screen geometry for input and render
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesised sounds
- `game/src/render.js` — all canvas drawing
- `game/src/shots.js` — staged screenshot scenes (`?shot=cover|plant|market|winter`)
- `game/src/main.js` — boot and the game loop
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes the dossier

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Writes the game, screenshots and `dossier.json` to `out/`. Requires Node 22.18+.

## Screenshots

Four real renders of the game's own code under `screenshots/` (see `shots.json`):
summer cover with crops at every stage and the watering can in hand, spring
planting, autumn market day with full harvest crates, and winter with the
season calendar.

## License

MIT — see [LICENSE](LICENSE).
