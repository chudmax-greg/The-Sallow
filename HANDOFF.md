# The Sallow: complete handoff (for Freebuff or any other AI agent)

Written 19 December 2026, at the end of a long Claude working session. This document is meant to let a new agent pick up without asking questions. Read it all once, then read `AGENTS.md` (the project's hard rules) and `README.md` (file map).

---

## 0. TL;DR for the next agent

- **Repo:** `github.com/chudmax-greg/the-sallow`, branch `main`. Everything in this document is committed there.
- **Build:** `node build.js` joins `src/` into `Fifty_Winters.html`. `node build.js --check` tells you if the built file is current. Never edit `Fifty_Winters.html` by hand.
- **Exe:** after every build, rebuild `The Sallow.exe` (Go launcher in `tools/launcher`, instructions in its README). `The Sallow.exe` and `The Sallow.html` ARE kept in git (Noah wants the exe on GitHub): commit both, freshly built, with every push to `main`. `Fifty_Winters.html` stays in `.gitignore`.
- **Deliver just `The Sallow.exe`** to Noah (he plays on Windows), not a zip. The whole game is inside it. This is for now: if the art and sound ever move out of the exe into a folder, deliver a zip again.
- **The standing rule from Noah:** when working on the game's code, check the existing code first and *tell him what you plan to change before changing anything.* He approves each plan.
- **Top design rule:** anything that can afflict the player (hunger, thirst, wounds, fever...) must afflict NPCs too, with the same numbers. NPC hunger and thirst now use the player's `SURV` constants directly.
- **Sound rule:** the game never fakes a sound. A sound must come from something really there (the only exception is fever hallucination above 0.6).
- **The `//` comment trap:** most game code is written as long one-line functions. A `//` comment in the middle of one swallows the rest of the line and silently breaks code (it happened 4 times). Always use `/* */` for inline comments.
- **Next thing Noah wants:** learning-by-doing skills (see section 9), then the hog/meat chain, then settlement "pantries".

---

## 1. Who Noah is and how he works

- Noah is the designer and owner. He has little programming or pixel-art experience; AI writes the code. He is an insurance broker by day and builds this in his spare time, often running out of AI usage, which is why he moves between Claude and Freebuff.
- He likes **direct, plain, honest answers**, pushback when something is a bad idea, and **concise, specific** output. Vague or broad suggestions annoy him.
- When he replies with just "." it means *carry on*.
- He wants tooling to be free/open-source and near-zero cost.
- He tests builds himself on Windows and sometimes shares them with a friend.
- He does not care about keeping old saves; changes that break saves are fine, but tell him.

---

## 2. The vision (what the game is)

- **Pitch, in Noah's words:** "Kenshi, but you're only playing one character, and it's in a horror setting." Players should feel like **citizens of the world, not like they're playing Tarkov.** He explicitly rejected an extraction loop (go out, loot, get back).
- **Setting:** rural Kansas-like county. The world ended in **1932**; the game takes place about 50 years later (1988), so everything is period-accurate to 1932: repaired revolvers, shotguns, lever rifles, 1930s clothes and buildings. Society has partly rebuilt.
- **Lore:** nobody in the game knows what caused the dead; notes and NPCs each believe a different theory. The real answer is kept off GitHub. Ask Noah, and never write it in this repository. **No text, person or item may confirm the cause.**
- **Horror references:** Fear & Hunger 2: Termina, Darkwood. Atmosphere and sound matter more than gore. He does not want more blood.
- **Warwick** is the walled hub town at the bottom-centre of the map. The world gets more urban and dangerous the further out you go; **Calder** (the big city) should be about an hour's trip away with plenty along the way.
- **Living world pillars:** real production chains behind goods (nothing just spawns), living NPCs with jobs and money, housing (rent/buy/furnish), crime and witnesses, a railroad later, Prohibition later.
- **The player can be anything:** baker, courier, bandit, hermit, drifter. Systems must not force everyone to be a model citizen. Outsider lives need their own rewards and food sources.
- **Mayor of Warwick:** an unchallenged dictator for now. The player has no way to influence who is in power.
- **Co-op is out** (single-player). Story is optional; Noah has said he doesn't really care about a story.
- **Death:** you go back to your last save; save points are rare. An optional **Hardcore** mode deletes the save on death.
- **Monetization (if ever sold on Steam):** cosmetics only, no pay-to-win. Marketing idea: email small streamers who play Kenshi and Project Zomboid.

---

## 3. Project layout, build, tests

- `src/js/**` holds the game code, about 95 files loaded in the order in `src/load-order.txt` into **one** `<script>` block. No imports. Every top-level name is global and must be unique.
- **Load order matters:** a `const`/`let` can't be used at load time by an earlier file (functions are fine). `economy/supply.js` is loaded right before `npcs/townsfolk.js` because townsfolk plans call into it at load. `world/weather.js` is right after it.
- **Never add `rng()` calls during load** (it changes the whole map). Runtime code can use `Math.random()` or `pick()`.
- **Saves:** `buildSave`/`applySave` in `ui/menu-and-saves.js`. New state added this session: `furn`, `supply`, `wx`. `MAP_ID` fingerprints the map; changing the map makes old saves show "Can't be loaded".
- **Test hook:** `window.__game` (end of `core/main.js`). Its `ev(code)` method runs code *inside* the game's own scope (all globals reachable). Tests use it heavily.
- **Headless tests:** `tools/tests/*.js` (Playwright + Chrome). Set env `PLAYWRIGHT` to the Playwright module path and `CHROME` to a Chrome binary if needed. They load `../../Fifty_Winters.html` and write `out_*` files beside themselves.
  - `play.js`: start a game, walk, check for page errors.
  - `menu.js`: Tab menu cycling.
  - `econ.js DAYS '{"4":"courier"}' TAG`: the long economy stress test. Shocks: `courier`, `miller`, `baker`, `escort`, `farm` (wipe Haskell), `farms3`, `guards`, `drain` (empty treasury), `raid` (a real wall breach). It prints a daily log: Co-op grain, mill/bakery flour, bread stock and price, each farm's grain/seed (`x` = dead farm), treasury, levy, sales tax, zombies inside the walls, hungry townsfolk, and money held by Warwick (W), farms (F) and other settlements (O).
  - `chain_ui.js`: chain shop stock, prices, shared stock, save/load round trip.
  - `reach.js`: whether townsfolk reach their goals at 9am, 2pm and 10pm.
  - `wx.js`: forces weather and screenshots it.
  - `daylen.js`, `hunger.js`: real-time length of a game hour and how long thirst/hunger take to kill.
  - `stuckz.js`: watches for zombies stuck inside the walls.
  - `town.js`: dumps Warwick's tile map as text (`#` palisade, `W` wall, `D` door, `:` dirt, `=` cobbles, `f` field, `+` fence, `S` structure, `C` car/cart).
- `ART_HANDOFF.md`: a running log of every visual and system batch with numbers, aimed at artists and agents. Keep adding to it.

---

## 4. Time, needs and survival (current numbers)

- **Day length:** 30 real minutes. `HOUR=75` (average seconds per game hour) in `npcs/townsfolk.js`. The clock runs slower at night: daytime hours (6am to 7pm) take 68 s, night hours (7pm to 6am) about 83 s (`DAY_HR`, `NIGHT_HR`, `hourLen()`). Full darkness is about 42% of real playtime.
- **Always convert real seconds to game hours with `gameH(dt)`**, not `dt/HOUR`. The clock in `core/update.js` uses it.
- **Player hunger/thirst** (`SURV` in `player/survival.js`): thirst reaches "parched" in 16 game hours, then drains health to zero over 18 more; hunger reaches "starving" in 24, then drains over 26. Real time with no water about **39 minutes**, no food about **54 minutes**. A rising stamina debuff builds as needs climb (`needStam`, `needCap`).
- **NPC hunger/thirst use the same `SURV` numbers** (`npcs/townsfolk.js` and `npcs/ailments.js`), scaled to their health. NPCs eat from their pack, then the bakery, butcher, grocer (Warwick), the settlement leader (settlers) or their farm (farm folk). They pay $1 for water at the town well (goes to the treasury).
- **Smoking:** cigarettes and cigars give a stamina buff for a small health cost (`SMOKE` in `player/survival.js`). Cigars are better and pricier. 55% of NPCs want them.

---

## Talk and reputation (January 1)
- **What it is:** conversations with choices for everybody, a voice for each person in Warwick, requests, favors from friends, prices by standing, errands for the Mayor, and a watch that reacts to crime. Files: `npcs/voices.js`, `npcs/standing.js`, `npcs/conversation.js`. Rules are in `AGENTS.md`.
- **Checked by test:** every branch for everybody, the errands, the letter, the cage, saving, old saves, 15 days of the town's money. Word of a deed reaches about half the town by evening and most of it by the next day.
- **Not checked:** nobody has played it through by hand. The numbers (how fast people turn, what favors cost) are first guesses.
- **Not done:** the other settlements use the four general tempers and have no page of their own, and no law. If Cordell Shaw dies, the letter can only be sold back. Board jobs are still errands.

## The ring (January 1)
- **What it is:** Noah's reason to leave Warwick. Rules are in `AGENTS.md`, code in `npcs/the-ring.js`.
- **Measured over 18 days, twice:** about $24 a week is taken, the levy goes from $4 to $5 in week two, half the town shrugs, five or six people are worn down, and one of them leaves around day 20. Nobody starves and no guard quits.
- **Not done:** the other settlements have no government to compare it with yet. Noah wants them less corrupt and weaker.

## Vell (January 1)
- Noah wanted the opposite of Warwick: donations instead of taxes, so a shakier government, but nobody robs you, and real reasons to live there. First version: the chest, the votes and the land, plus a free bowl from the shared pot.
- Five on watch, one homemade rifle. Votes can add a second rifle, cans on a wire, a ditch, two lamps, and a lock if somebody empties the chest.
- Not built yet, offered: neighbors coming to look for you, what the law looks like there, and Vell hearing about what you did in Warwick.
- Rules in AGENTS.md. Test with `tools/tests/vell.js` (`PART=rules|weeks|pics`).

## Windows and furniture never worked in real play (January 1, build 18)
- Raising a window or shoving furniture was cancelled by the movement key, and everybody walks into a window holding it. Noah found it; the tests called the functions directly and passed. Now only walking off (34 px) or being hit stops them (`P.action.hold`).
- The main menu shows the build number, bottom right. The old "PACK TEST 8" label is gone.
- `tools/tests/held_keys.js` presses real keys with the movement key down.

## The one-night test (branch `one-night`)
- **What it is:** a new game starts at dusk on day 3 with rent due by seven, $6, and one job on the board. `npcs/one-night.js` holds the whole night, `world/night-house.js` the empty house. Built on the bent road and blood trails from `tense-road`.
- **An event runs on a clock** whether or not anybody sees it: `house` (he is in there), `road` (just gone, out on the highway), `gone` (morning, and a notice goes up), or `dead`. Times and money are in `NIGHT_CFG`.
- **The design filter:** a scene only goes in if the player has to decide something and something is different afterward.
- **Money:** board jobs pay 40% of what they did (`JOB_SCALE`), rent is $30 a week here, $5 more if late.
- **Going down (`player/waking-up.js`):** costs the rest of the night (or the rest of the day, if it was before 2pm), never two days. `cameRound()` picks where you wake from where you fell and who did it: doctor, a stop, a scavenger's camp (you owe him), an empty barn, the ditch (the man in the house), shot clear (the dead on the road, on the night he walks it), or where you fell. You always carry an injury out of it. `robbed()` takes what that sort of person wants; `WOKE.stolen` turns up on him if you kill him, else on the trader's shelf, and the trader says who sold it. `nightPass()` runs the one-night event through the hours you missed.
- **No market.** The player's market is gone for good; Noah decided that a while ago, so do not bring it back. `economy/market.js` still lets townsfolk sell to each other out of sight, because more of them go hungry without it. It goes when they trade with the shops and each other directly. `GUN_TILL` gives the gun dealers and the doctor enough cash each morning to buy.
- **Who buys what, and which house is which (`ui/who-and-where.js`):** `KNOW` holds only what the player has been told or walked up to. A shopkeeper who does not want a thing says who might, on hover, and that also tells you the house. Houses are nameless until known; shops never are. No map markers. Street signs are `STREET_SIGNS`.
- **Doors (`render/doors-seen.js`):** near a door on the back of a building the roof is cut away over it, and a side door is drawn on the wall's edge. Only from the door's own side. No glow.
- **Sleeping** asks first: two hours, until evening, or until six. **The gunman's** aim is `o.mind` in `outlawShoot`.
- Testing only: random trails are off for the first two days, and nothing else goes up on the board that first night.

---

## 5. Systems built in Claude sessions (most recent first)

### 5.0 All clothing in the new style, Dec 19
Every top (14), bottom (5) and hat (9) in the character creator is now drawn in the new art style. Hats were invisible on the new heads before this. The body art is now stored as separate legs and top layers joined at run time (`bodySet()` in `characters/appearance.js`); see the last section of `ART_HANDOFF.md` for details and how to regenerate (`tools/art/body/export_js.py`, `tools/art/head/export_js.py`).

### 5.1 Weather (`world/weather.js`), Dec 19
- Kinds: `clear` (most of the time, 3 to 8 hours), `overcast` (1 to 3 h, the warning before rain), `fog` (1 to 3 h, mostly dawn and night), `rain` (2 to 4 h), `wind` (1 to 3 h), `storm` (rain plus wind, 0.5 to 1 h).
- Each has target intensities `fog`, `rain`, `wind`, `dark` that ease in over about 25 s.
- **Effects cut both ways:** `wxSight()` multiplies zombie sight range (fog halves it, rain about 0.82); it applies to the player being seen (`player/stealth.js`) and to NPCs being seen (`zSeesGeo` in `npcs/town-attacks.js`). `wxNoise()` multiplies every noise radius in `makeNoise` (rain 0.7, gusts down to 0.6). `wxLight()` darkens the scene's light.
- **Warnings:** before a clear spell ends, a nearby townsperson says what's coming in a speech bubble (`WX_WARN` lines). Rain and storms are always preceded by overcast skies.
- **World reacts:** in rain, townsfolk with outdoor activities (square, street, yard, garden, stall, graves, hall) go to the tavern. The courier won't start a cart run during a storm.
- **Drawing:** `drawFogWash` (a grey wash plus drifting banks, visible by day) and `drawRain` (streaks), drawn over the outdoors after the light pass in `render/render.js`; nothing indoors. The existing `wind.mp3` layer swells with real wind.
- **Cheat menu:** a Weather row with a button per kind.
- **Saved** in saves (`wx`).
- **Not done yet:** rain/wet making people cold (NPCs have no cold system yet, so it was left out to respect the same-numbers rule), snow and summer heat (need seasons), a rain recording (none in `src/sounds`).

### 5.2 Day/night length, Dec 19
See section 4. Newcomer arrival and hanging-body timers were converted from raw seconds to game days.

### 5.3 Bigger Warwick, Dec 19
- New wall bounds in `core/setup.js`: `TWX0=WX0-12`, `TWY0=WY0-14`, `TWX1=WX1+22`, `TWY1=WY1` (south unchanged because of the railway). **The old town box `WX0..WX1, WY0..WY1` is still the origin everything is laid out from,** so every old building stayed put; use `TW*` for anything that means "the wall".
- Inside is now about 124 by 54 tiles. New ground:
  - **West:** the **Bakery** (its own building, propId `bakery`, beside the windmill) and a fenced **wagon yard** with a cart.
  - **North:** a **pig shed** (`pig_shed`) and fenced **hog pens** beside the Co-op Barn (empty, ready for hogs), and a second fenced town garden. The north gate moved up to the new wall with a lane down to the square.
  - **East:** **Far Lane** with six houses (`far_row_1..6`, one burnt out), mostly empty, for newcomers.
- Moved to match: gates (`npcs/gates.js`), siege entry points (`npcs/town-attacks.js`), guard posts, street/hall places and the scavenger ring (`npcs/townsfolk.js`), arrival road (`npcs/newcomers.js`), the cheat teleport, the district bounds (`world/county.js`), `nearW`, the roads into town (`world/generate.js`), zombie spawn exclusion and pack target (`zombies/county-dead.js`), watchtowers, broken wall stretches and the water tower.
- Trees are cleared from the pens, garden and wagon yard after generation.
- **Open question for Noah:** the longer wall is still guarded by the same 8 guards (4 on post at a time). Whether breaches got more frequent wasn't measured.

### 5.4 The bread chain (`economy/supply.js`), Dec 19
- **Chain:** five farms (`Haskell`, `Sorrel`, `Pruett`, `Ames`, `Doyle Farm`, positions from `HOMESTEADS` in `world/waystations.js`) grow grain, keep seed back and eat their own grain. **Josiah Finch** (role `courier`) drives the grain cart from the farm with the best surplus-to-distance score to the **Co-op Barn**, then carries flour from the mill to the bakery. **Cyrus Doane** (`escort`, Winchester) rides along as hired gun. **Gus Tolliver** (`miller`) works at the windmill and mills up to 12 grain a day. **Hilde Sauer** (`baker`) works in the Bakery: 1 flour makes 3 loaves, up to 12 flour a day; 15% of bread above 10 goes stale daily.
- **Money at each step:** the miller pays farmers about $3 a grain (through the courier) and pays the courier $18 a run; the courier pays the escort $8; the baker pays the miller for flour. Prices follow stock (`supPrice`). The player pays about 15% more than NPCs (bread about $6 to you, $4 to $5 to them).
- **Shared stock:** the chain's stock objects are the very entries in those NPCs' shop lists, so what you buy or sell moves the real stock. Bread was removed from the grocer and farm shops. New items: `grain`, `flour`.
- **Farms:** grain grown per day = hands x 3 x seed factor (seed below 10 lowers yield). Barns cap at 60; overflow is sold to the trade wagon. Retaken farms rejoin the chain with a little seed.
- **Off-screen risk on the road** when you're far away: chance per leg is 0.05 + danger x 0.22, plus 0.12 if a pack is near, halved with a living escort. Outcomes: wounded, half the load lost, guard killed, or courier killed (the cart's load drops where he falls).
- **Successors:** a dead miller, baker, courier or escort is replaced 2 to 4 days later by a new NPC (`supHire`).
- **Skipped days** (sleeping, passing out) run the chain in short form (`supQuickRun`).
- **The trade wagon** (`supCaravan`, every 3 days, not during a breach) buys spare flour, overflow grain and some craft goods. **It is the only money that comes into Warwick from outside.**
- **Household spending:** people with spare cash spend part of it at local businesses (`supSpend`), so money circulates.
- **Shortage news:** "The bakery is out of bread", "The Co-op barn is empty", and so on.
- **The watch puts down zombies left inside the walls** within about 2 game hours unless you're nearby (`supWatchSweep`). This fixed an old bug where someone who died indoors rose and stood in a back room for weeks.

