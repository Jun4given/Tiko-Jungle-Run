# Tiko World
Six touch games for a young child, on one jungle map.

**Play:** https://jun4given.github.io/Tiko-Jungle-Run/

On an iPad, open the link in Safari, then Share → Add to Home Screen for full screen.

- **The floor is lava:** climb the furniture, or hop across the stones
- **Bridge builder:** planks, posts and ramps
- **Dino dig:** dig up the bones, then build the dinosaur
- **Robot road:** line up arrow cards and press Go
- **Gear garage:** gears that open a gate, lift Tiko or make a robot dance
- **Jungle run:** the run-and-jump game with five levels

Parents: hold the gear in the bottom right corner of the map to see what gets played most. Plays are saved on the device only.

## Changing the game
- `index.html` and `js/`: the map, the five new games, play tracking (`track.js`) and the parents' page (`stats.js`)
- `voice/`: the spoken lines
- `source/lab.js`: the new drawings. Run `node build-art.js` in `source/` to rebuild `art/sprites.js` (needs Playwright)

Jungle run is built from `source/`:
- `game.html`: levels, rules, sound and controls. `art.js`, `cast.js`, `world.js`: the drawings
- `node build.js` makes `run/jungle-run.html` (needs Playwright), then `node build-run.js` wraps it as `run/run.js` for the map
- `node solve.js 0 1 2 3 4` checks that every level can be finished

Saved progress uses the browser keys `tiko-world-1` and `tiko2`. Keep those names so nobody loses their stars.

Font: Lilita One, SIL Open Font License. Voice: Kokoro speech model, Apache 2.0.
