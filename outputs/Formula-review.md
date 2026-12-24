# Idle Qwest 3D • Formula and tracking review

This review covers the standalone [3D game](IdleQwest3D.html). The earlier server prototype uses separate code. The 3D version stores its clock, character and random sequences locally. Treat those saves as player-controlled data when planning multiplayer.

## Findings

The 99 XP thresholds matched the [Microscape XP table](https://microscapewiki.com/guides/experience/). The player and enemy level calculations matched the [level guide](https://microscapewiki.com/game-mechanics/level/), and the skill bonus calculation matched the [Double Up guide](https://microscapewiki.com/game-mechanics/double-up-bonus/). Idle Qwest defines its own hit probabilities, foe stats, drops and XP rewards. Tests checked those against the local rules.

| Issue | Correction |
|---|---|
| Damage earned XP immediately but the log credited the whole wave at victory. Interrupted fights could look unrewarded. | Each damaging hit updates the XP bar and the log. Consecutive hits can share one log entry. Victory awards gold and loot. |
| The old dodge percentage applied only after an enemy passed accuracy. | Hunt displays the final probability of a damaging hit for each side. The preview includes the extra damage from a level gap. |
| The offline report calculated XP from a capped adventurer total. | It sums awards before caps, including incomplete battles. Progression bars still stop at 99. |
| Loot and extra harvests could reroll after loading the same save. | A saved reward sequence is separate from combat and visual effects. The published odds are unchanged. |
| Repeated small meals could heal different amounts offline. | Auto-use resolves at each relevant event until above both thresholds or out of supplies. Long watches preserve the remainder toward the next HP on reload. |
| Offline travel could give events the current time. Catch-up attempted a save while saves were suspended. Import discarded the log. | Simulated arrivals receive their event time, offline results save after catch-up, and import retains the recent history. |
| Guild bonuses depended on artwork, and the floating item count ignored multi-item yields. | Crafted outputs and byproducts qualify for the guild bonus. The popup uses quantity per action. |

## Rates to inspect

* [Hunts](Hunts.csv) lists all 99 encounters. Example percentages use a character with equal trained stats, no gear, no potion and no bound weapon. The two comparisons are level 1 and the foe's level. Each probability is per attack.
* [Drops](Drops.csv) lists 877 source and item rows, representing 909 checks for one clear of every hunt. The probability of at least one success is specific to the source on that row. Weapons use their staff names and adapt to the selected class. Guaranteed wave rewards are in Hunts.
* [Activities](Activities.csv) lists 265 selectable work orders with inputs, XP, base time, trained time at unlock, yields and food values. XP per hour assumes continuous work with materials ready, without travel, Double Up, gear or market upgrades. Instant equipment forging is separate.

**Phase 1 balance.** See the [production review](Balance.md) and [route rates](Production.csv) for revised XP, materials and cycle times. Dusk elixir and Super Smithing Potion now train about 39,683 and 38,127 Alchemy XP per hour respectively, including gathering at their unlock levels.

## Combat

Combat level is the rounded-down average of Defense and the strongest offensive route. The offensive routes are the average of Attack and Strength, Magic, and Ranged. Only trained levels count. Maximum HP is the greater of 10 and combat level. A character switching to a weaker weapon style keeps the strongest style's combat level, so the risk label alone can be optimistic. Check both hit rates.

For foe level `n`, HP per foe is `1 + n + floor(n² / 190)`. Attack and Strength are `n + 1`, Defense is `n − 1`. Define `g = max(0, n − combat level)`, `s = 1 + n / 36`, `a = (player accuracy − foe Defense) / s` and `d = (player defense − foe Attack) / s`. Player stats include active bonuses. The last two arguments of clamp are lower and upper limits.

| Roll | Probability |
|---|---|
| Player passes accuracy | `clamp(.82 + .024a − .03g, .06, .99)` |
| Foe dodges an accurate attack | `clamp(.045 − .005a, 0, .22)` |
| Foe passes accuracy | `clamp(.44 − .024d + .055g, .10, .99)` |
| Player dodges an accurate attack | `clamp(.14 + .012d, .01, .56)` |

Final chance to hit equals accuracy probability multiplied by one minus the defender's dodge probability. For a fresh level 1 character against Plague Rats, this gives 80.95% player hits and 40.39% enemy hits. The HUD rounds to whole percentages.

On a hit, roll an integer from 1 through `1 + floor(effective strength / 6)`. Foes add `floor(.65g)` to this roll. Only remaining foe HP counts toward damage XP. Each damage point earns `1 + floor(n / 18)` XP. A full wave earns this rate times HP per foe times pack size. Clearing a wave heals up to 4 HP. Death preserves damage XP and ends the queue. The player must respawn manually.

## Drops and economy

Clearing a wave grants the listed payment and one fixed item. The first victory also awards an apprentice weapon. Costs are consumed on completion. For example, the Hollow King consumes two Crypt Seals and awards one before bonus rolls.

Signature and additional gear rows roll once per wave. Base creature rows roll once per eligible pack member. With denominator `D` and `m` checks, the chance of at least one success is `1 − (1 − 1/D)^m`. For five rats, a 1-in-2 bone roll has a 96.875% chance to succeed at least once. In three victories the rat bone row has 15 attempts and the signature trophy row has three. Counts represent successful rolls, even if one success grants several items or automatically converts gear to shards.

Duplicate gear converts to shards once the loot bag holds 30 items. At 150 all incoming gear converts. The number of shards equals item rank. An already owned tool converts to one shard. The guild adds up to 10 gold per crafted unit, one per completed hall tier. Manual forging spends the displayed ingredients and shards. Only timed activities and combat damage award XP.

## Work and recovery

Timed work takes base time multiplied by `max(.60, 1 − .012 × (trained level − 1) − purchased reduction)`, rounded to milliseconds. Eligible market training subtracts .15. Double Up adds one percentage point per effective level above the requirement, capped at 100%. Tools and potions affect the bonus, while base levels determine access. A repeat consumes another set of supplies, earns another full award and counts toward the queue limit. Tool crafting, combat, camp and zero-XP actions cannot repeat this way.

Standard potions add 5. Super potions add `3 + floor(.15 × trained level)`. A dose lasts one hour of real time. The supply slot triggers at 45% HP or less, higher with eligible gear, or five minutes of energy or less. A very small meal can require several servings. The reserve pays one second per second of activity. Keep Watch restores energy at 24 times elapsed time and one HP per complete minute. A full energy refill takes one hour. Healing a badly injured high-level character can take longer.

## Tracking and verification

Open **Equipment → Drops** and select the hunt. The new counters start on first use of this build. Existing XP, inventory, victories and deaths are retained. Past hit attempts and loot rolls cannot be reconstructed from inventory after selling, crafting and salvaging.

| Save data | Meaning |
|---|---|
| `xp`, `skills[id]`, `fields`, `training` | Adventurer, individual task, shared profession and combat discipline progress. Each caps at 130,344,310. The same award trains the chosen weapon skills and Defense in parallel. Adding those bars together would overcount. |
| `tracking.earned`, `tracking.tasks[id]` | Gross XP once per award, cycles and successful bonus actions. A bonus is already included in cycles. Missing counters mean zero. |
| `attempts`, `hits`, `evaded`, `incoming`, `wounds`, `dodges` | Player attempts, landed attacks, enemy dodges, enemy attempts, enemy hits and player dodges. Accuracy misses are attempts minus hits minus dodges for that direction. |
| `damage`, `lostHP`, `kills`, `deaths`, `cycles` | Credited damage, HP lost before healing, individual foes defeated, deaths and wave clears for the hunt. Global `wins` counts waves. |
| `tries`, `drops` | Checks and successes by source and item key within each hunt. Fixed awards are outside the random tables. |
| `pack.slots`, `pack.pending`, `pack.deposits`, `trip` | Carried stacks, any overflow from the current reward batch, completed deposits and the saved return route. XP and rolls count when earned. Depositing grants no additional XP or rolls. |
| `bag`, `finds`, `worn`, `ownedTools`, `tools`, `gold`, `shards` | Banked inventory, equipment and currency. The log retains only the latest 60 events. |
| `stamp`, `progress`, `battle`, `queue`, `effects`, `rng`, `rewardRng` | Simulation time, partial work, duel state, pending orders, timed buffs and the next combat and reward draws. |

Run `node tests/formulas.cjs --tables` from the project root. It checks 99 XP boundaries, 355 noncombat task definitions including saved aliases, 11.88 million seeded attack trials, loot thresholds and quantities, 99 completed hunts, 103 forge plans, 28 potion expiries and 11 meals. It also compares single-interval simulation with repeated short steps and reloads. The simulation tolerance is six standard deviations plus one hit per sample. Statistical tests cannot guarantee the results of an individual run.

After `node build-iso.cjs`, run `node tests/browser.cjs` with Playwright and Chrome available. It uses an isolated browser profile for offline travel, queue transitions, camp, multiple waves, export, import, reload and death.

