# Idle Qwest • Phase 6 realm

[Open the local server](http://127.0.0.1:4174/) · [Hosting instructions](Hosting.md) · [Private beta package](IdleQwest-Beta.zip)

## Play locally

Run **Start-IdleQwest.cmd** on Windows, or run `node realm.cjs` in the project folder with Node.js 24. Leave it running while you play. No npm install is needed. The server listens on this computer only. Use **Sign in → Create account** next to Bag. Use another browser profile or a private window for a second player. Local registration is open by default. The hosted package requires invitations.

The **online** count opens a roster. Select **Locate** to pan to another player in your area and **Centre** to return. Your handle, visible outfit, level, position, current activity and place in line are visible to other players. Idle Qwest shows up to 16 nearby avatars and lists up to 100 other connected players.

## At a busy spot

![Three workers at a full vein and a fourth adventurer waiting](Waiting-line.jpg)

- **3/3 +1** means three adventurers are working and one is waiting. Spots are separate, even when two have the same resource. Recipes prepared at the same cookfire share its three places.
- Your place in line starts on arrival. Waiting is automatic and costs no HP, ingredients or energy. Real-time potion timers still run. Your activity plan stays on that step until a place opens. **Leave line** stops the plan and retains pending orders.
- The next person starts when somebody finishes, pauses, switches activities, dies, runs out of supplies or leaves for a deposit. Returning from a deposit or resuming a pause joins the back of a busy line. Completed cycles remain yours.
- The three-person rule also applies to ordinary fights. **Level 50–99 enemies** admit everyone by default. Each player has their own battle and rewards.
- Work and waiting continue after you close the game. A disconnected player disappears from the online list after about ten seconds but can still occupy a spot. Your Journal summarizes work on return. The server stores waiting order across restarts.
- Use **Queue** to plan several tasks. This is separate from the line at a busy spot. The queue does not skip a full spot or choose another location for you.

This approach draws on [Microscape’s discussion of crowded resources](https://microscape.cc/patch-notes/). The three-player capacity, hunt cutoff and deposit rules are specific to Idle Qwest.

## Existing characters and saves

Account handles and passwords carry over from Phase 5 on the same database. That version allowed edited saves, so each account starts a fresh server-controlled character. The previous save is retained. Sign in and click the **online** count, then **Download Phase 5 offline character**. To play that character, open [the standalone HTML](IdleQwest3D.html) directly and use **Settings → Load save**. Download a backup of your current offline character before replacing it.

Standalone and guest play continue to use browser storage. The server does not import characters, inventory, XP, timestamps or reward rolls. You can download an online character for offline play. Login on another device or reloading in another tab takes control, so use one active tab per account.

## Server rules

The server runs the shared progression rules in `iso/` through `simulation.cjs` and `authority.js`. `clockwork.cjs` manages time and SQLite checkpoints. Clients request actions such as gathering, buying, equipping or claiming an achievement. The server checks requirements, calculates outcomes using its own clock and random draws, and saves changes. Positions supplied for visual movement cannot award work or choose a place in line.

Local data is stored under `%LOCALAPPDATA%\IdleQwest` on Windows, or `~/IdleQwest` elsewhere. Existing installations keep their original data directory. Use `node backup.cjs` to make a checked SQLite backup without sessions or unused invitations. Keep the data directory and backups private. The server checkpoints active work about every five seconds and after actions. Exiting cleanly also flushes work.

This is a single-server private beta. Guild projects, loot, combat and inventory are personal. Automated play detection, password recovery, moderation tools and shared boss damage are not included. The older `server.cjs` is only for the 2D prototype.

## Tests

Build with `node build-iso.cjs`. The server tests are `node tests/accounts.cjs`, `node tests/authority.cjs` and `node tests/hosting.cjs`. The two-player and full-spot browser tests are `node tests/realm.cjs` and `node tests/line.cjs`. Browser tests require Chrome and Playwright. Tests use temporary accounts and separate databases.

