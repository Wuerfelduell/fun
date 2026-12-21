# Stakeout

A two-player strategy and gambling game for one screen. Red and Black spread chips over a hex board, fight for land on a wheel where your stake is your slice, and race to crack the other vault. Play chips only.

Open `index.html`, or serve the folder as a static site. There is no build step. The **Fullscreen** button (or F) fills the screen. The full rules are behind the **Rules** button in the game.

- `engine.js`: the rules, with all tuning numbers in `RULES` at the top
- `ai.js`: the computer opponent
- `game.js`, `style.css`: the interface

Checks: `node test/simulate.js 200` plays computer matches and reports balance. `node test/browser.js` clicks through whole matches in Chromium and needs Playwright.

Fonts: Alfa Slab One and Archivo, SIL Open Font License (see `fonts/`).
