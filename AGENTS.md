# Rules for AI agents working on this project

- Edit files in `src/`. Never edit `Fifty_Winters.html`: it is generated, and the next build overwrites it.
- After every change run `node build.js`, then load the game and test what you changed. `node build.js --check` says whether the built file is current.
- See the file map in `README.md` to find the right file. Read only the files you need, and make small edits rather than rewriting a file.
- The build joins the scripts, in the order given in `src/load-order.txt`, inside one block in one `<script>` tag. There are no imports or exports. Every top-level name is shared by all files and must be unique.
- Order matters. A `const` or `let` can't be used by code that runs at load time in an earlier file. Functions can.
- Do not reorder existing files. The map is built while the scripts load, from one shared random sequence (`rng`, seeded in `core/setup.js`). Adding, removing or reordering `rng()` calls during loading changes the whole map.
- Saves refer to containers, doors and buildings by their position in lists (`buildSave` and `applySave` in `ui/menu-and-saves.js`). Changing the map breaks existing saves: `MAP_ID` is a fingerprint of the map, and saves from another map show as "Can't be loaded". Raise `SAVE_V` if the save layout changes.
- `now` restarts at 0 each time the page opens. Any saved time must go through `packObj`/`unpackObj`, which store it as seconds from now.
- Add the storage chests (`items/chest.js`) and anything like them after the map is generated. Adding to `stations` or `decos` during generation changes the whole map.
- A new script must be added to `src/load-order.txt`, or the build stops.
- `window.__game` (end of `core/main.js`) exposes game state for tests.
- The dead exist as real `Z` entries only near the player. `zombies/county-dead.js` wakes and rests map squares (`CELL`, `cellPop`, `cellKill`) and runs roaming `PACKS` as numbers when nobody is near. Never loop over the county to place zombies; change `cellPop` or `makePack` instead.
- `dangerAt(x,y)` (0 to 1, by distance from Warwick) drives zombie toughness, numbers and loot luck. Use it for anything that should get harder or better further out.
- Drawing must not loop over `containers`, `buildings`, `STRUCTS`, `cars` or `STAIRS`. Use the `near...` functions in `render/near.js`.
- Path-finding covers at most 250 tiles in any direction from the start.
- Group movement of the dead (flanking, cutting off a circle, bursts) is in `zombies/pack.js` and runs the same way for the player and for NPCs. Running away in a straight line must always work on anything that is not a runner.
- The rhythm of a fight (`PACE`, `WALK_IN`, `PACK_CFG` in `zombies/pack.js`, `COMMIT` in `zombies/attacks.js`): they hurry from a way off, walk the last stretch, size you up, commit to one clear move, and then nothing for about a second. One attacks at a time, two when there are five or while one has hold of you. Warnings are never shorter at night or for a tougher kind. A miss must cost them.
- A hit buys time (`SHOT_RX`, `shotReact` in `combat/aim.js`, `kneel` in `combat/hit-reactions.js`): leg, down on one knee; body, stops; head, reels. Repeats buy less. A shove tips over only one that is already off balance. No kicks or other action-hero moves: Noah turned that down.
- The player's choices are heavy on purpose: aiming is a creep and only standing still is steady, you see less to the sides down a gun (`VISION_CFG.aim`), and running gives up a reload. Never root him completely: he also fights people with guns.
- Check fights with `tools/tests/fight_moves.js` (each rule) and `tools/tests/fight.js` (rates; `GAME=old.html` compares builds, `PART=stand|away|shoot` splits it). `running` must be true or the player cannot aim. Run at most three browsers at once.
- Losing the dead is `zombies/search.js`. They may only use what they saw and heard, never where the player really is. A lit lantern gets you found; creeping off crouched in the dark usually works.
- `player-art.js` has been through `tools/art/player/clean_hands.py` (old pouch off his far hand, stray pixels). If the frames are ever exported again, run it once afterwards.
- Clothes are `items/clothes.js`: `GARMENTS` has every garment, colour and ordinary price. Each is an item `c_<garment>_<colour>`. Looks only: no armour, no warmth. `start:1` ones are on the creator, the rest are sold by Verity Lowell. The survivor in anything but shirt and braces is dressed by `dress-people.js` (`heroJob` in `draw-player.js`); the portrait by `dressBust` in `portraits.js`. A new garment needs both.
- Back and side doors: `render/door-paths.js` paints a worn path, a step and sometimes a woodpile or bucket outside each one. Paint only, no markers.
- Combat sounds are `audio/combat-cues.js`: warnings mean one thing each, landings are picked by weapon from `FLESH` and never repeat. A new melee weapon needs a line there. Steps play on the drawn footfall. Sounds are made by `tools/sound/combat_1.py` to `_4.py` (they were run in a scratch folder: fix the paths first); never add downloaded sounds.
- `daylight()` is 0 at night and 1 at midday. `render.js` uses it for the light.
- Never set `P.hp` to 100 or cap it at 100. Wounds lower the ceiling: use `hpCap()`.
- `SCARCE` in `economy/trade.js` lists goods people hoard (food and water). Shops and the market hold back stock and discounts on them.
- Gunfire goes through `gunNoise()`, not `makeNoise()` directly.
- Rumors start from a real event. `makeHap()` puts the thing in the world first (`HAP`), then `postLead()` tells a few people and `updRumors()` spreads it. Anything new people can tell the player about should work the same way.
- The cause of the outbreak is never confirmed by any text, person or item in the game. Notes (`NOTES` in `ui/journal.js`) may each be sure of a different answer. Anyone who stayed dead needs a reason in the note that does not give the cause away.
- Write to the player's log through `jot(text)`. Keep entries in the player's own voice and one sentence long.
- `biteGate` (`updBites`) and the night gates share `gateBlocks()`.
- Keys: code compares against fixed codes (`KeyE`, `KeyN`...). `kc()` in `ui/keys.js` turns the key the player pressed into one of those. Never write a key letter in text; use `kn('interact')`.
- Anything said to the player goes in the trade panel or `popup()`. Speech between other people is `bubble(n,text)`. News of something that happened elsewhere is `witness(x,y,text)` plus `addNews()` so people can tell it.
- The world stops while `worldHeld()` is true (pop-ups, finds, dice). Anything that must keep moving then belongs in `heldTick()`.
- `P.sick` is illness from dirt and cold. A bite's fever is `P.fev`. Read both through `sickLv()`.
- NPC weapons change only through `equipNPC()`, which puts the old one in `n.spare`. Weapons on the market carry `dur`.
- Rule from the designer: anything that can afflict the player (a wound, fever, hunger, thirst...) must be able to afflict townspeople too. Add the player's side in `player/` and theirs in `npcs/ailments.js`, with the same numbers.
- Jobs: the work sets `workDone(a,line)`; nobody is paid until `payJob()` at the board or `handIn()` at Town Hall. All county pay goes to the bank through `paySummary()`.
- Failed work goes back on the board through `raisePay()`. Whoever did not come back is an entry in `LOST`. Someone in `LOST` who is alive is also a real person in `G` (`lostId` while waiting to be found, `following` while walking with the player, `away` while out on a job).
- Rumor wording lives in `STORY` (`npcs/stories.js`). Adding a line to a list is enough to get new versions. Anything a line promises must be handled in `storyLoot()` or `SCENES`.
- Notes are stored in saves by their position in `NOTES`. Only add to the end.
- Recordings are MP3s in `src/sounds/`. `build.js` packs them into the game file. Drop a file in, build, and `layer('name', loudness)` or `shot('name', {x, y, v})` in `audio/atmosphere.js` can use it.
- **The game never fakes a sound.** Anything in `atmosphere.js` must come from something that is really there: a body, a zombie, a person, a roof, a windmill. The only exception is `feverLies`, when the player's fever is above 0.6.
- Warwick sounds like people. No drone, house noises or voices inside the walls; `ENV.out` brings the dread in over about 48 seconds after leaving.
- `DGR.lv` (0 to 1) is how much trouble the player is really in. Change `readDanger` to change what counts.
- Nothing is drawn over a zombie to say it has seen you. That has to come from how it moves and what you hear.
- After every build, rebuild `The Sallow.exe` as `tools/launcher/README.md` says, so the exe always holds the latest game. The exe is kept in git: every push to `main` must include one built from that same code. Build it once per push, not per commit, because each copy adds about 14 MB to the repository for good.

