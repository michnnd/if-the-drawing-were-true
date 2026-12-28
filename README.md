# If the Drawing Were True

Draw the Earth and the Moon. Then stand in the world you drew.

**Try it: https://michnnd.github.io/if-the-drawing-were-true/**

Most pictures of the Earth and the Moon put them far too close. This page takes a drawing at its word: it measures two circles, works out what that distance and size would mean, and shows the sky, the sea and the month that follow. It works for hand drawings, for published diagrams and for the Earth and the Sun.

## Run it

It is a static page. From this folder:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Where things are

| File | What it does |
|---|---|
| `js/model.js` | The physics: angles, orbit time, tide, breaking limit, ground temperature |
| `js/circle.js` | Turns a pen line into a circle |
| `js/words.js` | Turns numbers into the sentences on screen |
| `js/world.js` | The 3D world |
| `js/app.js` | The page |
| `survey/` | Published diagrams we measured, the rule, the exclusions and the data |
| `sheet.html` | One-page classroom worksheet |
| `tests/` | Physics checks, shaky-hand simulation, page tests on two screen sizes |

## Checks

```
node tests/model.test.mjs   # real Moon in, real sky out
node tests/hand.mjs         # 4,000 simulated drawings for each of three hands
```

The page tests need Playwright (`npm i playwright`, then `PLAYWRIGHT_PATH=... node tests/ui.mjs`).

## Not known yet

It has not been tried with students. The trial we would run, and what would count as failing, is on the page.

## Credits

Code: MIT, by Mosab. Moon map: NASA's Scientific Visualization Studio. Three.js (MIT). Schibsted Grotesk (SIL Open Font License). Each diagram in `survey/gallery` keeps its own licence and author, listed in `survey/gallery.json`.