### 5.5 The town books (`economy/taxes.js`), Dec 19
- Warwick no longer gets money from nowhere. The old `WAGE` (daily) and `SALARY` (weekly) magic income now only applies to *other* settlements.
- **Public payroll** (weekly, from the treasury, the watch paid first): guard 60, mayor 70, registrar 45, hallkeeper 35, doctor 20, labourer 30, resident 15, banker 30. **Private payroll:** the grocer pays the clerk 35.
- **Treasury income:** the weekly levy (per-role rate x `TAX.levy`/4), a sales tax on every shop sale (`TAX.sales`), property tax, and the $1 well fee.
- **The mayor decides weekly** (`mayorDecides`): compares the week's income against payroll and raises or lowers the levy and sales tax, plus +2 after a real breach that week. He posts a notice and it becomes news.
- **Unpaid guards:** after 2 unpaid weeks some skip shifts; after 4 they quit the watch.
- Money that used to vanish now goes to real people: water fees go to the treasury, bandages to the doctor, repairs to the carpenter.

### 5.6 Economy stress-test results (Dec 19)
Bugs found and fixed: money draining out through vanishing water payments; no outside income (fixed with the trade wagon); the mayor raising taxes after every payday; retaken farms never selling again; the zombie stuck in a back room; skipped days breaking the chain; a crash when successors arrived.
Consequences left in on purpose: courier killed means the Co-op runs dry about 8 days later, recovering when the new courier arrives; miller killed means bread runs low within 2 days and the price rises from $4 to $6; three farms wiped means bread runs out completely and 25 to 30 people go hungry until new families take the farms over; a breach with 4 guards killed means the levy rises, then eases.
**Open issues for Noah to decide:**
1. Farms die very fast (raids and fever were already in the game): in one run 4 of 5 farms were wiped within 30 days.
2. When bread runs out, people buy pork and tins that still restock from nowhere, so nobody can truly starve yet. That changes once meat comes from a chain.
3. Taxes creep slowly upward in some runs.