- The player is drawn by `characters/draw-player.js` from the pictures in `characters/player-art.js` (generated, never edit by hand). He has 8 directions (`dir8`); townspeople and the dead still use `dir4`. The legs and the upper body are separate layers, so any pose works while walking.
- Portraits: `characters/portraits.js` stacks drawn pieces from `portrait-art.js` (one sheet per face). Rules from Noah: plain brush style with big flat areas and no added detail or texture; believable faces, never cartoons; faces easy to tell apart; show only what the player is really wearing and what is visible from the shoulders up; every scar and mark on the same side as on the sprite. New clothes go on the sprite first, then the portrait.
- The scar over the eye is optional (`LOOK.marks` has `scar`). It controls the sprite (`HERO_MARKS` in `draw-player.js`) and the portrait together, and so does everything else in the creator. Never add an option that only one of them shows.
- All zombies are drawn by `characters/draw-dead.js`, dressed by `zedFit`/`zedCell` in `characters/dress-people.js`. Never put hats on them. There is a story rule about them that Noah keeps off GitHub: ask him before writing any text about what they are.
- The living are drawn by `characters/draw-people.js` with `characters/dress-people.js`. `folkTools` also runs in a worker: it may use nothing from the rest of the game except `HERO_PARTS` (`fitOf` is the exception, it only runs on the page).
- `heroUpper()` picks the pose from the fight's own state (`P.atk.stage`, `P.charge`, `P.aiming`, `P.draw`, `P.guard`). It must never change that state: timing and damage live in `combat/`.
- `heroMuzzle()` only says where the flash and tracer start. What a shot hits is still worked out from `P.y-22` in `aim.js`.
- A new weapon needs an entry in `HERO_ART` (see "The new player" in `ART_HANDOFF.md`). Without one the old drawing code is used.

