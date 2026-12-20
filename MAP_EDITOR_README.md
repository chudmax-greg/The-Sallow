# The Sallow Map Workshop

This first editor prototype is deliberately built around the game's **real generated world and renderer**. It does not substitute generic tiles or redraw the game in a separate art style.

## Run it on Windows

1. Pull the `feature/map-editor` branch.
2. Double-click `MAP_EDITOR.bat`.
3. It builds `Fifty_Winters.html` if needed, starts a local server, and opens the workshop in your browser.
4. Keep the black server window open while editing.

Node.js is required (the game already uses it for `BUILD.bat`).

## What this first pass supports

- Displays the live game map through the game's own renderer and drawing code.
- Paints terrain and tile types.
- Places buildings using the existing building constructor and renderer.
- Places existing structure types.
- Pans around the county.
- Undo/redo for editor actions.
- Exports/imports a JSON patch against the generated county.

## Important limitations of this prototype

- The export is an editor patch, not yet a replacement for the game's procedural world generator. The game does not automatically load it on startup.
- Building placement currently uses a simple default appearance and a single front entrance.
- This is the first foundation. Object selection/moving, rotation, layers, richer property editing, collision/interaction flags, interior furnishing, and permanent in-game map loading are future passes.
- Avoid editing a map patch as a final Warwick layout until we have added the game's proper save/load integration and tested it in a normal game session.

The editor is isolated on its own page and branch; it does not change the normal game startup or gameplay.
