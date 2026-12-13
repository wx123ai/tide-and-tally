# Tide & Tally

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/wx123ai/tide-and-tally/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/wx123ai/tide-and-tally/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete, original fishing game for the desktop browser, built for
[make.fun's "Make the best fishing game"](https://make.fun/bounty/best-fishing-game-20261213-1200).
Three days to the lake festival: earn **1200 coins** by selling your catch,
fill the daily order, upgrade your gear, and mind the one that got away.

![A perch leaps on the line while the catch log and shop tally the day](screenshots/1-cover.jpg)

## How to play

Open `game/index.html` in a desktop browser — no build step, no network.
Or serve it locally:

```sh
node serve.ts   # then open http://localhost:8080
```

- **Cast** — hold mouse or Space to charge, release to cast. ←/→ or the
  mouse aims. Far water hides bigger, rarer fish; the dotted arc shows
  where the lure will land.
- **Bite** — small dips are nibbles and striking early spooks the fish.
  Strike on the big plunge and the "!" over the bobber.
- **Fight** — hold to reel, let go when the fish surges. Reeling against a
  surge strains the line until it snaps; giving it too much room lets it
  throw the hook. Tension, distance and fish stamina are all on screen.
- **The lake** — three spots (Reed Shallows, Stone Jetty, Deep Channel,
  keys 1·2·3), five times of day from dawn to dusk, and twelve species
  (plus a sunken boot and a river pearl) that each favour a spot, a time,
  a cast distance and a lure.
- **The tally** — every catch is counted in the log with its size and
  value. Sell the creel at the lakeside shop, fill the daily order for its
  bonus, and spend on rod, line, lure and creel upgrades that change the
  cast, the fight and what bites. Each day ends with a reckoning of what
  the day was worth.

Keyboard and mouse throughout: `1/2/3` spot, `←/→` aim, `Space` cast /
strike / reel, `H` help, `M` mute, `P` pause. All art is drawn in code and
all sound is synthesised with WebAudio — there are no asset files.

## Layout

- `game/` — the playable game as static files (`index.html`, `style.css`,
  and ES modules under `game/src/`, one job each: config, world, render,
  fish art, UI, input, audio, shots, random).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game's own deterministic shot
  scenes (`?shot=cover|cast|bite|caught&seed=7&freeze=1`), taken by
  `take-shots.mjs` in headless Chromium.
- `TEST.md` — how the game was verified.

## License

MIT — see `LICENSE`.