- Houses with real rooms are drawn as letter plans in `world/houses.js` and placed after the map is made. Never move that file earlier, or the whole county changes. Inside one (`b.house`), `houseWall()` and `houseDoor()` draw walls south of the player low and the rest full height. The back wing is a roof-only entry (`roofOf`); its floor tiles belong to the main house. `HOUSE_ROOMS` holds each room's wallpaper.
- A house with `b.front` gets its whole front wall from `render/house-front.js` (siding, windows, gable, chimney, porch). Sizes are in `FRONT`. Window centers mirror, and the door must be the middle tile, so give these houses an odd width.
- The kitchen shows the target look for every room: `render/room-art.js`. Rules: one-pixel dark outline (`inked()`), clean blocks of light and shade from the upper left, no speckle, drawn at the player's own pixel size (never scaled up), and a background slightly darker and quieter than the player. Give a room `art` in `HOUSE_ROOMS`, a floor and wall in `ROOM_ART`, an entry in `E.art` for its place and side windows, and its furniture an `art` piece from `PIECES`.
- Scale: the player is 70 pixels tall and 5'11", so one pixel is one inch. Draw furniture at its real size. Nothing on it should be busier than the player, whose shapes are two to six pixels across.
- Inside a house, walls running up and down the screen are always drawn low, so `sideDoor()` and `sideWindow()` appear where they really are. Only walls running across stand tall.
- Interiors: a floor plan (`TFARM`) is separate from who lived there (`LOOKS` in `world/houses.js`). A look gives each room a style from `STYLES` in `render/room-looks.js` (boards, rug, floor marks, wallpaper, lower wall, things hung, tears) plus its own furniture. New houses should mix these so no two feel alike. Keep the number of searchable pieces the same in every look.
- Solid furniture: `world/solid-furniture.js`. Every new piece needs its floor size in `FOOT`, or it can be walked through. The dead path around it (`goAround`), and each tile keeps a point with room to stand (`navPt`). Leave at least 32px between big pieces.
- House plans (`TFARM`, `BUNGALOW`) hold their own size, rooms, windows and front door; `placeHouse(plan, x, y, look)` builds any of them. A new plan needs a front: `front` 1 is painted in `render/house-front.js`, 2 in `render/bungalow-front.js`.
- Facing: furniture never faces the wall it stands against. South wall: use the `<Name>Back` picture. Beside a table or side wall: `<Name>East` / `<Name>West` (the way it faces). Seats face the fire, the radio or the table. `checkFacing()` in `world/barricades.js` must return an empty list.
- Barricades: `world/barricades.js`. Any door can carry one (`addBar(tile, kind, side)`), so player-built ones can use the same code. Every house needs a way in that costs something, and a key must never be behind its own chain.
- Loot in hand-drawn houses is scarce: `loot` in the plan is how many spots hold a search (4 farmhouse, 3 bungalow), picked fresh each playthrough from every piece with a `place`. A third come up empty and they never refill. `prize` in a look's `bars` is always decent.
- Rooms that keep something in: `world/kept-in.js`. Boards on the outside of a door mean something was shut in, boards on the inside mean somebody hid. `keep` in a look's `bars` rolls what is there (`KEEP_MIX`), and nothing must always be possible. Sounds are never faked: an empty room is silent, and a door only carries what is behind it. Any new sound that warns the player needs a caption (`CAPT_FOR` or `capt()`).
- A room that is still shut up (`keep` in its `bars`, `mix:'none'` if nothing ever lives there) is drawn black while its doors are shut (`darkRooms`). Never show the inside of a room while hiding what is standing in it.

