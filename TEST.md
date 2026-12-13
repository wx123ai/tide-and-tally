# Testing Tide & Tally

## Static checks

- `node --check` passes on every module in `game/src/`.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` + `screenshots/` and
  writes a `dossier.json` with no complaints.
- The game loads only files under `game/` (index, stylesheet, ES modules);
  no network requests, no external assets, fonts or libraries.

## Logic simulation (Node, importing `game/src/world.js` directly)

- A near-optimal policy (reacts to bites in ~0.3s, releases on surges,
  rotates spots, buys upgrades) over 16 seeded three-day runs earns on
  average ~1450 coins against the 1200-coin festival goal, catching ~62
  fish and losing ~4 — the goal is reachable with good play and not a
  formality.
- A policy that never lets go during a fight lands only ~34 of 39 fish
  (the big ones snap the line); a policy that never reels lands 0 of 39
  (they all throw the hook). Reading the surge matters.
- Day rollover, the day-end reckoning, the festival verdict and endless
  play after day 3 all run through the simulation without errors.

## Browser play-test (headless Chromium, real keyboard/mouse)

- Title → start → hold-to-charge cast (power meter + landing arc) → wait
  through nibbles → strike on the bite → hold/release fight against
  surges → catch card → catch count and log update → sell the creel at
  the shop (coins credited) → change spot with key `3` → help overlay
  open/close. Two fish caught in two casts, zero page errors.
- Screenshots in `screenshots/` are real renders of the game's own
  deterministic scenes (`?shot=cover|cast|bite|caught&seed=7&freeze=1`)
  at 1280×820, each showing the water, the line, a fish, the catch count
  and the catch log / shop with the day's worth.
