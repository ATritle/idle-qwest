<img src="crest.svg" width="76" alt="">

# Idle Qwest • Hollow Crypt

A dark fantasy multiplayer idle RPG for the browser. [View the repository](https://github.com/ATritle/idle-qwest).

## Beta 0.8.0 · Wild Idlemon

Save a trainer and starter, then use **Wild Idlemon** below the buddy meter. Start Copper Ore for a Barbtail, Deadwood for a Fanghound or Cavefin for a Silt Crab. Your first victorious encounter catches a field partner automatically. Use **Bring** or **Bench** to change partners without losing XP or replacing your starter.

- Twelve species visit while gathering or crafting. Each species appears on its first matching work cycle and every third cycle after. The starter fights four rounds while work continues. A matching partner or an evolved starter can beat a fierce visitor. Escapes give 2 starter XP. Keep Watch and tool forging are excluded.
- Hunt any of the 16 families directly. Regional variants count toward the same species. Vault Bat, Hooded Adder, Marsh Hydra and Carrion Crow are exclusive to hunts. Normal combat risk, XP, loot and respawn rules apply.
- After the first catch, work victories have a 15% catch chance and targeted hunts have a 30% chance, guaranteed on win 10. Hunt exclusives have an 8% chance, guaranteed on win 25. Each victory rolls a separate 25% material drop into the bag. Double-ups never duplicate encounters.
- The starter and active partner gain activity XP. Winning also gives 4 XP for a visitor, 6 for a fierce visitor or 8 for a hunt to the starter and the collected species. Each field partner trains to level 99. Charged hits gain 1–4 damage, capped at remaining HP. Specialty work builds credit toward an extra item at 6% per cycle (10% for hunt exclusives), increasing one point every ten levels.
- Offline reports include encounters, catches and partner XP. The realm validates party choices against each trainer’s collection. Existing characters start with an empty field guide and retain their starter progress.

Run `node tests/wild-rules.cjs` for deterministic replay and catch limits, `node tests/authority.cjs` for realm persistence, and `node tests/wild.cjs` and `node tests/realm.cjs` with Playwright and Chrome for in-world tests.

## Beta 0.7.5 · Idlemon evolutions

Idlemon evolve automatically at their own levels 25, 50 and 75. Open **Trainer & buddy → Preview evolutions** to see the line and moves for the selected buddy. Existing XP, gathering meters and charges carry over. The realm computes the form from saved XP, including after offline progress.

| Family | Level 25 | Level 50 | Level 75 |
| --- | --- | --- | --- |
| Cindlet | Flarejaw · Cinder Fang | Magmatusk · Lava Fault | Caldrake · Dragonfire |
| Rillbit | Brookip · Foam Burst | Tiderook · Tidal Wall | Veilfin · Crescent Tide |
| Fernwhisk | Budbun · Seed Volley | Thornlynx · Thorn Lance | Briarmane · Bloom Roar |
| Sparkimp | Zipglide · Arc Disc | Voltrush · Twin Bolt | Tempestrel · Skyfall |

Charged moves add 1, 2 or 3 damage at each successive stage. Families retain their burn, shield, heal or counter delay. Test the shared rules with `node tests/elemental.cjs` and `node tests/authority.cjs`. After building, run `node tests/evolution.cjs` in Chrome to check the team screen, movement, two idle routines per form and elemental attacks.

## Beta 0.7.4 · Idlemon at play

During noncombat activities, each buddy explores clear ground near its trainer. Cindlet puffs sparks and warms its claws. Rillbit blows bubbles and catches fireflies. Fernwhisk stretches and washes its face. Sparkimp shakes off static and pounces on a spark. Reduced motion keeps buddies nearby with softer gestures and no extra particles. These animations have no effect on rewards or timers. Run `node tests/buddy-idle.cjs` after building to check all eight behaviors in Chrome.

## Beta 0.7.3 · Idlemon movement

Cindlet runs on its hind legs and balances with its flaming tail. Fernwhisk shifts from a four-beat walk to a diagonal trot as it picks up speed. Sparkimp crouches and darts in short bursts, leaving a few sparks behind. Reduced motion slows the bursts and removes the trail. Run `node tests/gaits.cjs` after building to check footwork, dash timing and stops in Chrome.

## Beta 0.7.2 · Rillbit’s frog hop

Rillbit crouches, springs forward on both hind legs and lands on its webbed feet. It chooses a clear landing before each leap and pauses between hops. Reduced motion lowers the arc. Run `node tests/rillbit.cjs` after building to check movement and ground contact in Chrome.

## Beta 0.7.1 · Elemental moves and Idlemon progression

Select **Choose your team** on the player card or click your portrait. Pair Rook, Mira, Briar or Pax with any starter and choose a coat color. Use **Classic character** in the same panel to return to the old wardrobe and weapon animations. The two appearances share your name, combat training, gear, inventory and progress.

| Starter | Automatic move | Bonus resource |
| --- | --- | --- |
| Cindlet | Coal Bite burns the foe for three more turns. | Smelted bars |
| Rillbit | Bubble Ward absorbs the next hit. Misses and dodges leave the shield intact. | Fish and other catches |
| Fernwhisk | Briar Bind restores up to 2 HP, increasing as Fernwhisk levels up. | Herbs |
| Sparkimp | Static Pounce delays a counter and gives the team another attack. | Mining drops |

The active Idlemon earns a separate copy of the XP from combat damage and completed skill work. Its level thresholds are one fifth of the trainer thresholds, up to level 99. Every starter retains its own XP, recharge progress and resource meters. Classic characters keep their saved team progress while adventuring without a buddy.

Moves start ready and recharge every five successful hits, dropping to four at level 50. Fire damage and healing gain one point at levels 25, 50 and 75. Offensive moves stay ready if a normal hit already defeated the target.

Each matching cycle adds 10 percentage points to a meter for that resource, increasing by one point every ten buddy levels. At 100% the bag receives one extra item and the remainder carries over. Bonus items cost no extra supplies, give no extra XP and never count as a second queue cycle. The HUD shows the current meter. Offline reports include bonus items, Idlemon XP and level ups.

Equipment and training still determine the normal combat roll. Nearby players see your team. Their animations are estimated locally from the activity reported by the realm. Run `node tests/elemental.cjs` and `node tests/authority.cjs` to exercise progression, effects, inventory and save migration.

The models are built in code in `iso/trainers.js` and `iso/companions.js`. The picker in `iso/starter.js` renders those same rigs. Run `node build-iso.cjs`, then `node tests/idlemon.cjs` and `node tests/realm.cjs` with Playwright and Chrome to check team selection, combat and multiplayer.

The last build before this experiment is tagged **pre-idlemon-v0.6.8** at `6d4c8a0`. To run the previous source separately, use `git worktree add --detach ../IdleQwest-classic pre-idlemon-v0.6.8`. Open its `outputs/IdleQwest3D.html` for standalone play. Back up the active realm before switching server versions.

## Beta 0.6.8 · Crafting sounds

Food sizzles as the skewer turns. The forge, sawmill, loom, apothecary and gem bench each have three distinct recordings. Carving and incense blending use quieter bone and leaf sounds. Forging and tempering equipment also play a short anvil strike on success.

Crafting follows the SFX slider. The first few gestures establish the sound, then the volume drops and the gaps grow over 45 seconds. There is no continuous crafting loop. Run `node tests/craft-audio.cjs` in Chrome with Playwright to check the cues, pause behavior and extended smithing.

### Map ambience

**Settings → Game sound** controls two independent channels. Ambient starts at 30% and SFX at 80%. Either can be set to zero. The speaker button mutes both without changing the levels. The browser remembers the mix locally.

Travel fades between the Hollow Crypt’s drafts, Gloamwood’s rustling canopy, Blackvein’s echoing drips, Stillbell’s winds and the Coinhouse’s creaks and clinks. Nearby fires share one distance-sensitive crackle. Switching away from the game silences both channels.

The six mono MP3 loops in `iso/audio` were created with Sound, filtered and crossfaded. They are embedded in the standalone HTML and decoded as needed. Run `node tests/ambience.cjs` with Playwright and Chrome to check the mixer and travel.

### Action sounds

The SFX slider covers interface and gameplay cues. Axe blows, stone and steel impacts, herb gathering, fishing, footsteps and skeletal combat follow the local character’s animation. Repeated work sounds soften over time. Other players and offline catch-up stay quiet.

The 3D build embeds the sound bank from `iso/audio/dungeon.wav` and `iso/audio/cues.json`. The foley was created with Sound and edited into 36 mono clips. The cue table stores start and length in 24 kHz frames. Run `node tests/audio.cjs` with Playwright and Chrome to check the game’s triggers after a rebuild.

## Realm administration

Node.js 24 runs the multiplayer realm. Run `node build-iso.cjs` after editing client sources and `node realm.cjs` to play at [localhost](http://127.0.0.1:4174/). On Windows use **Start-IdleQwest.cmd** and **Open-Admin.cmd**. See [operator sign-in and controls](outputs/Administration.md) for invitations, player inspection, reports, maintenance and daily backups.

![Beta dashboard](outputs/Dashboard.jpg)

## Current 3D game

[Phase 6 Shared realm](outputs/Realm.md) covers server-controlled progress, three-player spots, waiting lines and archived characters. See [invite-only hosting](outputs/Hosting.md) for the beta deployment. Run **Start-IdleQwest.cmd** or **node realm.cjs** and open [the local realm](http://127.0.0.1:4174/).

[Phase 4 Field guide](outputs/Routes.md) covers the optional first expedition, activity search, hunt previews, saved routes and automatic stops.

[Phase 3 Journal](outputs/Journal.md) covers collection and hunt logs, achievements, claimable rewards and the five most recent offline reports.

[Phase 2 relic guide](outputs/Relics.md) covers the 198 signature items, target tracking, mastery and memory. [Download the relic tables](outputs/Relics.csv).

[Phase 1 balance](outputs/Balance.md) covers XP, material costs and durations. The Materials panel shows estimated work time and XP by skill. Run `node tests/production.cjs --tables` to refresh [full production routes](outputs/Production.csv).

Open [Idle Qwest 3D](outputs/IdleQwest3D.html) in Chrome or Edge. This standalone version saves locally. Use Settings to download a save before moving to another browser or computer.

See the [formula and tracking review](outputs/Formula-review.md) for the calculations, test results and downloadable rate tables. **Equipment → Drops** compares recorded hits and drops with per-roll odds for each hunt. The new counters start with this build. Run `node tests/formulas.cjs --tables` to rerun the checks and refresh the CSVs.

The adventurer uses the original animated 3D body with directional pixel portraits. A floating ember follows the player's shoulder and lights the dungeon. Archers carry their bow on their back between fights. [Watch the archer walk](outputs/Ember-Walk.webp), [see the bow in combat](outputs/Bone-Guard.png) or [view the character editor](outputs/Classic-Character.png). Zoom with the wheel or the map's plus and minus buttons. The 3D game runs solo. The server instructions further down apply to the earlier prototype.

### Equipped bag and Coinhouse

Click **Bag** below the player card to see the equipped level 1 leather satchel. It holds 15 stacks of up to 10 identical items. Gathering, crafting and enemy rewards go into the satchel. Gold goes to the purse. Existing inventory stays in storage when loading an older save.

**Travel to Coinhouse** deposits early. The travel map and a gold portal also lead there. Supplies move to Inventory, shards to the shard balance, and equipment to Stored gear or Tools. Tool upgrades and gear salvage resolve on deposit. You can fill the last stack with matching items. When the next output needs another slot, the character takes a free trip to the vault. Extra drops from the same wave go with it. A trip takes 4.75 seconds and preserves active work, combat or a paused task. Idle visitors can explore the hall and use its four return portals.

Open **Queue** to plan a route. For a starter weapon, gather two copper ore and two tin ore, smelt two bronze bars, cut two Deadwood and saw one Timber. Choose **Start Queue** to travel and work automatically. A queued recipe banks carried ingredients when necessary. Deposit the finished materials before forging. Choose **Until depleted** to work until materials or energy run out. Add Keep Watch next to restore energy. The queue continues offline. Death requires manual respawn and a new click on Start Queue.

Use **Activity → Hunt** to browse levels 1–99 or select a level on the travel map. The [skill XP thresholds](https://microscapewiki.com/guides/experience/) and [combat level calculations](https://microscapewiki.com/game-mechanics/level/) follow the Microscape wiki. Idle Qwest defines its own encounters, hit rolls, damage and rewards. Older saves assign prior combat experience to Defense and the weapon style selected when migrated.

### Equipment and exploration

**Activity → Gather → Herbalism** lists the moonwell in Watchfire Camp and plants across all four regions. **Activity → Craft → Alchemy** lists 14 ordinary and 14 super potions. Select **Materials → Queue & brew** for one complete order, or queue separate gathering and brewing steps for batches. Filling vials grants no XP. Brewing uses a 394-second base cycle before training reductions.

**Inventory → Potions** lets you drink immediately or enable Auto. Each dose lasts 60 minutes of real time, including offline time. Auto uses a dose only for a matching activity and renews it when needed. Sword users benefit from Attack and Strength, bow users from Ranged and staff users from Magic. Defense works with every weapon. Skill boosts add to Double Up. The trained level still controls unlocks and gear.

Standard potions add 5 points. Super potions add 3 plus 15% of the trained level rounded down. Different stats coexist, and a stronger dose can replace a weaker one. The [Microscape Herblaw table](https://microscapewiki.com/skills/herblaw/) informs the level gates, brewing times and XP. Ingredient locations, mappings to Idle Qwest skills, stacking and renewal are local design choices.

**Activity → Hunt** has 99 encounters. The early hunts have distinct map locations and higher levels share encounter sites. The models also supply the Hunt portraits. All eleven pond species use the same models for their in-world appearances and inventory icons.

**Equipment → Tools** has separate slots for axes, pickaxes and rods. Craft axes and pickaxes with Smithing and rods with Carpentry. Choose **Materials → Queue & craft** to gather supplies, process them and make one tool. A stronger tool equips automatically if you meet its gathering requirement. Otherwise, equip it here once you qualify. Queued activities use the corresponding slot.

The [Double Up bonus](https://microscapewiki.com/game-mechanics/double-up-bonus/) is 1 percentage point per effective level above the resource requirement, capped at 100%. A repeat awards another harvest and XP and consumes another set of bait when required. Only trained levels unlock resources. The +3 tools have no gathering requirement and +6 requires level 30. Idle Qwest adds +1 starter tools and +9, +12, +15 and +18 upgrades at levels 55, 70, 85 and 99. Older market purchases keep their speed benefit and grant the corresponding +3 tool.

Choose **Activity → Gather** or **Activity → Craft** and expand a discipline to see its unlocks. Each ore, tree and fishing spot has a physical location. Click a smelter, sawmill or cookfire to choose a recipe. Gloamwood also supplies feathers, frogs and ginger. Cooking a catch can yield oil, shell plates, sharkskin or ray leather in addition to food.

**Equipment → Forge → Materials** calculates one item's missing ingredients against the current inventory. **Queue supplies** adds the gathering and processing tasks in order. Collect listed monster materials and shards separately, then forge the item when ready. The forge plan uses current stock. The queue preview also considers earlier planned production.

**Activity → Gather → Fishing** lists 11 catches across six Gloamwood ponds. Click a fishing marker or the water near it to cast from the bank. Open **Activity → Craft → Cooking**, select **Cook** on a raw catch in Inventory, or click the cookfire in Gloamwood or Watchfire Camp. Cooking uses one raw catch per serving. Frog on a Stick also needs Deadwood, and Braised Pyreshell needs Ginger. Each Double Up consumes a second set of ingredients.

**Inventory → Slot** enables automatic use. Cooked catches heal 3–22 HP per serving, capped at maximum HP. [Braised Pyreshell](https://microscapewiki.com/items/braised-pyreshell/) also adds 2 Defense until you remove it or run out. Energy recovery, Cavefin and crafting byproducts are specific to Idle Qwest.

The base unlocks and processing inputs draw on Microscape's [Mining](https://microscapewiki.com/skills/mining/), [Woodcutting](https://microscapewiki.com/skills/woodcutting/), [Fishing](https://microscapewiki.com/skills/fishing/), [Smithing](https://microscapewiki.com/skills/smithing/) and [Cooking](https://microscapewiki.com/skills/cooking/) tables. Star Ore, Nightthorn, Sunheart, the carpentry chain, cooking byproducts and equipment recipes are Idle Qwest additions.

**Equipment → Forge** lists 11 sets from Tempered to Starfall. The materials display shows owned and required amounts. Smithing controls crafting, while Defense and your current weapon skill control whether you can use a piece. Switching class can temporarily deactivate a weapon. Cosmetic overrides affect only its appearance.

**Activity → Hunt → Loot** opens the same table as **Equipment → Drops**. All 99 encounters have a signature weapon and armour piece. Each victory rolls separately for supplies, a family trophy, a weapon and armour. Trophies drop at 1 in 8 or 16, weapons at 1 in 128 to 512, and armour at 1 in 256 to 2,048. These are Idle Qwest rates inspired by the [Titan Scorpion](https://microscapewiki.com/foes/titan-scorpion/) and [King Onyx Dragon](https://microscapewiki.com/foes/king-onyx-dragon/) tables. Offline hunts use the same rolls. From 30 items, duplicate drops become shards. At 150 items all incoming gear becomes shards.

Choose **Trophy recipes** from a hunt or **Forge** beside a trophy in Inventory to bring its recipe to the top of **Equipment → Forge → Monster trophies**. Three matching trophies and two bars make a piece of equipment. The 26 recipes and signature rolls live in `iso/rewards.js`. The standard gear and 77 original recipes live in `iso/armory.js`.

Click the portrait or name to edit your character. Choose your primary weapon, body, face, skin, hair and wardrobe. **Override** keeps a cosmetic choice visible over equipped gear. Cosmetic styles never add stats. When a save uses the expanded wardrobe, the game preserves those choices under `archivedLook` and uses the original editor's defaults for unsupported options. During fishing both hands grip the rod, which bows under tension before a catch and springs back as the catch lands.

Gear references include Microscape's [weapon stats](https://microscapewiki.com/items/dragon-sword/), [armor bonuses](https://microscapewiki.com/skills/defense/) and [boss drops](https://microscapewiki.com/foes/king-onyx-dragon/). The tier extensions, class conversions, crafting costs and individual encounter assignments are original to Idle Qwest.

The crypt has 16 enlarged rooms. Each other realm has nine connected districts. Click a minimap marker to pan there or use the travel map to start or queue an activity. Older position saves are realigned to the new stations on first load.

Run `node build-iso.cjs` to rebuild the 3D game from `iso/`. The instructions below cover the earlier prototype.

## Earlier prototype

Run `node build.cjs` for the earlier prototype. Open `outputs/IdleQwest.html` in Chrome or Edge. The game contains the art, Three.js, and all gameplay scripts. No installation or network is needed. Progress saves in the current browser. Use Settings to download a save before switching browsers, moving the file, or starting the local server. Load the save from Settings on the other copy.

## First adventure

Rowan begins by cutting deadwood. Click the name to change it. Select a task to switch work. Each finished cycle produces its item and XP. The job repeats until an ingredient or energy runs out, including time away. Pause keeps partial progress. Stop or changing tasks discards the unfinished cycle.

- Gather 4 Deadwood and 4 Iron Ore.
- Craft 1 Timber, then 2 Iron Bars. Stop carpentry after the first Timber to save fuel for the forge.
- Use Smithing to create an Iron Sword and sell it through Inventory or Market.
- Upgrade tools with gold. Each skill level also shortens its cycle, up to a combined 40% reduction.
- Rest at camp for free or use Roast Cavefin and Blood Tonic from Inventory.
- Donate supplies through Guild. Each completed hall tier increases crafted sale prices by 1 gold, up to +10.

## Legacy 2D shared realm

With Node.js 20 or later installed, extract the full project and run `node server.cjs` from the folder containing this README. Open http://127.0.0.1:4173/ in two different browser profiles or a normal and a private window. Change one adventurer's name, send a message in Realm chat, and donate wood to the shared hall. Press Ctrl+C in the server terminal to stop it.

The local server listens on this computer only. It stores the shared hall in `realm.json`. Names, presence, and the last 40 messages live in memory for the session. Separate profiles keep independent browser saves. Open only one game per profile at a time. The solo hall and server hall are separate.

This is a gameplay and multiplayer concept. Players control their own local clocks and inventories. A public MMO would need user accounts, authoritative server-side work timers and transactions, moderation, and persistent world storage before opening access.

## Edit

The standalone file is generated by running `node build.cjs` from the project root. No package install is needed for the build.

- `src/model.js` defines tasks, materials, levels, saves, and offline simulation.
- `src/stage.js` renders the dungeon, animated character, tools, and firelight.
- `src/game.html`, `src/game.css`, and `src/app.js` control the interface.
- `src/community.js` manages chat, presence, and guild contributions.
- `server.cjs` serves the same game with the shared realm enabled.
- `src/art` contains the original background, location atlas, and inventory sheet.

Third-party licenses for Three.js and Lucide are included in the source and the built page.