## Adding buildings (the catalog)
- A building is a floor plan in letters plus a short outside description, in `world/building-plans.js`. Do not write drawing code for one building. If the outside needs something new (a roof shape, a tower), add it as an option in `render/building-fronts.js` so every plan can use it.
- `placeBuilding(plan, x, y, {seed, life, paint, trim, roofC, mirror, bars})` in `world/more-buildings.js` sets it down. Change seed, life, paint and mirror and the same plan is a different home.
- Furniture is placed by rule in `world/furnish.js`. To change what belongs in a room, edit LIVES (homes) or WORKPLACES (shops, school, barn). Every piece needs a size in `world/furniture-sizes.js`, and needs to be in FOOT_BACK, FOOT_SIDE or FOOT_PLAIN before it can stand against a south or side wall. No tall pieces on a front wall: they hide the player.
- Gaps between furniture are either closed or wide enough for the dead (42px). A gap only the player fits through is a free safe spot.
- Wallpaper, floors, rugs and wall hangings are mixed per room in `render/room-maker.js`.
- The flag for a drawn house front is `b.face`. `b.front` belongs to the old town lots and means which side the door is on. Do not mix them up.
- Period details to keep right: `privy` puts outhouses beside anything without a bathroom (two at a school), `farm` keeps gas stoves off farms, `sideWin` gives a room its own row of tall side windows. New building types should be checked against real American examples from 1880 to 1932 first. The game never says which state it is set in, so nothing in it should name one or depend on one.
- Limestone: pass `wall:'stone'` to placeBuilding and any plan is built in it, with corner stones and lintels. A stone barn also takes `out:{gableWall:'batten'}`, because real ones are stone below and wood above. The two color sets are LIME (rough blocks) and `dressed` (cut stone) in `render/building-fronts.js`.
- Batch two options, all usable by any plan: `steeple`, `arch` (church windows), `columns` and `carve` (bank), `gableSign`, `bay` (garage doors), `crossGable`, `tower`, `upperWall` (shaped shingles), wall `ashlar`, porch `floor:'slab'` and `sign`.
- `back:1` in placeBuilding turns a house around for the far side of a street: front door north, back yard toward the player. Houses only. Shops need their counter near the door, so they still need their own version.
- `wing` + `body` + `door` make an L-shaped house: one floor plan, two roofs. `steel` marks vault doors. A bar with `hide:1` is a shelf covering a secret door; give the room behind it `hideWin` and a `keep` with mix `none` so it stays black until found.

## Hollow Creek, the first town laid out by hand
- `world/clear-town.js` takes an old town off the map after the county is generated, so nothing anywhere else moves. `world/hollow-creek.js` puts the new one down: one line per building. Copy the pair to redo another town.
- Main Street is the highway. Shops face south onto it. A house on the south side of a street shows its back (`back:1`), and long houses need `top` about 12 rows from the street or the roof covers it.
- Barricades are set by hand here, about one building in six, never next door to each other. What is behind one is still rolled each playthrough.
- Fronts and rooms are painted when needed and dropped when far away (`picStore`). Don't hold on to those pictures.
- The dead: `z.open` must go back to exactly 0 when a door gives, and one that is close but blocked by furniture must keep walking.

## Who and what is in Hollow Creek
- `zombies/town-dead.js`: every one of the dead in a hand-laid town has a post (a room or a stretch of street), rolled per playthrough. The random map-square ledger is all but off inside the town. Killed ones stay dead until another walks in.
- `items/looting.js`, `HS_LOOT`: what each kind of building gives, for the new buildings only. The old `LOOT` still runs everywhere else.
- `H.sure` (set in `hollow-creek.js`) names the room with a building's good find. It is never empty. Put a post near it.
- Sleepers wake at 75 px, or 26 if you are crouched. Footsteps still wake them; crouched steps make none.

## The dead move, they do not appear (`zombies/migration.js`)
- The county ledger is a real count. `cellKill` is how many a square is short, below zero if it has more than its share. Never add one of the dead near the player from nothing: move one with `crossOver`, or take it off a square.
- Squares even out every town hour, fastest along the roads. New ones only come out of the big towns (`CITY`). `MIG` holds the speeds.
- Noise pulls from the squares around it. If those are empty nobody comes, and the messages say so.
- A hand-laid town refills from the country round it, streets first. Indoors only if an outside door was left open. Upper floors elsewhere need an open door too.
- Someone dying and getting up, job sites, happenings and the night watch still make their own.