### 5.7 Earlier Claude batches (Dec 17 to 18), all still in the game
- **Tab menu** (`ui/menu-tabs.js`): Backpack, Health, Journal, Rumors, Notes, Owed, Map under one key. Tab/Q/E cycle, Esc closes.
- **Furniture** (`items/furniture.js`): 16 kinds, bought from the carpenter (Dale Ward); arrange mode (B) to move, place from pack or store (X) furniture in your home; saved.
- **Gun aiming** (`combat/aim.js`): right mouse aims (slower movement, a focus that tightens spread, camera lead, dotted aim line that turns red on a head). Head and body hitboxes; a single-ball headshot kills most non-brute zombies.
- **Aimed melee** (`combat/hit-reactions.js`, `combat/durability.js`): hover the head, body or legs; a charged heavy blow to the head kills non-brutes; heavy leg hits can cripple; corner brackets mark the targeted part.
- **Deadly moments:** zombie grabs bite after 1.5 s (a snarl warns at 0.9 s); bites can wound. Heavy and armed zombie hits do more.
- **Player knockdowns** (`KD_CFG` in `player/damage-and-death.js`): only from heavy impacts or lunges while winded; Space gets up for stamina; brief immunity afterwards.
- **Escape tuning:** sprinting is quieter, chasers give up sooner after losing sight, alert radius smaller.
- **Danger curve:** gentler through the near half of the county (`dangerAt` exponent 1.5).
- **First board job pays a patched revolver** plus rounds.
- **Hardcore mode:** checkbox at character creation; death deletes the save.
- **Weapon stowing** (Z): long guns on the back, knives in the boot, pistols on the hip; slight speed boost.
- **Block** is Q.
- **Animations:** 4-view characters (front, side, back, mirrored side), a jointed walk, run cycle, idle, melee swings, hit recoil, death fall, zombie body and animations.
- **NPC combat** (`npcs/npc-combat.js`): NPCs fight and flee; death log in the cheat panel only.
- **Art direction:** Hi-bit pixel style, faces a blend of anime and realism, 12 named faces in a single "Face" menu, mix-and-match outfits with ground-in grime. Diagonal views were dropped for now.

