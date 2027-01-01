# Pit Happens

A low-poly F1-style racing game. Plain HTML, CSS and JavaScript with Three.js r128. No build step, no framework, no bundler.

Live at https://taylorweeks.github.io/pit-happens/ (GitHub Pages, from the root of `main`, so **a push to `main` goes live in about a minute**).

It started as a claude.ai artifact, so there is an older copy of the game there. This repo is the source of truth now.

## Files

- `index.html`: page structure and head tags
- `style.css`: all styling. The first four lines are base rules the page needs
- `game.js`: the whole game, about 2,900 lines in one block scope. Lines are long and dense. Search for the `/* ---------------- name ---------------- */` headings to find a section
- `tests/`: headless browser scripts, see below
- `lib/`, `fonts/`: Three.js and the font. The game loads nothing from other servers, so keep it that way
- `licenses/`: licenses for the map data, Three.js and the font

## Run and check

- Play: open `index.html`, or `npm start` and go to http://localhost:8000
- Syntax: `npm run check`. Do this after every edit to `game.js`
- Tests, first time: `npm install && npx playwright install chromium`

`npm test` takes about a minute and must pass before anything goes to `main`. It uses fixed random numbers, so a failure is real. When you fix a bug, add the steps that showed it to `tests/rules.test.js` and check that the test fails without the fix.

The other scripts play the game at high speed and print numbers to judge. Run them from the repo root:

| Command | What it tells you |
|---|---|
| `node tests/fuzz.js 1` | Random modes, tracks, weather and grid sizes for about 100 s. Every line should contain `ok`. The number is the seed |
| `node tests/pits.js monza:cloud:5:1` | Pit lane overlaps, hits, jumps and wall clips; all should be empty or 0. The last `:1` sends everyone in at once |
| `node tests/contacts.js zandvoort:cloud:5:2` | Contacts, crash-outs, overtakes (track:weather:laps:runs) |
| `node tests/stops.js silverstone:cloud:15` | Pit stops per car and the tires used |
| `node tests/tires.js monza:sc` or `spa:mix` | Weaving behind the safety car, looking for water on a drying track |
| `node tests/camera.js watch:spa` | How often the TV camera's view of its car is blocked, and by what. `T` means a see-through fence |
| `node tests/commentary.js monza` | Every spoken line with times, overlaps and replay coverage |
| `node tests/jitter.js 1440 800` | Anything on screen that moves when a button is pressed |
| `node tests/qualifying.js` | A championship qualifying hour from start to grid |
| `node tests/search.js` | Every circuit can be found by its real name, and no real name is shown |
| `node tests/quality.js` | What Auto graphics picks on made-up screens and graphics cards. Every `levels` line should end in `ok` |
| `node tests/same.js` | Proves a cleanup changed nothing: run it with and without `GF` and everything before the bar must match exactly |
| `node tests/perf.js` | Time per physics step, and whether memory grows |

To compare with an older version, set `GF`: `GF=/path/to/old/index.html node tests/pits.js monza:sun:6`. Results are random, so run anything surprising twice.

Hooks the tests use, also handy in the browser console:

- `__apex` exposes the internals: `launch(mode, track, weather, laps, cars)`, `wStep()`, `W` (the race), `T` (the track), `setQ(level)` and more. Modes are `race`, `eng` and `watch`
- `window.__auto = 1` lets a bot drive the player's car
- `window.__cl = (a, b, impact) => {}` is called on every contact

## Working on it

- Repo: https://github.com/taylorweeks/pit-happens
- Work on a branch and let the owner try it before merging, because `main` is live
- The owner plays by hand and reports what looks, sounds or feels wrong. Trust that over the test numbers
- When the owner sets a new rule, add it to this file
- The tests have only been run on Linux so far. If one fails on a Mac, check the setup before blaming the game
- First job: the frame rate, see "Known rough spots"

## How it works