## Tall grass and paths (`world/tall-grass.js`, `render/grass-art.js`)
- `GRASS_AREA` is where it grows: all of the county you can reach. It keeps back from places people live and from the roads between them, and from doors. Dead streets and dead roads get it in islands, so there is always a way through.
- A path must be true. It comes from a real body moving (`tgWalk`), from how one of the dead got to where it stands (`cameIn`), or from the road to somebody living who is off it (`livingWay`). Never draw one for show.
- Flat for 11 hours, low until 19, bent until 27, then standing again.

## Clues about what went wrong
- The game never says what caused it, and no clue may point to only one answer. Every clue should fit at least one other explanation just as well.
- The hidden truth is kept off GitHub. Ask Noah. This repository is public: never write it in notes, comments, file names or commit messages.
- What people believe, all of it reasonable: God's judgment (the commonest), the flu of 1918 come back, strangers off the freight trains, poisoned liquor. Bad water is a minor one. No army or secret weapon theories: nobody in 1932 would think that way.
- Nothing after 1932 happened. Check dates before using anything from the Depression.

## Drifters' marks (`world/drifter-marks.js`, `render/mark-art.js`)
- Only about five buildings in the town carry one. They go on walls and fences, never on posts of their own.
- A mark is worked out from who is really in the building this playthrough. Change what a building holds and its mark follows.
- The game never explains a mark by itself. The tally book does, except the linked circles, whose page is missing. Keep that one unexplained.

## Wear (render/ruin.js)
- `spec.wear` 0-3 drives everything: 1 weathered, 2 run down, 3 close to falling in. Hollow Creek sets it by seed in `WEAR` (world/hollow-creek.js), 2 when not listed. Places people still live in stay at 0.
- Wear is only paint. It must never change a door, wall, barricade, search spot or collision, and it always comes from the building's own seed.
- ruin.js loads right after characters/appearance.js because the ground is painted while the game loads.
- Porches lose the post farthest from the door (`porchRuin`) and the roof sags over it. Drifters' marks keep below that sagging beam (`under` in mark-art.js).

## The fallen (npcs/the-fallen.js)
- Eight fresh bodies in Hollow Creek, two on the road and two on the lost side of Warwick per playthrough, about one in five gets up, never more than three. Eighteen sets of old bones that never move. One to a building at most.
- The tell must stay honest: flies are on every fresh body that is really dead and never on one that will rise. A riser is a sleeping zombie drawn as a body (`z.pd`), so it can be hit where it lies. It gets up when searched, or when the player has been close and then turns his back.
- What they carry hints at every theory, not just the true one. Never explain.