### 5.8 Things Noah built in Freebuff before (Dec 13 to 16)
The Freebuff version became the real game on Dec 16. It includes the county map, settlements, rumors, jobs and bounties, the dice looting, the stealth eye meter, wounds and fever, the gates, the sound system, and so on. The repo holds all of it.

---

### 5.9 Branch `word`, Dec 27: hurting people, and the new county
- **Hurting people** (`npcs/hurt-people.js`): the player's swings (cursor on them, or already fighting), shots, arrows and bricks hit anyone in `G`. `n.pf` holds how they are dealing with you: fight, run or beg. Killed by the player, a person lies there looking like themselves for 3 to 7 hours (`z.fresh`, `z.riseHr`), then gets up. Anyone in Warwick with a trade or a post is replaced 2 to 4 days later (`HEIRS`, `addHeir`).
- **Still to come:** who saw it (`peopleSaw` is the empty hook), word passing between people, and what they do about it. Death news is still instant.
- **The county** (`world/the-land.js`, `world/the-county.js`): every place, road, the river and the railway are laid out by hand in `COUNTY`, `ROADS`, `RIVER` and `RAILWAY`. All buildings outside Warwick and Hollow Creek are placed by `town(...)` from `PLANS`. `MISS` lists anything that did not fit. The old generated towns in `world/towns.js` are no longer called.
- **New tiles:** `T.WATER` (blocks walking, not sight or shots), `T.FORD` (slow going), `T.BRIDGE`. Roads and banks are painted from distance fields (`ROAD_D`, `RIV_D`), so nothing on a slant looks like stairs. `roadWay()` finds a way by road; the packs use it.
- The test street is off (`SHOW.on` in `world/more-buildings.js`). Old saves will not load.

