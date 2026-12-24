# Idle Quest • Phase 1 progression

[Play the standalone build](IdleQuest3D.html) · [Activity rates](Activities.csv) · [Production routes](Production.csv) · [Hunt rewards](Hunts.csv)

## What changed

The 99 level boundaries, trained levels, items and earned XP carry forward. The update preserves the completed fraction of a timed action when its duration changes. Remaining work, including offline catch-up, uses the new rules. Existing queues keep their cycle counts. Check orders that relied on multiple free products per craft. Older Golden Rod queues may need Willow Logs in place of Yew Logs.

The [Microscape XP table](https://microscapewiki.com/guides/experience/), [two-second tick format](https://microscapewiki.com/game-mechanics/ticks/) and [Double Up rules](https://microscapewiki.com/game-mechanics/double-up-bonus/) informed this version. The production rates are specific to Idle Quest and its solo economy.

### First hour of untrained gathering

| Task | Before | Now |
|---|---:|---:|
| Shrimp | 4,920 XP | 2,064 XP |
| Copper | 2,085 XP | 2,085 XP |
| Deadwood | 1,968 XP | 1,968 XP |
| Dusk caps | 600 XP | 1,920 XP |

One fixed-seed run starting at each worksite with sufficient energy, no training purchases, and no bonuses from gear or potions. Level-ups, Double Up and automatic deposits are active. All four finished at level 3. First level-ups came after about 24–26 minutes. Random bonuses can affect individual results.

### Production from an empty inventory

| Product | Level | Work per unit | XP per hour in the target skill |
|---|---:|---:|---:|
| Bronze bar | 1 | 84 s | 1,800 |
| Timber | 1 | 76 s | 1,847 |
| Roast shrimp | 1 | 54 s | 1,867 |
| Iron bar | 15 | 85 s | 4,836 |
| Steel bar | 30 | 82 s | 8,406 |
| Super Smithing Potion | 83 | 286 s | 38,127 |
| Dusk elixir | 90 | 91 s | 39,683 |
| Starfall bar | 95 | 633 s | 44,653 |

The production table models batches of 100 completed cycles, one for equipment and tools. Rates include gathering, bait, intermediate recipes and expected bonus actions at fixed levels. Each skill is modeled at the recipe level or its input's minimum requirement, whichever is higher. No purchases, buffs or equipment. These are active work estimates. Travel, banking, acquiring hunt drops, leveling and replenishing energy take additional time. The separate inputs column identifies excluded items. Instant forging itself gives no XP. Any XP in those rows comes from the preparation steps.

**Bronze example.** Mining copper and tin takes 52 seconds and earns 30 Mining XP. A 32-second smelt grants 42 Smithing XP. With ore already stocked the bench pays 4,725 Smithing XP per hour. Making the same bar from scratch earns 1,800 Smithing XP and 1,286 Mining XP per hour. The first Tempered weapon takes two bronze bars and a Timber, or 244 seconds of work and 207 XP across three skills.

**Material costs.** Steel, Mithril, Adamant, Progrite and Starfall require 1, 2, 3, 5 and 3 coal respectively. Starfall also needs a Progrite bar, bringing its total to eight coal, two Progrite Ore and two Star Ore. The first fishing rod no longer requires iron. The Golden Rod now needs two gold bars, a Willow Log and a Bow String. The Bluegold Axe takes two steel bars and a Willow Plank.

### How awards are set

- The target rate grows from about 2,050 XP per hour at level 1 to 17,200 at 50 and 55,000 at 99. Nearby levels interpolate between targets. Secondary gathering sites trade a little training speed for specialty materials.
- At initialization each recipe gets a fixed award for its own time plus 83% of estimated preparation time, with a small discount on incense and dusk elixirs. Previously awarded XP in the same skill is subtracted. The award is bounded between one and 2.3 times the bench-only target, rounded to a whole point. This limits the advantage of stockpiles. Bone and silk have provisional sourcing allowances of 4 and 30 seconds per item for balancing only.
- Processing uses one recipe per product. A Double Up consumes the next full set of materials and respects queue limits. Higher-tier raw gathering can still produce multiple units. The Materials planner accounts for both carried and stored stock, higher-tier yields and byproducts.
- Combat XP per actual point of damage now increases by one every 18 enemy levels. At level 50 the rate changes from 15 to 3, and at level 99 from 33 to 6. XP still applies to Defense and the equipped style in parallel. Combat timing, survival rules, food, drop odds and enemy strength are unchanged.

### Reproducing the checks

Run `node build-iso.cjs`, `node tests/formulas.cjs --tables` and `node tests/production.cjs --tables` from the project root. The latter exercises all selectable work orders and every forge recipe, including material conservation, the XP bounds, the first hour and a mid-craft save migration. Chrome checks use `node tests/browser.cjs` and `node tests/satchel.cjs` with Playwright available.
