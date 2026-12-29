# Tiko-Jungle-Run
A jungle run-and-jump game

**Play:** https://jun4given.github.io/Tiko-Jungle-Run/

On an iPad, open the link in Safari, then Share → Add to Home Screen for full screen.

Five levels: jungle, dino canyon, crystal cave, treetops and the Tusk King. Tiko gets a new outfit after each one.

- Arrows to move, the up button to jump (hold for higher), the boomerang button to throw
- Keyboard: arrow keys, space to jump, X to throw, P to pause

## Changing the game
`index.html` is the finished game in one file. It is built from `source/`:

- `game.html`: levels, rules, sound and controls
- `art.js`, `cast.js`, `world.js`: the drawings
- `build.js`: run `node build.js` inside `source/` to rebuild `index.html` (needs Playwright)
- `solve.js`: run `node solve.js 0 1 2 3 4` to check that every level can be finished

Font: Lilita One, SIL Open Font License.