---

## 6. People in Warwick you'll see in code

Mayor Abram Quill; banker Harlan Whitcomb; grocer Merrit Shaw and clerk Lorna Finch; butcher Hollis Pike; barkeep Mae Dunaway; trader Otis Pruitt; carpenter Dale Ward; gunsmith Roman Kessler; doctor Lena Voss; preacher Brother Ezra Cole; printer Cordell Shaw; landlord Prudence Calloway; produce seller Opal Haskins; farmer Amos Haskins; Sgt. Wade Bristow and the watch; Josiah Finch (courier); Gus Tolliver (miller); Hilde Sauer (baker); Cyrus Doane (escort). Farm families: Roy and Della Haskell, Minnie and Gus Sorrel, Levi and Ona Pruett, Cal and Wick Ames, Nora and Pat Doyle.

---

## 7. Known bugs, gaps and things to watch

- **`//` inside one-line functions** (see TL;DR). Grep for it after every change.
- **NPCs have no cold/wet system**, so weather can't make anyone cold yet.
- **Pork and tins still restock from nowhere.**
- **Farms die fast.**
- **The other settlements still run on the old system:** pocket money and salary from nowhere, settlers pay their leader $6 for food that comes from nowhere, and shops restock from nothing. Only Warwick and the five farms are real. The plan is settlement "pantries" (section 9).
- **The stress test's god-mode player keeps passing out**, so days skip in long simulations. The chain catches up correctly, but don't be surprised by uneven day logs.
- Setting `P.hp=P.maxHp` in tests produces NaN (the player has no `maxHp`); use `hpCap()` in game code.
- Breach frequency on the longer wall is unmeasured.
- None of the Dec 19 work (chain, books, bigger town, day length, weather) has been played start to finish by a human yet. Noah's playtest matters more than the scripted tests.

