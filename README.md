# The Sallow

**To play on Windows, double-click `The Sallow.exe`.** (`Fifty_Winters.html` also works in Chrome or Edge.)

**To play:** open `Fifty_Winters.html` in Chrome or Edge.

That file is built from the smaller files in `src/`. Change those, never the big file, because the next build replaces it.

## Making a change

1. Edit a file in `src/`.
2. Double-click `BUILD.bat`, or run `node build.js`. This needs [Node.js](https://nodejs.org), which is free.
3. Refresh the game in your browser.

If an edit has a typing mistake in the code, the build stops, names the file and line, and leaves your last working game alone. It can't catch gameplay bugs, so still play what you changed.

## What's where

| Path | What it is |
| --- | --- |
| `Fifty_Winters.html` | The finished game. Built for you, so don't edit it |
| `src/page.html` | Menus and panels |
| `src/css/` | Colors, fonts and layout. `menus.css` is every menu; `game.css` is the rest |
| `Assets/menus/` | The table, papers, cloths, board and chest the menus are drawn on, and their fonts |
| `src/js/` | The game code, listed below |
| `src/media/menu-music.wav` | Menu music. Replace it with another WAV to change it |
| `src/load-order.txt` | The order the code files load in |
| `Assets/` | Menu picture and character art |
| `build.js`, `BUILD.bat` | Put the pieces together |

### `src/js/core/`: Starting up and the main loop

| File | What's in it | Size |
| --- | --- | --- |
| `setup.js` | Canvas, screen size, map arrays, tile types, basic helpers | 4 KB |
| `state.js` | Player starting values, starting weapons, day, messages | 1 KB |
| `pathfinding.js` | How anyone finds a route | 2 KB |
| `physics.js` | Movement and collision | 2 KB |
| `update.js` | The main game step that runs every frame | 6 KB |
| `main.js` | Starts the game and runs the frame loop; test hook | 4 KB |

### `src/js/world/`: Building the map

| File | What's in it | Size |
| --- | --- | --- |
| `upstairs.js` | Upper floors, stairs, tall building fronts | 6 KB |
| `building-tools.js` | Helpers that place buildings and structures | 1 KB |
| `warwick.js` | Warwick: walls, gates, streets, every building, lamps, wall repair | 12 KB |
| `farms.js` | Farmsteads, fields and scattered trees | 4 KB |
| `landmarks.js` | Named landmarks, and the builder for ordinary town buildings | 4 KB |
| `county.js` | Town list, danger by distance, highways | 2 KB |
| `waystations.js` | Waystations, worked farms and everything along the roads | 10 KB |
| `towns.js` | How towns are laid out: streets, lots, outskirts | 20 KB |
| `generate.js` | Builds the whole county: town positions and sizes, shop signs, poles | 8 KB |
| `building-looks.js` | Wall, roof and window style for each building type | 3 KB |

### `src/js/player/`: You

| File | What's in it | Size |
| --- | --- | --- |
| `wounds.js` | Cuts, bites and cracked ribs: bleeding, dressing, healing, the doctor | 6 KB |
| `going-down.js` | Debts, worn gear, bites at the gate | 4 KB |
| `waking-up.js` | Where you come round, who robbed you, and where your things turn up | 16 KB |
| `fever.js` | The fever a bite brings on, and fever powder | 4 KB |
| `damage-and-death.js` | Player damage, death and waking up again | 3 KB |
| `survival.js` | Hunger, thirst, cold, sickness, sleeping | 4 KB |
| `actions.js` | Lantern, dodge, shove, timed actions like searching | 4 KB |
| `interact.js` | Repairing, bandaging, and what E does | 10 KB |

### `src/js/combat/`: Fighting

| File | What's in it | Size |
| --- | --- | --- |
| `weapons.js` | Every melee weapon and gun, with their numbers | 22 KB |
| `hit-reactions.js` | Where hits land, stagger and knockdown | 5 KB |
| `durability.js` | Weapon wear and breaking; landing a melee hit; arrows, bricks and flares | 14 KB |
| `melee.js` | Player melee: stamina, swings, blocking; guns and reloading | 16 KB |

### `src/js/zombies/`: The dead

| File | What's in it | Size |
| --- | --- | --- |
| `zombies.js` | Zombie types and spawning | 3 KB |
| `attacks.js` | Zombie attacks, wind-ups and group timing | 7 KB |
| `county-dead.js` | Where the dead are: real near you, a running ledger everywhere else. Roaming packs, raids, resettling | 17 KB |
| `behavior.js` | Grabs, roaming packs, hunting, being hit and dying | 13 KB |

### `src/js/npcs/`: People

| File | What's in it | Size |
| --- | --- | --- |
| `townsfolk.js` | Warwick people: names, jobs, schedules, lines, daily behavior | 28 KB |
| `gates.js` | Warwick's gates shutting at nine, knocking and paying to get in | 5 KB |
| `newcomers.js` | Travellers, vagrants, theft, the cage and gallows | 17 KB |
| `watch-meeting.js` | Weekly watch meeting and duties | 2 KB |
| `town-attacks.js` | Townsfolk injury and death, wall breaches | 7 KB |
| `social.js` | Personalities, friendships, memory, rumors | 9 KB |
| `voices.js` | How each person in Warwick talks, what they want, what they think of the Mayor | 35 KB |
| `the-ring.js` | The Mayor, the bank and half the watch: collections, the gate, who is worn down and who leaves | 22 KB |
| `vell.js` | Vell: the chest, the weekly count and vote, being let in, your rows, what gets built | 32 KB |
| `standing.js` | What you have done, who has heard, what they make of it, crime and the cage | 20 KB |
| `conversation.js` | What you can say to people and what they say back; favors, requests, the Mayor's errands | 35 KB |
| `stories.js` | The pieces rumors are built from, the loot that matches, and what camps look like | 15 KB |
| `happenings.js` | Real events out in the county, who hears about them, who gets it wrong, lost packs | 14 KB |
| `ailments.js` | Wounds, fever and thirst for everyone else, and helping them | 9 KB |
| `gear.js` | What weapons townspeople carry, buy, and sell off | 7 KB |
| `settlements.js` | The other settlements: people, shops, attitudes; saving NPCs | 20 KB |

### `src/js/economy/`: Money and property

| File | What's in it | Size |
| --- | --- | --- |
| `trade.js` | Money, shops, prices, wages, the bank | 14 KB |
| `market.js` | What townsfolk sell each other, out of sight. The player has no part in it | 5 KB |
| `taxes.js` | Weekly levy and the wall fund | 3 KB |
| `property.js` | Rent, landlords, deeds, property tax, eviction | 39 KB |

### `src/js/jobs/`: Work, bounties and bandits

| File | What's in it | Size |
| --- | --- | --- |
| `bandits-and-bounties.js` | Bandit groups, bounties and the bounty board | 23 KB |
| `jobs.js` | The other work on the board | 7 KB |
| `lost-people.js` | People who went missing: finding them, bringing them home, the gate, the family | 17 KB |
| `night-watch.js` | Night watch events and hordes | 4 KB |
| `bounty-hunters.js` | Rival NPC bounty hunters, and NPCs buying from shops | 13 KB |

### `src/js/items/`: Backpack, loot and crafting

| File | What's in it | Size |
| --- | --- | --- |
| `inventory.js` | Backpack, item list, gun quirks | 6 KB |
| `chest.js` | Storage chest in each home: what it holds, moving things in and out | 6 KB |
| `looting.js` | Loot tables, odds and the dice gamble | 14 KB |
| `workbench.js` | Crafting recipes | 3 KB |

### `src/js/characters/`: Drawing people

| File | What's in it | Size |
| --- | --- | --- |
| `appearance.js` | Skin, hair, clothes, face options, random looks | 7 KB |
| `draw-body.js` | Draws the small people: body, clothes, hair, face | 47 KB |
| `png-sprites.js` | Loader for drawn PNG character sheets (off by default) | 3 KB |
| `draw-finish.js` | Smooths and shades the small people; zombie and player drawing | 29 KB |
| `draw-weapons.js` | Weapons in hand and stowed on the body | 20 KB |
| `draw-player.js` | The player: 8 directions, picks his pose from the fight's state | 9 KB |
| `player-art.js` | His frames for every weapon (generated) | 4.6 MB |
| `portrait-art.js` | The portrait pictures (made by `tools/art/portraits/cut.py`, never edit by hand) | 252 KB |
| `portraits.js` | Puts a portrait together from the player's choices and wounds | 9 KB |

### `src/js/render/`: Drawing the world

| File | What's in it | Size |
| --- | --- | --- |
| `near.js` | Looks up only the things close to the camera | 2 KB |
| `floor-layer.js` | The painted ground: chunk storage and color helpers | 1 KB |
| `ground.js` | Paints grass, roads, floors, blood and bodies | 15 KB |
| `pixels.js` | Pixel drawing helpers, trees, plants, textures | 8 KB |
| `period-props.js` | Cars, shop signs, poles, gas pumps, windmills | 9 KB |
| `buildings.js` | Walls, roofs, furniture, wells, torches, line of sight | 49 KB |
| `render.js` | Draws one full frame, including light and darkness | 14 KB |

### `src/js/ui/`: Screens and controls

| File | What's in it | Size |
| --- | --- | --- |
| `cheats.js` | F2 cheat panel | 9 KB |
| `icons.js` | Item icons | 4 KB |
| `journal.js` | The journal, rumor list and the notes on the dead (the note text is here) | 12 KB |
| `keys.js` | Every key, and the menu to change them | 5 KB |
| `talk.js` | Speech over heads, pop-ups, and what you have to be near to see | 8 KB |
| `table-menus.js` | What every menu shares: size, the hover card, arrow keys, the clock, item facts, the pause pages | 21 KB |
| `menu-tabs.js` | The Tab menu: pack, health, journal, map | 4 KB |
| `inventory-panel.js` | Pack screen: gear slots, clothes, slots, drag and drop | 9 KB |
| `dice-panel.js` | Dice window and the developer stats readout | 5 KB |
| `input.js` | Keyboard, mouse, pause and resume | 4 KB |
| `character-creator.js` | Character creator, and the Begin button that starts a new game | 6 KB |
| `menu-and-saves.js` | Main menu, menu music, five save slots, saving and loading | 23 KB |
| `hud.js` | On-screen health, clock, weapon and messages | 12 KB |
| `county-map.js` | The J map | 9 KB |

### `src/js/audio/`: Sound

| File | What's in it | Size |
| --- | --- | --- |
| `audio.js` | All sound effects and background sound | 15 KB |
| `atmosphere.js` | What you hear around you, what is making it, and the danger sound that builds | 24 KB |
