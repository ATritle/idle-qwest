# Idle Quest • The Journal

[Open the game](IdleQuest3D.html) · [Hunt report preview](Journal-Return.jpg) · [Collection preview](Journal-Collection.jpg)

Open **Journal** in the top navigation, or the book icon on a narrow screen. A gold dot marks an unread report or unclaimed rewards.

- **Collection** records 507 item types. Search for an item or source, pick a category, or filter for missing pieces. Choose an item to see where it comes from. Equipment changes names with your class. An appearance change does not create a second discovery.
- **Hunts** covers all 99 encounters. Each row shows clear and kill counts, signature relics and the number of distinct loot-table rows that have succeeded against that enemy. Guaranteed wave payouts are separate. Open Drops for per-roll odds and your history.
- **Achievements** contains 123 milestones in Adventure, Hunts, Skills and Collections. Unlocks happen automatically. Collect all outstanding gold and shards in one click. The game can keep working with rewards unclaimed.
- **Reports** keeps the latest five expeditions, including interrupted hunts. A report is made after at least 30 seconds away when there was activity to summarize. On death use View report in the graveyard before you respawn. If another panel is already open, look for the Journal indicator.

## Reading a report

The return screen highlights rare discoveries, earned XP, levels, achievements and loot. New activity unlocks and relic wear time appear when applicable. Open the activity breakdown to see energy, work, camp time, task counts, skipped orders and supplies used.

A finished item counts when it enters the bag, including an overflow stack. Depositing it never counts it twice. The loot list shows everything earned, including materials later used by your queue. Automatic salvage is shown separately. XP is gross before level caps. Combat discipline XP can advance in parallel and should not be added together to calculate total XP.

Old saves recover provable discoveries from their task and drop counters, equipment, relics, tools and remaining supplies. Past quantities can be incomplete where yields changed or the game did not record a transaction. Starter meals alone do not count as discoveries. Earlier offline reports cannot be reconstructed.

The [Microscape achievement catalog](https://microscapewiki.com/achievements/) and [achievement rewards guide](https://microscapewiki.com/guides/audience-favor/) informed the categories and rewards. Idle Quest uses its own milestones and local gold and shards.

## Checks

Run `node tests/journal-data.cjs` from the project root for counters, migration and payout checks. Run `node tests/journal.cjs` with Chrome and Playwright for offline queues, simulated visibility changes, death, claims and responsive layout.

