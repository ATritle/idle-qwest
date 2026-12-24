# Idle Qwest • Relics

[Open the game](IdleQwest3D.html) · [All relic powers and odds](Relics.csv) · [Full loot tables](Drops.csv)

## Pick a hunt

Open **Equipment → Relics**. Filter by the effect you want, choose a piece and press **Track**. The tracker shows attempts while you fight that enemy. **Queue hunt** opens the planner with the hunt selected. You can run for a fixed number of cycles or until depleted. Tracking never changes the odds or stops your queue.

Each of the 99 encounters has an exclusive weapon and armour piece. The weapon changes with your class. The exported table uses staff names. Each eligible signature weapon adds one to maximum hit on top of its stats. A separate passive applies while the piece is equipped. Several families share a type of effect. The highest applicable value wins within each effect type. An all-trades bonus and a trade-specific bonus can combine up to the normal 100% Double Up cap. A cosmetic override changes only the appearance.

| Target | Prize | Starting effect |
|---|---|---|
| Plague Rats | Gnawer weapon | +1 damage on the first hit against each foe |
| Pale Wisp | Ghostlight Veil | +6 percentage points of Herbalism Double Up |
| Bone Guard | Marrow Vambraces | −3 percentage points to enemy hit chance before dodge |
| Geode Husk | Quake Plate | +6 percentage points of Mining Double Up |
| Cinder Drake | Cinderheart Greaves | +6 percentage points of Smithing Double Up |
| Veyr | Eternal weapon | +2 damage on every hit |
| Veyr | Eternal Regalia | +4 percentage points of Double Up across trades |

## Keep a power

1. Deposit your bag and equip the piece. A previously found relic also works. Time advances during energy-consuming work and combat, including offline. Banking, travel, pausing and Keep Watch do not train it.
2. At **30 minutes**, spend three banked trophies of the matching enemy family in Relics to unlock rank II.
3. At **120 minutes total**, spend ten additional trophies to master it. Select **Set memory** to keep the passive with another loadout. You have one memory slot. Switching is free. It retains the power alone, without the item's stats or its weapon max-hit bonus.

If gear storage is full, a signature item you do not own waits for collection in Relics. Free one space and claim it. Duplicates still follow the existing salvage rules. First discoveries are recorded when looted, before deposit. Older saves use ownership and recorded drop history to reconstruct discoveries. They start with zero mastery time, since the previous build did not record wear time.

## Chances per completed wave

| Hunt | Weapon | Armour |
|---|---:|---:|
| 1–9 | 1/128 | 1/256 |
| 10–29 | 1/256 | 1/512 |
| 30–59 | 1/384 | 1/768 |
| 60–98 | 1/512 | 1/1,024 |
| Pale Wisp, a fast single-target encounter | 1/512 | 1/1,024 |
| Hydra, King and Reaper families | 1/768 | 1/1,536 |
| Veyr | 1/1,024 | 1/2,048 |

Named exceptions override level bands. All rolls remain independent. At the measured 148.3 waves per hour for a level 99 mage wearing Starfall gear with ample food, the median wait is 4.8 hours for Veyr's weapon and 9.6 hours for the armour. One player in ten would still lack the armour after about 31.8 hours at that speed. These are projections from 12 simulated one-hour runs, excluding time spent acquiring supplies. There is no guaranteed drop.

The design takes inspiration from [Microscape's equipment ability progression](https://microscapewiki.com/guides/limit-breaks/) and [layered boss loot](https://microscapewiki.com/foes/king-onyx-dragon/). The powers, costs, timers and rates above belong to Idle Qwest.

Run `node tests/relics.cjs --tables` to regenerate the relic table. Run `node tests/relic-browser.cjs` with Chrome and Playwright to exercise the panel and Double Up alert.

