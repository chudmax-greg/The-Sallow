# The Sallow Map Workshop

This first editor prototype is built around the game's **real generated world and renderer**. It does not substitute generic tiles or redraw the game in a separate art style.

## Run it on Windows

1. Pull the `feature/map-editor` branch.
2. Double-click `MAP_EDITOR.bat`.
3. It builds `Fifty_Winters.html` if needed, starts a local server, and opens the workshop in your browser.
4. Keep the black server window open while using the editor.

Node.js is required (the game already uses it for `BUILD.bat`).

## What this first pass supports

- Shows the actual game renderer and drawing routines in the main editing view.
- Provides a county overview; click anywhere on it to jump to that part of the world.
- Paints terrain and tile types.
- Places buildings using the game's building constructor and renderer.
- Places existing structure types with their proper tile footprints.
- Pans around the current area.
- Undo/redo for editor actions.
- Saves edits in this browser so the normal game applies them after procedural world generation.
- Imports and exports JSON edit patches for backup or transfer.

## Important limitations of this prototype

- This is a foundation, not the finished editor. Object selection/moving, rotation, layers, richer property editing, interior furnishing, and a more polished asset palette remain follow-up work.
- Building placement currently uses a simple default appearance and a single front entrance. The game's building renderer/styles are reused, but the editor does not yet expose all building properties.
- The saved patch is browser-local. Use Export JSON to back it up or move it to another browser.
- This first pass has not yet been tested in your local Windows game session. Please test it on a branch before treating it as a production map workflow.

The editor is isolated on its own page and branch; normal game startup and gameplay are unchanged unless you explicitly save map edits from the workshop.
