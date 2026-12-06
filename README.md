# The Last Post at Gullharbour — a point & click tale

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Karyawan002/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Karyawan002/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A small original point-and-click adventure for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Gullharbour, an hour before dawn. One letter is left in the night post —
pink seal, no stamp, and an address smudged by tears or sea water. You are
Wren, the night postie. Steam the envelope to read it, find the blue moon
stamp where the tide chart says it lives, persuade Bram the ferryman to
light his lantern and row, and deliver forty years of apology to Keeper
Sella at the lighthouse before the sun comes up. Miso the cat supervises.

## Play

Serve `game/` with any static HTTP server (for example `python3 -m http.server -d game`) and open it in desktop Chrome. No install, no network, no build.

- **Click the floor** to walk; **click a glowing hotspot** to use it
- **Look / Take / Use / Talk** verbs (keys `1`–`4`), hover names what answers back
- **Pick an item** in the satchel, then click where the story wants it
- Dialogue choices matter: Bram remembers what you promised him
- `H` for a hint that always knows the next step of the tale

Three painted scenes (night post office, harbour dock, lighthouse steps),
every background and character drawn in canvas code — no image files.
Puzzles come from the story, never from combining everything with everything.

## Layout

- `game/index.html` — page, dialogue bar, verbs and satchel
- `game/src/paint.js` — the painted scenes and characters
- `game/src/story.js` — hotspots, items, dialogue and puzzle logic
- `game/src/main.js` — walking, clicking and stage management
- `game/src/audio.js` — WebAudio chimes, no sound files

## Entry program

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `dossier.json` with the vendored make.fun library.
Locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## License

MIT — see [LICENSE](LICENSE).