---

## 8. Design discussions and decisions from Dec 19 (not yet built)

- **Progression:** Noah chose **learning by doing** (like Project Zomboid and early 7 Days to Die). His worry is that a maxed player becomes overpowered and the horror disappears. Agreed safeguards:
  - Skills make you **competent, never strong.** Your body doesn't level, only your technique. A master fighter still dies to four zombies at once.
  - Skill is mostly about **options**, not raw power: quieter steps, better sneaking, faster bandaging, steadier aim, better scavenging, farming yield, hauling. You get better at surviving, not at killing.
  - Skills fade if unused; wounds set you back temporarily.
  - Learn most from real danger, little from easy or repeated actions (stop grinding, e.g. punching walls).
  - Skills feed the chains: a farming player grows more grain, a hauling player moves more.
  - Works for every kind of life (baker, bandit, hermit).
  - The world scales by reason (further out there's simply more dead), not by player level.
- **Environmental horror** carries the dread once players are used to zombies: night that matters (darkness, lamp oil, the walk home at dusk), places that tell stories (a table set for four, a chair knocked over, flies before you see why), restrained sound, weather, and the world quietly getting worse (a town you knew going empty, a farm going silent).
- **Weather balance rules (built):** every kind cuts both ways, keep it rare enough to notice, warn first, give clear payoffs (fog is the time to slip past a pack or rob a cart), keep storms short, let the world react, never let weather be the only thing that kills you. The test: does anyone say "oh, fog, perfect, let's go"?
- **Other chains to add (agreed order):**
  1. **Meat:** hogs kept in the new pens inside Warwick, run by the butcher's household plus one swineherd NPC. Hogs eat slop from the tavern and bakery, stale bread and spoiled grain; in a bad week they need sound grain too, so people and pigs compete (the mayor decides). Fresh pork spoils fast, salt pork keeps. A breach can kill half the herd. A dead swineherd means hungry hogs, early slaughter, a pork glut, then nothing. Maybe hunters later as a risky top-up.
  2. **Ammo:** scavenged lead, saltpeter and scrap go to the gunsmith, who loads cartridges; the watch buys them. When it breaks, guards run dry in raids and prices spike. Gives scavengers a real job instead of the market board.
  3. **Firewood:** lumber camp, woodcutter, then homes, the baker (oven fuel) and the blacksmith. Winter makes it matter.
  4. **Medicine (later):** herbs and liquor go to the doctor for bandages and fever powder.
  - Leave clothes, furniture, tools, cigarettes and booze as plain shops.
- **Settlement pantries:** model other settlements in summary: each has a food stock, production from its people and land, daily consumption, and wagon trade of surplus. When low, prices rise, people leave, news spreads, and desperate towns raid neighbours or roads. Cheap to run, and it would give the trade wagon a real source.
- **Outsider lives:** a loner in an old farmhouse, an outlaw barred from Warwick trading with Harrow or bandit camps, a drifter doing odd jobs town to town. These need their own rewards and food access.

---

## 9. Suggested next steps, in order

1. **Noah's playtest** of the Dec 19 build; fix what he reports.
2. **Learning-by-doing skills** (section 8), with the anti-overpower safeguards. Tell Noah the plan first.
3. **Meat chain** in the hog pens.
4. **Settlement pantries.**
5. **NPC cold/wet**, so weather can chill everyone equally; then seasons (snow, summer heat) and the firewood chain.
6. **Ammo chain**, then medicine.
7. Railroad and Prohibition (long-term).

---

## 10. How to deliver a build to Noah

1. `node build.js` and `node build.js --check`.
2. Run at least `tools/tests/play.js` and any test for what you changed.
3. Copy `Fifty_Winters.html` to `tools/launcher/game.html` and build the exe: from `tools/launcher`, `GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H windowsgui" -o "../../The Sallow.exe" .`
4. Give him `The Sallow.exe` by itself.
5. Commit and push to `main` on GitHub.
6. Add a section to `ART_HANDOFF.md` describing the batch.

---

## Slower dead, heavier choices (1 January 2027, on top of `flank-test`)

Noah's aim: the feel of Resident Evil 4's fights without the kicks. Its tension comes from commitment and blind spots, so the dead got slower and the player's choices got heavier together.
- **Numbers** (scripted player who only stands and turns, 25 s): three of them made about 14 attacks instead of 27, five about 20 instead of 37, three at night about 14 instead of 32. One alone is nearly the same.
- **Still true:** a player who never misses and has the ammunition can shoot a group of three before it reaches him. Misses, scarce rounds and noise are what stop that, not the dead.
- **Cheats (F2):** "A pair", "Three together", "Five together" put a group a little way off, already after you.
- **Not done:** guards' and other people's bullets do not make the dead kneel or fold yet. The director, thrown bricks, the torch carrier, habits and the new ways of approaching are still only talked about.

## Places to fight in (1 January 2027)

Noah asked whether level design was part of the combat's problem. It was: 2% of Main Street had anything solid on it, doors opened in a second and windows were paint.
- **Streets:** Noah wanted to find himself with his back to a wall, and fifty years of debris: about 165 things lie in Hollow Creek now. Wrecked cars, downed poles, tractors, rubbish heaps, barricades people built, and at the bank corner the townspeople's last stand: cement and feed sacks, wire, a farm truck across the road, a desk out of the bank and spent brass. (It was soldiers for a day. Noah took them out: the military never came, and people do not know why.) All of it dated 1932 or before and weathered since. Kinds and places are in `world/street-clutter.js`, pictures in `render/clutter-art.js`.
- **Doors:** hold one of the dead about 4 seconds, two about 3, a brute under 2, and less each time.
- **Windows:** the dead break them and climb in over 1.7 seconds. Hurt one half way and it falls back out. The player can raise one and climb through; it stays open behind him.
- **Furniture:** at a shut door, the Move furniture key (B) shoves something against it. It holds 4 to 13 blows.
- **Loops:** every building in the town has at least two ways out, counting windows.
- **Not done:** townspeople do not use windows or block doors. The clutter is only in Hollow Creek. Smashed windows cannot be boarded up.

## Overgrowth (1 January 2027)
- **Noah's rule:** nature has had fifty years, but roads merchants use between living settlements stay relatively clear. Built in `world/wild-roads.js`; tall grass now covers the whole open corner of the county.
- **Clear:** Warwick to Vell, Kettle Stop, Millbrook's west edge and the farms. **Half grown over:** Rooke, Thornbury and on to Northfork. **Gone:** Hollow Creek past the Haskell farm, all dead streets, and the roads that end at the broken crossings.
- **Old bug fixed on the way:** the bends in the road to Hollow Creek, the trees inside them and the trails of people hurt on that road (`traces.js`) had not worked since the county was redrawn. `HWY[3]` no longer existed, so the road was a straight line.
- The map fingerprint is the same and old saves load. Only ground near the bends changed.
