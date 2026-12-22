# The Sallow visual assets

This folder contains the first standalone art atlases for the visual rebuild.

## Files

- `player_01.svg` — 460 × 432 atlas, 5 columns × 3 rows, each cell 92 × 144. Rows are front, side, and back. Columns 0–3 are movement frames; column 4 is idle.
- `item-icons.svg` — 512 × 32 atlas, 16 cells of 32 × 32. Inventory and world-pickup icons.
- `furniture-props.svg` — 1024 × 64 atlas, 16 cells of 64 × 64. Furniture, storage, and common container sprites.
- `weapon-icons.svg` — 1024 × 32 atlas, 32 cells of 32 × 32. Melee weapons, tools, bows, and firearms.

## How the game loads them

`src/page.html` embeds these editable SVG sources as data URLs during `node build.js`. `src/js/characters/png-sprites.js` loads the atlases and caches them. The render code crops individual cells and draws them with smoothing disabled, preserving crisp pixel edges. If an atlas fails to load, the old renderer remains the fallback.

## Editing

Keep each atlas's cell size and order stable unless you also update the cell map in `src/js/render/fresh-art.js` or `src/js/characters/png-sprites.js`. Prefer individual SVG source files or small named atlases over one giant opaque file. SVG is being used for the first pass because it is directly editable and remains crisp at the game's native pixel scale; it can be rasterized to PNG later without changing the cell layout.

## Style direction

Muted, hand-crafted pixel art for a bleak alternate-1930s Midwest: warm worn wood, oxidized metal, dirty stone, faded cloth, subdued skin tones, and strong dark silhouettes. Avoid clean modern surfaces, saturated fantasy colors, glossy mobile-game rendering, or photorealistic assets.