- Physics runs at a fixed 120 steps a second (`PDT`). Drawing runs as fast as the screen refreshes and blends between steps. Do not add a frame cap
- `W` is the current race and `W.bots` is every car, including the player (`W.me`) and the engineer's driver (`W.eng`). Each has `b.c`, its physical car. `c.s` is distance along the track, `c.off` is sideways distance from the centre line in metres, positive towards the pits
- `T` is the track: centre line `T.X`/`T.Z`, normals `T.nx`/`T.nz`, racing line `T.lo`, line curvature `T.lk`, distance to the next braking zone `T.nc`, pit lane `T.pit`. Half the road width is `HW` (7 m)
- One step: `wStep` → `botAI` (which calls `brain` for intent and `aiInput` for controls) → `phys` → `collide`
- Pit lane: `b.ps` is 0 on track, 1 heading in, 2 entry, 3 driving to the box, 4 stopped, 5 driving out, 6 exit. From 2 on the car follows a set path in `pitStep` and skips `phys` and `collide`. At the entry `pitFirst` decides who goes first for any pair of cars; use it for every rule there, because two rules that disagree gridlock the pits
- Flags: `fm()` returns `green`, `vsc`, `sc` or `red`. `neutral()` is true whenever racing is paused
- Weather: `WX.wet` is the whole track, `c.lw` scales it for the bit of road under that car. `W.tk.seg` is how dry the racing line is, per segment, and only cars driving over it dry it
- Tire life, weather, mistakes and breakdowns all scale with race length (`LK`, `WK`, `WQ`)
- Progress is in local storage under `apex30v2`. Renaming that key wipes everyone's progress
- Speed: scenery in `world` is placed once and never moves again, so anything that moves goes in `scene`. `cullFar` decides which scenery is drawn. `setRows` updates the standings in place. Searches along the track jump ahead using `T.sg`. Cars share their parts (`part`) until one is damaged: call `own` or `refine` before changing a mesh. `farCars` draws distant undamaged cars as one mesh. Write to the page only when a value changed (`setTxt`, `setA`, `hide`)
- Everything shares one scope, so check a new global name is not already taken. `node --check` catches it

## Rules the game follows

These were all asked for. Keep them unless told otherwise.

**Racing**
- Never pit the player's or the engineer's car without an order
- Every car performs the same. Teams are only names and colors
- Bots should race like people: hard but clean, and they gamble and make mistakes sometimes. No pile-ups at the start
- Intermediates and wets must be slow on a dry track
- A hard tire should not last a full race. Bots should stop slightly more often than in real F1
- Lapped cars let the leaders through
- Only circuits that are banked in real life get banking
- The battery is automatic when you drive

**Look and feel**
- Low poly, but not too low. Keep the current car model
- No racing line drawn on the track
- Nothing may move, resize or jump when a button is pressed
- The accent green is `--acc` (#19a866), with dark text on it (`--on`). Red (`--red`) is only for things that mean something: soft tires, red flags, penalties, damage
- No explainer text the player does not need, and only show keys that work in the current mode
- Engineer mode shows everything a real engineer would see, and all of it affects the race. No suggestions about what to do, and keep the list of radio messages short

**Names**
- Teams, tracks, countries and sponsors are puns in the style of GTA. The current ones are liked, so only change one if the new one is clearly better
- Real circuit and country names never appear on screen, but searching for them must find the parody. They live in the hidden `al` field

**Broadcast**
- The director cuts like a real F1 broadcast: no rapid cuts, mostly the leaders and close battles
- Every replay is short (about 6 s), silent apart from the commentators, and always talked over
- Two commentators who never talk over each other. Des Cribe is British and very deep. Fanus van der Swerve is Afrikaans, higher, with a very thick accent
- Fanus's accent is made by respelling words for the speech engine (`accent`). Only use real English words of four or more letters where possible, or some voices spell them out letter by letter. Subtitles stay in normal English

## Known rough spots

- Wet races on tight tracks (Monaco, Zandvoort) still have more contact than others
- When every car pits at once, very short overlaps (0.1 to 0.2 s) can still happen at the pit entry in the rain. `stuck` cars ending in 3 in `tests/pits.js` are waiting behind their teammate, which is normal
- Small stutters may still happen in the first seconds of a race
- Frame rate still needs a reading on the owner's Mac. The target is a 240 Hz monitor (4.2 ms a frame). The one reading taken there showed 30 fps, possibly a cap by the browser or by battery saving. Auto graphics used to handle a cap and normal (not retina) screens wrongly; that is fixed. `__apex.hz()` in the console gives ms per screen refresh, ms per frame and the graphics level (0 is best). About 30 fps at level 0 after 30 s means a cap, not the graphics card
- Commentary voices come from the browser, so they differ by browser. Edge has a real Afrikaans voice

## Ideas not built yet

Career mode with upgrades and contracts, a podium ceremony, sprint weekends, formation lap and clutch starts, online leaderboards.

## Map data

Any new track data needs a license that allows publishing it. Add the credit to `README.md` and the license to `licenses/`.