## New Warwick (world/new-warwick.js, world/town-plans.js, render/town-art.js)
- This IS Warwick. 43 buildings (28 held, 15 lost), everybody's home, job and routine, the gates, the watch, the night horde, newcomers and the grain cart all run from here.
- The county is still GENERATED round the old site: world/warwick.js, WX0/WY0 and TWX0 stay for that and nothing else. new-warwick.js then clears it back to fields and moves the town. Code that runs in play reads `TOWN` (the held box, and TOWN.lost) and the named points on `NW` (road, out, in, posts, gates, market, board, stall, mill, pyre). Never use WX0 in a new file.
- Buildings carry `b.propId`, `b.props` (one building can be two properties: the land office is a counter in the town hall) and `b.ww` (held). Look them up with `townB(id)`. `workAt(id, rooms, arts, dy)` finds where somebody stands to work: dy is measured from the foot of the furniture, minus is behind it.
- Four gates: north (highway) and east (the wall) have guards, south and platform only a bar. `g.out` says which way is outside.
- Nothing inside a held building can be searched; its containers become furniture. SAFE is every tile inside the wall.
- world/solid-furniture.js loads before townsfolk.js so nobody is given a spot inside a cupboard.
- HELD (E.nw==='held', wear 0, kept 1) is west of the wall, LOST (E.nw==='lost', wear 3) is east of it. NW holds the street rows and the wall column; move the town by changing X and Y there.
- The lost side works like Hollow Creek (`E.town===2`, Hollow Creek's houses are 1). Its dead are the `nw ` posts in zombies/town-dead.js, `LAID` there lists the towns laid out by hand, and each refills from its own ring of squares (never through the wall). Keep the first 25 tiles past the gate clear of street posts or the guards never stop shooting.
- Loot per building is `n` in new-warwick.js: 1 by the wall, up to 4 deep in. Three buildings have barricades (hotel room, druggist's office, the boarded house on South Street); plan bars are off there.
- TOWN_CAP is 50. Newcomers go to the emptiest home in NP_HOMES.
- Known, not fixed: about a quarter of Warwick is broke and hungry after a week or so (older than the new town). Nobody starves in 12 days.
- A trade that shares the storefront plan is one line in town-plans.js plus its furniture in WORKPLACES.
- **Light (`render/lamplight.js`).** Every flame goes through `nearLights()`: clipped by `visPoly` so it stops at walls, and by `offRoofs` so it never lands on a roof standing in front of it. Add a new light source there, not in `render.js`. Pass `gy`, where the light stands, as well as the height of its flame.
- **Lit windows are true.** `LAMPS.on` holds buildings with a living person inside who is still up (`asleepNow`: home between 22:30 and 5:30). Never light a window for looks. `glassOf(b)` lists where a front's glass is; if you add a new kind of window to a front painter, add it there too.
- **Lightning.** `strike(dist)` flashes; `LTN.k()` is the brightness right now (0 to 1). Only storms call it. It lights the player for stealth too. `LTN.dist` (0 near, 1 far) is there so thunder can arrive late once there is a recording. At most two pulses a strike and never closer than 6 s; "Soft" in Settings replaces the flash with a slow glow. Keep both.
- **Color (`render/post.js`).** The look is DUST: one shared palette (`FX_PALETTE`) plus day, overcast, dusk and night tints. Recolor the game there, not sprite by sprite. Flame colors are only for things someone lit, bruise purple only for the dead, healthy green only for a few farms.
- **Shadows (`render/shadows.js`).** `castShadows()` lays every standing thing's picture on the ground, away from the sun by day and away from the player's lantern by night. Shadows are true: only draw one for something that is really there, seen or not. New tall scenery needs a line there. Strengths are in `SHADES` (F2 panel, Shadows).
- **The dying land.** Trees, brush and weeds are drawn in `render/pixels.js` (`TREES`, 12 kinds; always pick one with `treeOf(tileIndex)`). Only kind 7 is still in leaf. Use `fpick`, never `pick`, for art: `pick` uses the world seed and would change the map. Bare earth, wheel ruts (`roadAt`, `rutLine`) and dried mud are in `render/ground.js`; `bareAt` decides both where the ground is bare and where weeds stop.
- **Standing water (`render/puddles.js`).** `WX.wet` fills in the rain and dries over hours; it is saved. Puddles sit in ruts and yards, never on a porch.
- **Shade hides you.** `shadeAt(x,y)` matches the drawn shadows of buildings, trees and the palisade. `lightOnPlayer()` uses it (`STEALTH_CFG.shade`). It follows the sun, not the Shadows setting, and a lit lantern cancels it.

## Menus (`ui/table-menus.js`, `src/css/menus.css`)
- Every menu is one table, 1320 x 808, scaled by `--ms`. A full menu has class `tb` and is listed in `TABLES`; a small card over the world has class `pcd`.
- Anything on a table that can be looked at carries `data-ct="kind:number"`. `tcInfo()` says what its card reads, `tcAct()` does what its buttons say. Draw items with `thing()`.
- No filler. A line stays only if the player can use it: what a thing does (`FACTS`), a price, a condition, a date. Speech, found notes and the journal are story and stay as written.
- The count goes on the little tab, never in the name. Clothes show their name and nothing else.
- Clothes are only looks. The jacket slot is empty because the player has no jacket art yet.
- The HUD is not drawn while a table is open (`tableOpen()`), so messages show on the table itself. The world keeps moving, except on the map and when paused, and any hit shuts the menu.
- Letters on keys and buttons use the `--key` font: in the pixel font C reads as O and G as 8.
- Test with `tools/tests/table_menus.js`.

## The view and the zoom (`core/setup.js`, `render/post.js`)
- Every screen shows the same amount of world (`VIEW_AREA`). The window only sets the shape and the size it is drawn at. Never go back to whole-number scaling: that made a 1440p screen see less than a 1080p one.
- `ZW` x `ZH` is what the player sees; `LW` x `LH` is the slightly larger picture being drawn. World to screen is `toS()`, screen to world is `mouse.wx/wy`; both use `vX`, `vY`.
- `VIEW.min` is a rule, not taste: any further out and the player could see the dead being set down (640 px).

## Overgrowth (`world/wild-roads.js`)
- Nobody has looked after anything for over fifty years. The only clear ground is where people live (`LIVED`) and the roads merchants use between those places. A clear road means living people at the other end, so never clear one for looks.
- The clear roads are worked out from the living places (`LIVING_ROADS`). `WILD` is how far gone each road square is, 0 to 255. The road to Northfork is half grown over: few people go there.
- It is paint, grass, brambles (you push through) and a few young trees in Hollow Creek (solid, through `CLUT`). It must not change `map`. Keep it dry and brown: healthy green is only for a few farms.

## The road out of Warwick (`world/road-bends.js`)
- `BENDS` lists the swings; `roadRow(x)` is the road's top row at x. The old straight line is rough ground on purpose: a shorter way you cannot see through.

## Traces (`npcs/traces.js`)
- Someone is hurt on the road first, then the blood, pack and path are what that leaves. No message, no marker, no rumor. About four in ten lead to nobody, and that must stay so.
- Only on this road for now. `trBlood` is brighter than fight blood so it can be seen on mud.

## The one that follows (`zombies/follower.js`)
- One of the dead already there keeps its distance instead of attacking. Never spawn one for it, never announce or explain it. `FOL_CFG` holds how often and how close; `shadowMind` is all of its behaviour.

## Early access: the corner inside the water (`world/early-access.js`)
- Only the southwest of the county is open: Warwick, Vell, Hollow Creek, Rooke, Thornbury, Millbrook, Kettle Stop, Northfork and the farms. The big river closes the east, `WEST_RIVER` (`world/the-land.js`) the north.
- Every crossing out is down: the two road bridges on the west river and the rail bridge keep a short stub on each bank, and the ford at Harper's Ford is deep water. Uses no rng, so nothing else on the map moves.
- `OPEN_T` / `openAt(tx,ty)` / `openPx(x,y)` / `openDist(d)`: what you can walk to from Warwick. Anything that sends the player, a pack or a job somewhere must check it. Already done for packs, migration (`CSIDE`: the dead never cross water), bandit towns, events, papers, job sites (`SITES` on the far side are deleted) and the road network (links across the water are cut).
- Danger climbs across the open corner only (`EA_DANGER` in `world/county.js`): about 0.03 at Warwick, 0.25 at Hollow Creek, 0.54 at Millbrook, up to about 0.7 at the far river bank.
- The county map washes out the far side. News from towns across the water still reaches Warwick as rumor; that is on purpose.
- To open more of the map later: take a crossing out of the blown list (or set `EA.on=0` to open everything) and widen `EA_DANGER.span`.

## Windows, doors, furniture and street clutter (`world/ways-in.js`, `world/street-clutter.js`)
- Every safe place has a flaw. Nothing the player does to a door or window may hold for good, and nothing may wall him in (`reachable`, `wedgeGives`).
- A window is still a wall on the map. `WINS` holds the ones that can be climbed through, `BROKE` the ones standing open. An open one lets sight, light and bullets through but not feet: use `holeBetween()` before letting anything walk or hit in a straight line.
- Only the dead plan walks through windows: call `deadPath(z,x,y)` for them, `findPath` for everybody else. `wayCost` sends the next one round when somebody is already at a door.
- Painted glass decides where windows are (`glassOf`, `winW`/`winE`). Boarded windows, and windows of a room something was shut up in, stay closed. None inside Warwick's wall.
- A door takes `DOOR_CFG.hits` blows, fewer each time it has been beaten in. Opening always goes through `waySet` and `z.open`.
- Clutter is solid through `CLUT`, not the map, so saves and ground are unchanged. 1 blocks sight, 2 is low. Add a line to the list in `street-clutter.js`; it drops anything that would block a door or leave a one-square slot. It must look left behind, never laid out as cover.
- A kind is `[wide, 1 or 2, deep]`; 0 is litter you walk over. The deep ones jut into the street so the player can end up with his back to something. Every corner stays open on a side and the dead can reach into it: run `tools/tests/corners.js`.
- The town fell apart in 1932 and has stood more than fifty years since. Nothing made after 1932, nothing that looks fresh: `aged()` in `render/clutter-art.js` grays the wood and grows moss and weeds on every piece. Tall pieces go half clear when the player is behind them.
- Main Street tells three things, and the game never explains them: the barricade that failed (west), the townspeople's last stand at the bank corner, the cars that never got out (east).
- No soldiers, ever, anywhere in the county: no Army trucks, guns, camps or wreckage. Nobody came, and people do not know why. One old helmet from the Great War at the bank corner is somebody's father's.
- Test with `tools/tests/ways_in.js`.

## Talking, and what people think of you (`npcs/voices.js`, `npcs/standing.js`, `npcs/conversation.js`)
- `VOICE` has a page for everybody in Warwick: how they like to be answered, what is on their mind, what they think of the Mayor (`q`, -1 to 1), what they need, what they say when they help you. Anybody new in town needs one; without it they get a `TEMPER`.
- Everything you say has to change something: what they think of you, what you know, what you have, or what gets round town. No lines that only fill space, and no option whose cost is hidden when a friend would mention it.
- Use `deed(kind, {t, by, x, y, text, alt})` for anything the player does that people would talk about. It is news: those there know it first and it travels by word of mouth (`gossip`, `updRumors`). Nobody may react to something they have not heard. What each person makes of it is one line in `judgeDeed`, and what they say about it is `DEED_SAY`.
- `n.opinion` now matters: prices (`buyK`, `sellK`), favors at 25 (`favOf`), the gate at night, refusing to serve at -50 (`refuses`). There is always a way back (`tkSorry`).
- Working for the Mayor: one errand is small, and each one after it weighs more (`QUILL_DEED`).
- Crime: `crimeSeen` needs a witness, or a victim who lived. The watch acts once a guard has heard. `lawStop` must always leave a way to settle it.
- Memory lines (`remember`) are records, never speech. Do not show them.
- People do not know the player's name or sex: they say "that one from Pine Street". Test with `tools/tests/talk.js` (`PART=talk|quill|law|ring|away|spread|pics`).

## Warwick is safe and crooked (`npcs/the-ring.js`)
- Noah's rule: the longer you live in Warwick the more corrupt you realize it is, and that is the reason to leave. The Mayor, the banker and about half the watch are in it together. Which of the watch is rolled each playthrough (`STAND.ring`); Ochoa always is, Nell Coyle and Dell Varner never are.
- People suspect. Most will not fight it or even ask, because the town is fed and the wall holds (`comfy`, `shrugs`). Keep both sides true: nobody in Warwick may be written as a fool for staying.
- Never tell the player. He learns by seeing it (`learn`, once each, in his log): a collection, the gate, being waved through, a bought guard, the levy charged twice, the letter. No line may name which of the watch are in it.
- The money is real. `skimLevy` takes its cut before wages, so a short chest means the lowest paid go without and the levy rises. Collectors walk to somebody and take it out of their pocket (`roundTick`).
- What it costs people is `STAND.strain` (0 to 100). It changes what they say, what they think of the Mayor, and in the end somebody packs and really lives in another settlement (`settleIn`). At most three.
- The front page does not fix Warwick. Quill stays, some of the money comes back, and it starts again smaller two weeks later. Do not add a way to win this.
- Later, for other settlements: cleaner, and weakly governed. Slow to decide, rules nobody can enforce. Vell (Noah): plenty of guards, badly armed. Five on watch, one homemade rifle and the rest with farm tools. Don't hand them good guns.

## Vell (`npcs/vell.js`)
- Noah's rules: nobody has to pay, the government runs on donations, and it must not feel like it is falling apart. The player is one neighbor with one vote. He can never be mayor or elder, and nobody waits for him to decide.
- The chest is real money. At the count (day 4, 11, 18...) at six: people give, the watch is paid, then lamp oil, then what was voted for, then supper. With nobody helping, about two weeks in three are good and about one in fifteen is thin (`PART=weeks node tools/tests/vell.js`). Keep it near that.
- A thin week puts up to two of the watch in the fields (`VELL.off`, `settlerGuard` 0) until the next count. Nothing worse.
- He gets in by a vote, after work or giving on two different days, and can be voted out. A vote can go against him. He can talk one person round once per meeting.
- Anything that can be voted for is a line in `VELL_BUY` and has to change something real. A new one needs its effect written too.
- People in Vell get money from the harvest and the chest (`vellDay`, `vellMeeting`), not from `refreshTrade`, except the trader. They eat from the shared store (`VELL.food`).
- No rent and no levy once he has a place in Vell, has given Prudence the key and owns nothing in Warwick (`leftWarwick`).

## Before sending a build
- Raise `BUILD` in `ui/menu-and-saves.js`. It shows on the main menu, so Noah can tell which one he has.
- Test anything the player does with real key presses, with the movement key still down (`tools/tests/held_keys.js`). Calling the function from a test is not enough: windows passed every test and never once worked for somebody walking into them.
