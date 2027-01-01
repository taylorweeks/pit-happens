# Pit Happens

A low-poly, F1-style racing game that runs in the browser. Parody teams, drivers and sponsors, and 84 circuits modelled on real ones.

![A race in Watch mode](screenshot.jpg)

## Play

**[Play it in your browser](https://taylorweeks.github.io/pit-happens/)**

To run your own copy, open `index.html` in a browser. There is nothing to install or build, and it works without an internet connection.

If you would rather use a local server:

```
python3 -m http.server
```

then go to http://localhost:8000.

## Modes

| Mode | What you do |
|---|---|
| Race | Drive against up to 25 bots, as a single race or a championship with qualifying |
| Engineer | Run the pit wall for your driver: tires, pace, stops, radio and nine data screens |
| Watch | Watch the bots race, with TV cameras, replays, graphics and two commentators |
| Time trial | One lap against the clock, with ghosts and medals |
| Daily | One circuit a day, with fixed weather |

Races have tire wear and temperature, changing weather with a rain radar, damage, pit stops, safety cars, flags and penalties.

## Controls

| Key | Driving |
|---|---|
| W A S D or arrows | Throttle, brake, steer |
| Space | Active aero |
| P, then 1–5 | Pit, then pick a tire |
| B | Look back |
| R | Recover |
| C | Camera |
| G | Ghosts (time trial) |
| M / F / Esc | Sound / restart / pause |

In Engineer mode, `P` calls the car in, `T` opens the data screens and `1` `2` `3` answer the radio. In Watch mode, `←` `→` change the car you follow, `V` turns the auto director on and `I` toggles the TV graphics. Touch and gamepads work too.

## Development

| File | What is in it |
|---|---|
| `index.html` | Page structure |
| `style.css` | All styling |
| `CLAUDE.md` | Notes for working on the code with Claude Code |
| `lib/`, `fonts/` | Three.js and the font |
| `tests/` | Automated checks. `npm install`, `npx playwright install chromium`, then `npm test` |
| `icon.svg`, `icon-*.png`, `manifest.webmanifest` | Tab icon and home screen icons |
| `game.js` | The whole game: tracks, physics, bots, race control, commentary, cameras |

Progress is saved in the browser's local storage.

## Credits

- [Three.js](https://threejs.org) r128 (MIT, see `licenses/`)
- Grand Prix layouts: [bacinger/f1-circuits](https://github.com/bacinger/f1-circuits) (MIT, see `licenses/`)
- Other circuits: [GameDev-Toolkit/global-motorsport-circuits-json](https://github.com/GameDev-Toolkit/global-motorsport-circuits-json) (Apache 2.0, see `licenses/`). The data was thinned and re-origined.
- Nordschleife: [drjackyl/JRT-Trackmaps](https://github.com/drjackyl/JRT-Trackmaps) (public domain)
- Font: [Titillium Web](https://fonts.google.com/specimen/Titillium+Web) (SIL Open Font License, see `licenses/`)

This is a parody. It is not connected to Formula 1, the FIA, or any real team, driver, circuit or sponsor.
